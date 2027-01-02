/**
 * Messinstrument zur selektiven Testauswahl (CR-GC-381, Instrument zu
 * SPIKE-GC-selective-tests) — die Logik hinter `scripts/test-selection-audit.mjs`.
 *
 * Beantwortet reproduzierbar die vier Fragen des Spikes:
 *   M1 Quellseite — Quelldateien mit Knoten ÷ Quelldateien auf Disk
 *   M3 Testseite  — Testdateien mit TEST-Knoten ÷ Testdateien auf Disk
 *   M2 Recall     — Graph-Auswahl ∩ direkt importierende Tests ÷ direkt importierende Tests
 *   M8 Potenzial  — Auswahl je Commit über die letzten n Commits gegen den Volllauf
 *
 * Quelle ist der COMMITTETE Snapshot (`docs/graph/*.graph.json`), nie der Kuzu-Store:
 * der MCP-Server besitzt das einzige Handle (REQ-single-kuzu-owner). Die Kantensemantik
 * kommt aus `impactedTests()` — dieselbe Funktion, die `graph_tests` benutzt, kein
 * nachgebauter zweiter Pfad.
 *
 * Vergleichsmaßstab für M2/M8 ist der DIREKTE Import, nicht die transitive Hülle: über
 * die Hub-Module importiert fast jeder Test fast alles, damit wäre jede Auswahl trivial
 * "unvollständig". Der direkte Import unterschätzt eher (ein Test kann eine FUNC über die
 * CLI treiben, ohne sie zu importieren) — die gemessene Lücke ist eine UNTERE Schranke.
 *
 * @author andreas@siglochconsulting
 */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, normalize, relative } from 'node:path';
import { z } from 'zod';
import { GraphSchema, type Graph, type GraphNode } from '@sigloch/graph-api-core';
import { leseSnapshot, snapshotPfad } from '../kernel/harness-import.js';
import { impactedTests, CodeLanePlanSchema, manuellWerkzeug, type CodeLanePlan } from '../kernel/measure/test-selection.js';
import { rufeGit } from './git.js';
import { ModellDatei } from '../kernel/modell-datei.js';

/** Änderungen hieran wirken auf JEDEN Test — sie können nie selektiv laufen. */
const FULL_RUN_TRIGGERS = [/^package(-lock)?\.json$/, /^tsconfig/, /^vitest\.config\./];

export const isTestFile = (p: string): boolean => /\.test\.tsx?$/.test(p);
/**
 * Quelldatei = `.ts/.tsx` (ohne Test und `.d.ts`) oder ein Skript `.mjs/.cjs/.js` unter `scripts/` oder `bin/`
 * (CR-GC-1040). Vorher zählten die Skripte weder als Quelldatei noch lösten sie den Volllauf aus: die Spur
 * meldete "0 Quelldatei(en)" und grün.
 */
export const isSourceFile = (p: string): boolean =>
  (/\.tsx?$/.test(p) && !isTestFile(p) && !p.endsWith('.d.ts')) || /^(scripts|bin)\/.+\.(mjs|cjs|js)$/.test(p);

/** Alle Dateien unterhalb `dir`, die `pred` erfüllen — ohne node_modules/dist/dotdirs. */
export function walk(dir: string, pred: (p: string) => boolean, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, pred, out);
    else if (pred(path)) out.push(path);
  }
  return out;
}

export function fileToNodes(graph: Graph): Record<string, string[]> {
  const map = new Map<string, string[]>();
  for (const node of graph.nodes) {
    const file = (node.attributes?.realRef as { file?: string } | undefined)?.file;
    if (!file) continue;
    const bucket = map.get(file);
    if (bucket) bucket.push(node.uid);
    else map.set(file, [node.uid]);
  }
  return Object.fromEntries(map);
}

/** MOD-Knoten mit `path` — die grobe Auflösung für Dateien ohne eigenen Knoten. */
export function modPaths(graph: Graph): Array<{ uid: string; path: string }> {
  return graph.nodes
    .filter((n) => n.type === 'MOD' && typeof n.attributes?.path === 'string')
    .map((n) => ({ uid: n.uid, path: String(n.attributes.path).replace(/\/+$/, '') }));
}

/** Die Knoten, über die eine geänderte Datei aufgelöst wird — fein vor grob. */
export function nodesForFile(file: string, byFile: Record<string, string[]>, mods: Array<{ uid: string; path: string }>): string[] {
  const exact = byFile[file];
  if (exact?.length) return exact;
  const owner = mods
    .filter((m) => file === m.path || file.startsWith(`${m.path}/`))
    .sort((a, b) => b.path.length - a.path.length)[0];
  return owner ? [owner.uid] : [];
}

/**
 * Geänderte Dateien → die Knoten-uids, die `graph_test_ingest` als `changeSet` bekommt (CR-GC-800).
 *
 * Dieselbe Abbildung wie die Auswahl (`nodesForFile`), damit Rücknahme und Lauf über dieselbe
 * Menge sprechen. Eine geänderte Testdatei meldet die TEST-Knoten, die sie binden: ihr Ergebnis
 * stammt von der alten Fassung. Doku, Snapshot und Dateien ohne Knoten und ohne Modul melden nichts.
 */
export function changeSetFor(changedFiles: string[], ctx: AuditContext): string[] {
  const uids = new Set<string>();
  for (const file of changedFiles) {
    if (ctx.allTests.includes(file)) {
      for (const n of ctx.graph.nodes) {
        if (n.type !== 'TEST') continue;
        const refs = n.attributes?.testRefs as Array<{ file?: string }> | undefined;
        if (Array.isArray(refs) && refs.some((r) => r.file === file)) uids.add(n.uid);
      }
      continue;
    }
    if (!isSourceFile(file)) continue;
    for (const uid of nodesForFile(file, ctx.byFile, ctx.mods)) uids.add(uid);
  }
  return [...uids].sort();
}

/**
 * TEST-Knoten → die Dateien, die sie als Evidenz-Adresse tragen. Eine Bindung mit Werkzeug
 * `manuell` ist eine Testbeschreibung von Hand: sie geht nicht in die Dateien, ihr TEST steht
 * unter `manuell` (CR-GC-964).
 */
export function testFilesOf(
  graph: Graph,
  testIds: string[],
  dateiVorhanden?: (file: string) => boolean,
): { files: string[]; unresolved: string[]; manuell: string[]; fehlend?: Array<{ test: string; file: string }> } {
  const byUid = new Map(graph.nodes.map((n) => [n.uid, n]));
  const files = new Set<string>();
  const unresolved: string[] = [];
  const manuell = new Set<string>();
  const fehlend: Array<{ test: string; file: string }> = [];
  for (const uid of testIds) {
    const refs = byUid.get(uid)?.attributes?.testRefs as Array<{ file?: string; tool?: string }> | undefined;
    if (!Array.isArray(refs) || refs.length === 0) {
      unresolved.push(uid);
      continue;
    }
    for (const ref of refs) {
      if (ref?.tool === manuellWerkzeug()) manuell.add(uid);
      // CR-GC-1190: eine gebundene, aber fehlende Datei faehrt keine Spur — vitest liesse sie still weg.
      else if (ref?.file && dateiVorhanden && !dateiVorhanden(ref.file)) fehlend.push({ test: uid, file: ref.file });
      else if (ref?.file) files.add(ref.file);
    }
  }
  return {
    files: [...files].sort(),
    unresolved: [...new Set([...unresolved, ...fehlend.map((f) => f.test)])],
    manuell: [...manuell].sort(),
    ...(dateiVorhanden ? { fehlend } : {}),
  };
}

/** Testdatei → die Quelldateien, die sie DIREKT importiert (das Vergleichsorakel). */
export function directImports(repoRoot: string, testFiles: string[]): Record<string, string[]> {
  const map = new Map<string, string[]>();
  for (const testFile of testFiles) {
    const text = readFileSync(join(repoRoot, testFile), 'utf8');
    const targets = new Set<string>();
    for (const match of text.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
      const base = normalize(join(dirname(testFile), match[1])).replace(/\.js$/, '.ts');
      for (const candidate of [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts')]) {
        const abs = join(repoRoot, candidate);
        if (existsSync(abs) && statSync(abs).isFile()) targets.add(candidate);
      }
    }
    map.set(testFile, [...targets]);
  }
  return Object.fromEntries(map);
}

/**
 * Die Messung `scripts/model-test-set.json` (CR-GC-1034, erweitert in CR-GC-1040): je Testdatei die
 * Dateien, die der Lauf lädt oder liest, und Verzeichnisse, die Repo-Code listet (`dir/`) (`laedt`). Eine Testdatei ohne Eintrag oder ohne `laedt` fehlt
 * in der Map — die Auswahl behandelt sie als ungemessen.
 */
export const MESSUNG_DATEI = 'scripts/model-test-set.json';
export function loadedByTest(repoRoot: string): Record<string, string[]> {
  const map = new Map<string, string[]>();
  const file = join(repoRoot, MESSUNG_DATEI);
  if (!existsSync(file)) return {};
  const doc = JSON.parse(readFileSync(file, 'utf8')) as { dateien?: Record<string, { laedt?: string[] }> };
  for (const [test, m] of Object.entries(doc.dateien ?? {})) if (Array.isArray(m.laedt)) map.set(test, m.laedt);
  return Object.fromEntries(map);
}

/** Alles, was die Kennzahlen brauchen — einmal gelesen, an alle weitergereicht. */
const AuditContextSchema = z.object({
  graph: GraphSchema,
  byFile: z.record(z.string(), z.array(z.string())),
  mods: z.array(z.object({ uid: z.string(), path: z.string() })),
  /** Nur das Vergleichsorakel von `reichweite` (M2). Die Auswahl liest `loadedByTest`. */
  importsByTest: z.record(z.string(), z.array(z.string())),
  /** Testdatei → Dateien, die ihr Lauf lädt (gemessen, CR-GC-1040). Die Quelle der Auswahl. */
  loadedByTest: z.record(z.string(), z.array(z.string())),
  /** Ändert die Datei ein Verzeichnis-Listing, ist sie neu (nicht in HEAD) oder weg? Nur dann wählt ein gemessenes Listing (CR-GC-1048). */
  listingChange: z.function({ input: [z.string()], output: z.boolean() }),
  allSources: z.array(z.string()),
  allTests: z.array(z.string()),
  /** Gibt es die Datei im Arbeitsbaum? Eine gebundene, aber fehlende Testdatei faehrt keine Spur (CR-GC-1190). */
  dateiVorhanden: z.function({ input: [z.string()], output: z.boolean() }),
});
export type AuditContext = z.infer<typeof AuditContextSchema>;

/**
 * Anfrage an `planCodeLane`: die geänderten Dateien, der Prüfkontext und der Modell-Testsatz
 * (`scripts/model-test-set.mjs`). Liegt neben Quelldateien auch der Snapshot im Diff, nimmt die
 * CODE-Spur ihn dazu — Graph und Import sehen eine Modell-Aenderung nicht (Schlupf von CR-GC-719).
 */
export const CodeLaneAnfrageSchema = z.object({
  changedFiles: z.array(z.string()),
  ctx: AuditContextSchema,
  modelTests: z.array(z.string()).optional(),
});

export interface Selection {
  /** Die Dateien, die laufen müssen. */
  files: string[];
  /** Der Anteil, den ALLEIN der Graph beigetragen hat (für das A/B). */
  graphOnly: string[];
  /** false ⇒ die Auswahl ist NICHT hinreichend, es muss voll gelaufen werden. */
  complete: boolean;
  reason: string;
  unresolvedFiles: string[];
  /**
   * TEST-Knoten in der Auswahl OHNE auflösbares `testRefs` (CR-GC-541). Sie sind
   * betroffen, haben aber keine Laufadresse — sie fallen aus der Menge heraus und
   * werden deshalb GENANNT. Ein Lauf, der weniger gesehen hat, darf nicht wie ein
   * geprüfter aussehen.
   */
  unresolvedTests: string[];
  /** Gebundene, aber fehlende Testdateien: der TEST und der Pfad, nie im Befehl (CR-GC-1190). */
  fehlend: Array<{ test: string; file: string }>;
  /** TEST-Knoten in der Auswahl, die ein Mensch durchfuehrt (Werkzeug `manuell`, CR-GC-964). */
  manuell: string[];
  /**
   * Die Bindungsquote dieses ChangeSets: Quelldateien mit Knoten im Modell ÷
   * betrachtete Quelldateien. Sie ist die REICHWEITE der Auswahl, keine Nebenzahl.
   */
  binding: { sources: number; bound: number };
}

/**
 * Die Auswahl für einen ChangeSet von DATEIEN — inklusive der Fallback-Regel.
 *
 * `complete: false` heißt: mindestens eine geänderte Datei ist nicht auflösbar (kein
 * Knoten, ein Trigger wie `package.json`, oder — seit CR-GC-541 — eine Auswahl, die bei
 * geänderten Quelldateien LEER bliebe). Dann ist der Volllauf die einzige ehrliche
 * Antwort — eine leere Auswahl darf NIE zu `--passWithNoTests` werden, das wäre ein
 * grüner Lauf ohne einen einzigen Test.
 *
 * Mitgeliefert wird seit CR-GC-541, was die Auswahl NICHT sieht: `unresolvedTests` (ein
 * betroffener TEST ohne `testRefs` hat keine Laufadresse) und `binding` (wie viel vom
 * ChangeSet überhaupt im Modell hängt). Beides ist die Reichweite der Aussage, nicht Beiwerk.
 */
export function selectForChange(changedFiles: string[], ctx: AuditContext, opts: { assumeModelComplete?: boolean } = {}): Selection {
  const { graph, byFile, mods, loadedByTest: loaded, allTests, listingChange, dateiVorhanden } = ctx;
  const selected = new Set(changedFiles.filter((f) => allTests.includes(f)));
  const graphOnly = new Set<string>();
  const unresolvedFiles: string[] = [];
  const unresolvedTests = new Set<string>();
  const fehlend = new Map<string, { test: string; file: string }>();
  const manuell = new Set<string>();
  const sources = changedFiles.filter((f) => isSourceFile(f) && !allTests.includes(f));
  const measured = (f: string): string[] => Object.entries(loaded).filter(([, files]) => files.includes(f)).map(([t]) => t);
  // Ein Eintrag `dir/` ist ein gemessenes Verzeichnis-Listing (CR-GC-1048): jede Datei darunter, auch eine neue, wählt den Lister.
  // Ein Listing liest die Datei nicht und bindet sie nicht: der Lister ist Auswahl, kein Leser für die Bindung.
  // Eine geänderte, bestehende Datei ändert kein Listing: sonst wählte jede Änderung in `src/` die 168 Tests, die es listen.
  const listers = (f: string): string[] =>
    !listingChange(f) ? [] : Object.entries(loaded).filter(([, files]) => files.some((e) => e.endsWith('/') && f.startsWith(e))).map(([t]) => t);
  // Eine Testdatei ohne Messung ist unsichtbar für die Auswahl: dann gibt es keine ehrliche Teilmenge.
  const unmeasured = allTests.filter((t) => !(t in loaded) && !selected.has(t));

  for (const file of changedFiles) {
    // Jede Datei, die ein Lauf liest — Quelle, Fixture, Skill-Text, auch eine Testdatei (CR-GC-1048) — wählt ihre gemessenen Leser.
    const readers = measured(file);
    for (const testFile of [...readers, ...listers(file)]) selected.add(testFile);
    if (allTests.includes(file) || !isSourceFile(file)) continue; // Doku/CR/Snapshot ohne Leser tragen keinen Test
    const nodes = nodesForFile(file, byFile, mods);
    if (nodes.length === 0) {
      if (readers.length === 0) unresolvedFiles.push(file);
      continue;
    }
    const resolved = testFilesOf(graph, impactedTests({ graph, changeSet: nodes }).testIds, dateiVorhanden);
    for (const uid of resolved.unresolved) unresolvedTests.add(uid);
    for (const f of resolved.fehlend ?? []) fehlend.set(`${f.test}\0${f.file}`, f);
    for (const uid of resolved.manuell) manuell.add(uid);
    for (const testFile of resolved.files) {
      graphOnly.add(testFile);
      selected.add(testFile);
    }
  }

  // `assumeModelComplete` beantwortet die Deckenfrage des Spikes: was WÄRE die Auswahl,
  // wenn jede geänderte Datei einen Knoten hätte? Dann trägt das Import-Netz die Datei
  // und der Fallback entfällt. Nur fürs Messen — nie für einen echten Lauf.
  const trigger = changedFiles.find((f) => FULL_RUN_TRIGGERS.some((re) => re.test(f)));
  // Eine LEERE Auswahl bei geänderten Quelldateien ist der zweite Weg ins falsche Grün
  // (CR-GC-541): auflösbar, aber ohne eine einzige Testdatei — `vitest run` ohne Argumente
  // wäre dann die ganze Suite, `--passWithNoTests` ein Lauf ohne Test. Beides ist keine
  // Auswahl, also ist der Volllauf hier die einzige ehrliche Antwort.
  const emptyDespiteSources = sources.length > 0 && selected.size === 0;
  const bound = sources.length - unresolvedFiles.filter((f) => sources.includes(f)).length;
  // Auch eine geaenderte oder geloeschte Testdatei zaehlt (CR-GC-1275): die Messung bricht am roten Test ab
  // und laesst seinen Eintrag weg. Reine Dokumentaenderungen loesen nichts aus.
  const ungemessen = (sources.length > 0 || changedFiles.some(isTestFile)) && unmeasured.length > 0;
  const complete =
    trigger === undefined &&
    !emptyDespiteSources &&
    !ungemessen &&
    (unresolvedFiles.length === 0 || opts.assumeModelComplete === true);
  const reason = trigger
    ? `full run: ${trigger}`
    : ungemessen
      ? `full run: ${unmeasured.length} Testdatei(en) ungemessen (npm run verify:model:messen)`
      : unresolvedFiles.length > 0 && !complete
      ? `full run: ${unresolvedFiles.length} unbound file(s)`
      : emptyDespiteSources
        ? `full run: Auswahl leer bei ${sources.length} Quelldatei(en)`
        : complete
          ? 'selective'
          : `full run: ${unresolvedFiles.length} unbound file(s)`;
  return {
    files: complete ? [...selected].sort() : [...allTests].sort(),
    graphOnly: [...graphOnly].sort(),
    complete,
    reason,
    unresolvedFiles: trigger ? [...new Set([trigger, ...unresolvedFiles])] : unresolvedFiles,
    unresolvedTests: [...unresolvedTests].sort(),
    fehlend: [...fehlend.values()].sort((a, b) => (a.test + a.file).localeCompare(b.test + b.file)),
    manuell: [...manuell].sort(),
    binding: { sources: sources.length, bound },
  };
}

/**
 * Die dritte Spur (CR-GC-541): der Plan für `npm run verify:code` — welche Spur, welche
 * Dateien, welcher Befehl, und was die Auswahl NICHT gesehen hat.
 *
 * Liegt hier und nicht im Runner, weil der Runner dünn bleibt (wie bei `verify:model` /
 * `test-selection-audit`) und dieser Plan aus `src/` heraus unit-getestet wird — eine
 * Ausgabe, die nur im Skript entsteht, prüft niemand.
 */
/** Der committete Snapshot im Diff — dann ist die Aenderung auch eine Modell-Aenderung (CR-GC-720). */
const MODEL_SNAPSHOT = /^docs\/graph\/[^/]+\.graph\.json$/;

export function planCodeLane({ changedFiles, ctx, modelTests = [] }: z.infer<typeof CodeLaneAnfrageSchema>): CodeLanePlan {
  const selection = selectForChange(changedFiles, ctx);
  const modellAenderung = changedFiles.some((f) => MODEL_SNAPSHOT.test(f));
  const modellSatz = modellAenderung && selection.complete && selection.files.length > 0
    ? modelTests.filter((t) => ctx.allTests.includes(t) && !selection.files.includes(t))
    : [];
  if (modellSatz.length > 0) selection.files = [...selection.files, ...modellSatz].sort();
  const byUid = new Map(ctx.graph.nodes.map((n) => [n.uid, n]));
  const sources = changedFiles.filter((f) => isSourceFile(f) && !ctx.allTests.includes(f));
  const lane: CodeLanePlan['lane'] =
    selection.files.length === 0 ? 'KEINE' : selection.complete ? 'CODE' : 'VOLL';
  const pct = (a: number, b: number): string => (b === 0 ? '—' : `${Math.round((100 * a) / b)} %`);

  const lines = [
    `[verify:code] ChangeSet: ${changedFiles.length} Datei(en), davon ${sources.length} Quelldatei(en).`,
    `[verify:code] Bindung: ${selection.binding.bound}/${selection.binding.sources} Quelldatei(en) im Modell oder gemessen ` +
      `(${pct(selection.binding.bound, selection.binding.sources)}) — so weit reicht diese Auswahl.`,
  ];
  if (lane === 'CODE') {
    const viaImport = selection.files.filter((f) => !selection.graphOnly.includes(f)).length;
    lines.push(
      `[verify:code] Spur: CODE — ${selection.files.length} von ${ctx.allTests.length} Testdateien; ` +
        `${selection.graphOnly.length} aus dem Graphen, ${viaImport - modellSatz.length} über die Messung` +
        (modellSatz.length > 0 ? `, ${modellSatz.length} aus dem Modell-Satz (Snapshot im Diff).` : '.'),
    );
  } else if (lane === 'VOLL') {
    lines.push(`[verify:code] Spur: VOLL — ${selection.reason}.`);
    for (const file of selection.unresolvedFiles) {
      const trigger = FULL_RUN_TRIGGERS.some((re) => re.test(file));
      lines.push(`[verify:code]   ${trigger ? 'Volllauf-Ausloeser' : 'ohne Bindung'}: ${file}`);
    }
    lines.push(`[verify:code]   Ein Gate, das ohne Bindung gruen meldet, ist schlimmer als keins.`);
  } else {
    lines.push('[verify:code] Spur: KEINE — keine Quelldatei im ChangeSet.');
    lines.push('[verify:code]   Für Modell-/Doku-Änderungen ist `npm run verify:model` die Spur.');
  }
  for (const f of selection.fehlend) {
    lines.push(
      `[verify:code]   unaufgeloest: ${f.test} "${byUid.get(f.test)?.name ?? f.test}" — gebundene Datei fehlt: ${f.file}; ` +
        `sie steht nicht im Befehl, diese Abnahme faehrt die Spur NICHT.`,
    );
  }
  for (const uid of selection.unresolvedTests.filter((u) => !selection.fehlend.some((f) => f.test === u))) {
    lines.push(
      `[verify:code]   unaufgeloest: ${uid} "${byUid.get(uid)?.name ?? uid}" — kein testRefs, keine Laufadresse; ` +
        `diese Abnahme faehrt die Spur NICHT.`,
    );
  }
  for (const uid of selection.manuell) {
    lines.push(
      `[verify:code]   von Hand faellig: ${uid} "${byUid.get(uid)?.name ?? uid}" — Testbeschreibung, diese Spur ` +
        `faehrt sie NICHT; das Ergebnis kommt ueber graph_test_ingest mit tool "${manuellWerkzeug()}".`,
    );
  }
  lines.push('[verify:code] Die volle Suite bleibt der Riegel vor Publish und in CI.');

  // Der Befehl der VOLLEN Spur ist die volle Suite — nicht ihre 142 Dateinamen. Eine
  // ausgeschriebene Liste, die ohnehin alles ist, verbirgt die Ansage im Rauschen.
  const command =
    lane === 'KEINE' ? null : lane === 'VOLL' ? 'npx vitest run' : `npx vitest run ${selection.files.join(' ')}`;
  return CodeLanePlanSchema.parse({
    lane,
    files: selection.files,
    command,
    reason: selection.reason,
    binding: selection.binding,
    unresolvedTests: selection.unresolvedTests,
    manuell: selection.manuell,
    lines,
  });
}

const zahl = z.number().int().nonnegative();
const anteil = z.number().min(0).max(1);

export const CoverageSchema = z.strictObject({
  sources: z.strictObject({ total: zahl, bound: zahl, unbound: z.array(z.string()) }),
  tests: z.strictObject({ total: zahl, anchored: zahl, unanchored: z.array(z.string()) }),
});
export type Coverage = z.infer<typeof CoverageSchema>;

/** M1/M3 — was vom Repo überhaupt modelliert ist. */
export function coverage(ctx: AuditContext): Coverage {
  const { graph, byFile, mods, allSources, allTests } = ctx;
  // NUR TEST-Knoten zaehlen. `testRefs` an einem anderen Typ ist keine Abnahme, sondern
  // ein Bindungs-Irrlaeufer — real vorgefunden an FUNC-upgrade, wo er dem Audit eine
  // verankerte Datei vortaeuschte, die `graph_test_ingest` folgerichtig nicht aufloeste
  // (CR-GC-385). Ein Instrument, das eine Bindung am falschen Typ gutschreibt, meldet
  // genau die Vollstaendigkeit, die es pruefen soll.
  const anchored = new Set<string>();
  for (const node of graph.nodes) {
    if (node.type !== 'TEST') continue;
    const refs = node.attributes?.testRefs as Array<{ file?: string }> | undefined;
    if (Array.isArray(refs)) for (const ref of refs) if (ref?.file) anchored.add(ref.file);
  }
  const unbound = allSources.filter((f) => nodesForFile(f, byFile, mods).length === 0);
  const unanchored = allTests.filter((f) => !anchored.has(f));
  return {
    sources: { total: allSources.length, bound: allSources.length - unbound.length, unbound },
    tests: { total: allTests.length, anchored: allTests.length - unanchored.length, unanchored },
  };
}

export const ReichweiteSchema = z.strictObject({
  /** Summe über alle Quelldateien mit Knoten: vom Graph-Anteil gewählte Testdateien. */
  selected: zahl,
  /** Testdateien, die die Quelldatei direkt importieren. */
  coupled: zahl,
  /** Davon gewählt. */
  hit: zahl,
  /** `hit / coupled`; 1 ohne gekoppelten Test. */
  ratio: anteil,
  /** Gewählte Testdateien, deren gemessener Lauf die Quelldatei lädt (`ctx.loadedByTest`). */
  loaded: zahl,
  /** `loaded / selected`; 1 ohne Auswahl. */
  loadedRatio: anteil,
  rows: z.array(z.strictObject({ file: z.string(), selected: zahl, coupled: zahl, hit: zahl })),
});
export type Reichweite = z.infer<typeof ReichweiteSchema>;

/**
 * M2 — wie weit der reine Graph-Anteil reicht: gegen das Direkt-Import-Orakel (Recall) und gegen den gemessenen Lauf
 * (CR-GC-1129). Ein Test ohne Messung zählt als gewählt, nicht als ladend.
 */
export function reichweite(ctx: AuditContext): Reichweite {
  const { graph, byFile, mods, importsByTest, loadedByTest: laedt, allSources } = ctx;
  const rows: Reichweite['rows'] = [];
  let selected = 0;
  let coupled = 0;
  let hit = 0;
  let loaded = 0;
  for (const file of allSources) {
    const nodes = nodesForFile(file, byFile, mods);
    if (nodes.length === 0) continue;
    const picked = testFilesOf(graph, impactedTests({ graph, changeSet: nodes }).testIds).files;
    const truth = Object.entries(importsByTest).filter(([, imports]) => imports.includes(file)).map(([testFile]) => testFile);
    const intersection = picked.filter((f) => truth.includes(f));
    selected += picked.length;
    coupled += truth.length;
    hit += intersection.length;
    loaded += picked.filter((t) => laedt[t]?.includes(file)).length;
    rows.push({ file, selected: picked.length, coupled: truth.length, hit: intersection.length });
  }
  const verhaeltnis = (a: number, b: number): number => (b === 0 ? 1 : a / b);
  return { selected, coupled, hit, ratio: verhaeltnis(hit, coupled), loaded, loadedRatio: verhaeltnis(loaded, selected), rows };
}

export const PotentialSchema = z.strictObject({
  commits: zahl,
  /** Dateiläufe mit dem heutigen Modell UND dem ehrlichen Fallback (Volllauf bei Lücke). */
  selected: zahl,
  /** Dateiläufe, wenn jede geänderte Datei einen Knoten hätte — die Decke. */
  ceiling: zahl,
  graphOnly: zahl,
  full: zahl,
  savedPct: z.number(),
  ceilingSavedPct: z.number(),
  perCommit: z.array(z.strictObject({ sha: z.string(), selected: zahl, graphOnly: zahl, complete: z.boolean() })),
});
export type Potential = z.infer<typeof PotentialSchema>;

/** M8 — was die Auswahl über die letzten `n` Commits an Dateiläufen gespart hätte. */
export function potential(repoRoot: string, ctx: AuditContext, commits: number): Potential {
  const git = (args: string[]): string => rufeGit({ argumente: args, ordner: repoRoot });
  const shas = git(['log', `-n${commits}`, '--format=%H']).trim().split('\n').filter(Boolean);
  const perCommit: Potential['perCommit'] = [];
  let selected = 0;
  let ceiling = 0;
  let graphOnly = 0;
  for (const sha of shas) {
    const files = git(['show', '--name-only', '--format=', sha]).trim().split('\n').filter(Boolean);
    const result = selectForChange(files, ctx);
    selected += result.files.length;
    ceiling += selectForChange(files, ctx, { assumeModelComplete: true }).files.length;
    graphOnly += result.graphOnly.length;
    perCommit.push({ sha: sha.slice(0, 7), selected: result.files.length, graphOnly: result.graphOnly.length, complete: result.complete });
  }
  const full = shas.length * ctx.allTests.length;
  const saved = (n: number): number => (full === 0 ? 0 : 100 - (100 * n) / full);
  return { commits: shas.length, selected, ceiling, graphOnly, full, savedPct: saved(selected), ceilingSavedPct: saved(ceiling), perCommit };
}

/** Dateien im letzten Commit; ohne git oder ohne Commit leer, dann gilt jede Datei als neu (mehr Auswahl, nie weniger). */
function headFiles(repoRoot: string): Set<string> {
  try {
    return new Set(rufeGit({ argumente: ['ls-tree', '-r', '--name-only', 'HEAD'], ordner: repoRoot, maxPuffer: 64 * 1024 * 1024 }).split('\n').filter(Boolean));
  } catch {
    return new Set();
  }
}

export function buildContext(repoRoot: string, snapshotRel = snapshotPfad({ repoRoot })): AuditContext {
  const text = new ModellDatei().text(join(repoRoot, snapshotRel));
  if (text === null) throw new Error(`kein Snapshot: ${join(repoRoot, snapshotRel)}`);
  const graph = leseSnapshot(JSON.parse(text)).graph;
  const allSources = walk(join(repoRoot, 'src'), isSourceFile).map((p) => relative(repoRoot, p));
  const allTests = walk(join(repoRoot, 'tests'), isTestFile).map((p) => relative(repoRoot, p));
  const head = headFiles(repoRoot);
  return {
    graph,
    byFile: fileToNodes(graph),
    mods: modPaths(graph),
    importsByTest: directImports(repoRoot, allTests),
    loadedByTest: loadedByTest(repoRoot),
    listingChange: (f) => !head.has(f) || !existsSync(join(repoRoot, f)),
    dateiVorhanden: (f) => existsSync(join(repoRoot, f)),
    allSources,
    allTests,
  };
}

/** Die Anfrage an die Prüfung der Testauswahl: das Repo und wie viele Commits das Potenzial rechnet (`null` = keines). */
export const TestauswahlAnfrageSchema = z.strictObject({
  repoRoot: z.string().min(1),
  commits: z.number().int().min(1).nullable(),
});
export type TestauswahlAnfrage = z.infer<typeof TestauswahlAnfrageSchema>;

/** Was die Prüfung der Testauswahl misst: M1/M3 Abdeckung, M2 Reichweite, M8 Potenzial. */
export const TestauswahlBerichtSchema = z.strictObject({
  snapshot: z.string().min(1),
  coverage: CoverageSchema,
  reichweite: ReichweiteSchema,
  potential: PotentialSchema.nullable(),
});
export type TestauswahlBericht = z.infer<typeof TestauswahlBerichtSchema>;

/** Misst am committeten Snapshot, ob der Graph sagen kann, welche Tests laufen müssen (FUNC-testauswahl-pruefen). */
export function pruefeTestauswahl(anfrage: TestauswahlAnfrage): TestauswahlBericht {
  const { repoRoot, commits } = TestauswahlAnfrageSchema.parse(anfrage);
  const snapshot = snapshotPfad({ repoRoot });
  const ctx = buildContext(repoRoot, snapshot);
  return TestauswahlBerichtSchema.parse({
    snapshot,
    coverage: coverage(ctx),
    reichweite: reichweite(ctx),
    potential: commits === null ? null : potential(repoRoot, ctx, commits),
  });
}

/** Der Bericht als Text — ein Aufruf, damit der Runner dünn bleibt. */
export function renderAudit({ snapshot, coverage: cov, reichweite: rec, potential: pot }: TestauswahlBericht): string {
  const pct = (a: number, b: number): string => (b === 0 ? '—' : `${Math.round((100 * a) / b)} %`);
  const lines = [
    `test-selection-audit — ${snapshot}`,
    `  M1 Quellseite   ${cov.sources.bound}/${cov.sources.total} Dateien modelliert (${pct(cov.sources.bound, cov.sources.total)})`,
    `  M3 Testseite    ${cov.tests.anchored}/${cov.tests.total} Dateien verankert (${pct(cov.tests.anchored, cov.tests.total)})`,
    `  M2 Recall       ${rec.hit}/${rec.coupled} direkt gekoppelte Tests getroffen (${pct(rec.hit, rec.coupled)}), Auswahl ${rec.selected}`,
    ...(pot === null ? [] : [
      `  M8 Potenzial    ${pot.selected} statt ${pot.full} Dateiläufe über ${pot.commits} Commits (${Math.round(pot.savedPct)} % weniger), davon ${pot.graphOnly} aus dem Graphen`,
      `     Decke        ${pot.ceiling} Dateiläufe (${Math.round(pot.ceilingSavedPct)} % weniger), wenn jede geänderte Datei einen Knoten hätte`,
    ]),
  ];
  const gaps = rec.rows.filter((r) => r.hit < r.coupled).sort((a, b) => b.coupled - b.hit - (a.coupled - a.hit));
  if (gaps.length > 0) {
    lines.push('', '  größte Lücken (Datei | Auswahl | gekoppelt | Treffer):');
    for (const row of gaps.slice(0, 10)) lines.push(`    ${row.file} | ${row.selected} | ${row.coupled} | ${row.hit}`);
  }
  if (cov.sources.unbound.length > 0) lines.push('', `  ohne Knoten (${cov.sources.unbound.length}): ${cov.sources.unbound.join(' ')}`);
  if (cov.tests.unanchored.length > 0) lines.push('', `  ohne TEST-Knoten (${cov.tests.unanchored.length}): ${cov.tests.unanchored.join(' ')}`);
  return lines.join('\n');
}
