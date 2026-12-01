#!/usr/bin/env node
/**
 * `npm run verify:model:messen` (CR-GC-1034) — misst, welche Datei der Modell-Spur (`liest`) und welche übrige Datei (`laedt`, CR-GC-1040: Quellen,
 * Skripte, Fixtures, Skill-Texte) eine Testdatei beim Lauf liest oder lädt, und schreibt `model-test-set.json`.
 *
 * Je Testdatei ein eigener vitest-Lauf mit dem Lese-Protokoll (`model-test-set.trace.cjs`) in jedem
 * Node-Prozess. Ohne Argument misst es nur, was fehlt oder sich geändert hat (Fingerabdruck), und
 * streicht Einträge gelöschter Dateien — nach einem neuen Test sind das Sekunden. `--alle` misst
 * alles neu (~12 min); nötig, wenn sich `isModelLanePath`, `isLoadedPath` oder das Lese-Protokoll ändert. `laedt` führt auch
 * Verzeichnisse, die Repo-Code listet, als `dir/` (CR-GC-1048): eine neue Datei darunter wählt den Lister. Ein roter Test bricht ab: was er
 * gelesen hätte, ist unbekannt, und eine unvollständige Messung würde ihn still aus der Spur nehmen.
 *
 * @author andreas@siglochconsulting
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MEASUREMENT, MEASUREMENT_FILE, allTestFiles, hashOf, isLoadedPath, isModelLanePath } from './model-test-set.mjs';

const REPO = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
const TRACER = fileURLToPath(new URL('./model-test-set.trace.cjs', import.meta.url));
const alle = process.argv.includes('--alle');

const files = allTestFiles(REPO);
const old = MEASUREMENT.dateien;
const hashes = Object.fromEntries(files.map((f) => [f, hashOf(readFileSync(join(REPO, f), 'utf8'))]));
// Wer die Messung selbst liest, läuft nach den übrigen — vorher wäre sie unvollständig.
// Das gilt auch für die CODE-Spur (CR-GC-1040): `buildContext` liest `model-test-set.json`, ein
// Test darüber ist mit unvollständiger Messung rot (eine Testdatei ohne Messung erzwingt den Volllauf).
const liestMessung = (f) => /model-test-set\.mjs|test-selection-audit|verify[-:](code|full)/.test(readFileSync(join(REPO, f), 'utf8'));
// Reihenfolge der Leser (CR-GC-1048): zuerst, wer die Messung als Daten liest (`model-test-set.mjs`, der Vollständigkeits-Test),
// zuletzt, wer sie zur Auswahl benutzt (`test-selection-audit`, `verify:code`) — dessen Aussagen über Leser stützen sich auf die
// fertigen Einträge der ersten Gruppe.
const stufe = (f) => (!liestMessung(f) ? 0 : /test-selection-audit|verify[-:](code|full)/.test(readFileSync(join(REPO, f), 'utf8')) ? 2 : 1);
const todo = files
  .filter((f) => alle || old[f]?.hash !== hashes[f] || !Array.isArray(old[f]?.laedt))
  .sort((a, b) => stufe(a) - stufe(b) || a.localeCompare(b));

/** Datei, oder bei `dir/` ein Verzeichnis (gemessenes Listing, CR-GC-1048). */
const istDatei = (rel) => {
  try {
    const st = statSync(join(REPO, rel));
    return rel.endsWith('/') ? st.isDirectory() : st.isFile();
  } catch {
    return false;
  }
};

/** Mehr als 20 gelesene Dateien in einem Verzeichnis werden zu `verzeichnis/*` — Beleg, kein Inventar. */
function verdichte(paths) {
  const perDir = new Map();
  for (const p of paths) {
    const dir = p.slice(0, p.lastIndexOf('/') + 1);
    perDir.set(dir, [...(perDir.get(dir) ?? []), p]);
  }
  return [...perDir.entries()].flatMap(([dir, ps]) => (ps.length > 20 ? [`${dir}* (${ps.length} Dateien)`] : ps)).sort();
}

const dateien = Object.fromEntries(files.filter((f) => !todo.includes(f)).map((f) => [f, old[f]]));
const write = () => {
  const sorted = Object.fromEntries(Object.keys(dateien).sort().map((f) => [f, dateien[f]]));
  const doc = {
    hinweis: 'Erzeugt von scripts/model-test-set.measure.mjs (CR-GC-1034). Nicht von Hand ändern.',
    dateien: sorted,
  };
  writeFileSync(MEASUREMENT_FILE, JSON.stringify(doc, null, 2) + '\n');
};

// Die Leser der Messung brauchen die Messung ALLER Testdateien, auch der übrigen Leser: vorläufige
// Einträge vorab, damit keiner einen anderen als ungemessen sieht. Bei einem Abbruch fallen sie alle.
const vorlaeufig = new Set(todo.filter(liestMessung));
for (const f of vorlaeufig) dateien[f] = { hash: hashes[f], liest: [], laedt: [] };
write();

console.error(`[verify:model:messen] ${todo.length} von ${files.length} Testdateien zu messen.`);
const done = new Set();
const tmp = mkdtempSync(join(tmpdir(), 'gc-spur-'));
try {
  for (const [i, f] of todo.entries()) {
    const out = join(tmp, `${i}.reads`);
    writeFileSync(out, '');
    // Vorläufiger Eintrag: der Vollständigkeits-Test sieht sich selbst schon als gemessen.
    dateien[f] = { hash: hashes[f], liest: [], laedt: [] };
    write();
    const r = spawnSync(join(REPO, 'node_modules', '.bin', 'vitest'), ['run', f], {
      cwd: REPO,
      encoding: 'utf8',
      env: {
        ...process.env,
        TRACE_REPO: REPO,
        TRACE_OUT: out,
        NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''} --require ${TRACER}`.trim(),
      },
    });
    if (r.status !== 0) {
      // Der vorläufige Eintrag fällt: stünde er mit leerer Liste da, wäre der Test still aus der Spur.
      for (const v of vorlaeufig) if (!done.has(v)) delete dateien[v];
      delete dateien[f];
      write();
      console.error(r.stdout.slice(-2000) + r.stderr.slice(-2000));
      console.error(`[verify:model:messen] ${f} ist rot — Messung abgebrochen, bisherige Einträge gespeichert.`);
      process.exit(1);
    }
    const gelesen = [...new Set(readFileSync(out, 'utf8').split('\n').filter(Boolean))];
    const liest = verdichte(gelesen.filter((p) => isModelLanePath(p)));
    // `laedt` bleibt vollständig (kein Verdichten): die CODE-Spur sucht darin die geänderte Datei.
    const laedt = gelesen.filter((p) => p !== f && isLoadedPath(p) && istDatei(p)).sort();
    dateien[f] = { hash: hashes[f], liest, laedt };
    done.add(f);
    console.error(`[verify:model:messen] ${i + 1}/${todo.length} ${f}: ${liest.length} Spur-Dateien, ${laedt.length} geladen`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
write();
