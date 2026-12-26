#!/usr/bin/env node
/**
 * Lock-Prüfung (CR-GC-1197): die gestagte `package-lock.json` passt zur gestagten `package.json`, sonst bricht `npm ci` in der CI ab.
 * Zwei Stufen, die einzige Stelle dieser Regel (tests/lockfile-sync.test.ts ruft sie von hier):
 *
 *  1. Spiegel: die Abhängigkeiten in `packages[""]` des Locks sind zeichengleich mit denen der `package.json`
 *     (die Bedingung, die `npm ci` zuerst prüft; Handänderung der `package.json` ohne `npm install`).
 *  2. Aufgelöste Version: erfüllt die Version im Lock die Range? Offline, mit der Range-Arithmetik von npm selbst
 *     (das `semver`, das npm mitbringt; kein neues Paket, keine zweite Wahrheit).
 *     Nur wenn sie nicht passt, fragt die Prüfung das Register (`npm view <paket>@<range> version --json`, kurze Zeitgrenze):
 *       - eine veröffentlichte Version passt  -> BLOCKED, das Lock ist veraltet (`npm install`);
 *       - keine passt                         -> durchlassen, "noch nicht veröffentlicht": Floor-Commit (FAQ peer-floor-wann)
 *                                                und Release-Commit von `aise release prepare` liegen vor dem Publish;
 *       - Register nicht erreichbar           -> durchlassen und sagen, dass nicht geprüft wurde.
 *
 * Läuft im pre-commit-Hook, sobald `package.json` oder `package-lock.json` gestaget ist; gelesen wird der INDEX
 * (`git show :<datei>`). Ein Repo ohne Lock im Index hat nichts zu prüfen.
 *
 * Exit 0: nichts zu melden (Hinweise auf stderr). Exit 1: Differenz, oder der Index ist nicht lesbar.
 *
 * @author andreas@siglochconsulting
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const FELDER = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'];

const git = (args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
const imIndex = (datei) => { try { return git(['show', `:${datei}`]); } catch { return null; } };

/** Je Feld und Paket, wo `package.json` und der Spiegel im Lock auseinanderliegen. */
export function lockDifferenz(pkg, lock) {
  const wurzel = lock.packages?.[''] ?? {};
  const diff = [];
  for (const feld of FELDER) {
    const deklariert = pkg[feld] ?? {};
    const gespiegelt = wurzel[feld] ?? {};
    for (const name of Object.keys({ ...deklariert, ...gespiegelt }).sort()) {
      if (deklariert[name] !== gespiegelt[name]) diff.push(`${feld}: ${name}  package.json=${deklariert[name] ?? '—'}  lock=${gespiegelt[name] ?? '—'}`);
    }
  }
  return diff;
}

/**
 * Die Range-Arithmetik von npm selbst: das `semver`, das npm mitbringt (kein neues Paket, keine zweite Wahrheit). Gesucht wird
 * hinter jedem `npm` im PATH, dann im `node_modules` des Arbeitsordners. `null`, wenn keins zu laden ist.
 * (`npm ci --dry-run --offline` taugt nicht: ohne warmen Cache bricht es mit ENOTCACHED ab, bevor es die Range prueft.)
 */
function ladeSemver() {
  const kandidaten = [];
  try { kandidaten.push(...execFileSync('which', ['-a', 'npm'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean).map((p) => realpathSync(p))); } catch { /* kein npm */ }
  kandidaten.push(join(process.cwd(), 'package.json'));
  for (const k of kandidaten) {
    try { return createRequire(k)('semver'); } catch { /* naechster */ }
  }
  return null;
}

/** Deklarierte Abhaengigkeiten, deren aufgeloeste Version im Lock die Range nicht erfuellt; `null`, wenn kein semver zu laden ist. */
export function unerfuellteRanges(pkg, lock, semver = ladeSemver()) {
  if (!semver) return null;
  const offen = [];
  for (const feld of FELDER) {
    for (const [name, range] of Object.entries(pkg[feld] ?? {})) {
      const aufgeloest = lock.packages?.[`node_modules/${name}`]?.version;
      if (aufgeloest && semver.validRange(range) && !semver.satisfies(aufgeloest, range, { includePrerelease: true })) offen.push({ name, aufgeloest, range });
    }
  }
  return offen;
}

/** Was das Register zu `name@range` sagt: `{ veroeffentlicht: [versionen] }`, `{ veroeffentlicht: [] }` oder `{ erreichbar: false }`. */
export function registerStand(name, range) {
  const r = spawnSync('npm', ['view', `${name}@${range}`, 'version', '--json', '--fetch-retries=0', '--fetch-timeout=5000'], { encoding: 'utf8', timeout: 8_000 });
  let antwort;
  try { antwort = r.stdout?.trim() ? JSON.parse(r.stdout) : undefined; } catch { antwort = undefined; }
  if (r.status === 0 && antwort !== undefined) return { veroeffentlicht: [antwort].flat() };
  if (antwort?.error?.code === 'E404') return { veroeffentlicht: [] };
  return { erreichbar: false };
}

if (import.meta.url === new URL(process.argv[1], 'file:').href) {
  const lockText = imIndex('package-lock.json');
  const pkgText = imIndex('package.json');
  if (lockText === null || pkgText === null) process.exit(0);
  let diff, pkg, lock;
  try {
    pkg = JSON.parse(pkgText);
    lock = JSON.parse(lockText);
    diff = lockDifferenz(pkg, lock);
  } catch (e) {
    process.stderr.write(`BLOCKED (CR-GC-1197): package.json oder package-lock.json im Index ist kein JSON (${e.message}).\n`);
    process.exit(1);
  }
  if (diff.length) {
    process.stderr.write('BLOCKED (CR-GC-1197): package-lock.json passt nicht zu package.json — `npm ci` bricht in der CI ab.\n');
    for (const d of diff) process.stderr.write(`  ${d}\n`);
    process.stderr.write('Behebung: npm install laufen lassen, package-lock.json stagen, erneut committen.\n');
    process.exit(1);
  }
  const offen = unerfuellteRanges(pkg, lock);
  if (offen === null) {
    process.stderr.write('[lock-pruefung] aufgeloeste Versionen nicht geprueft: kein semver zu laden.\n');
  } else {
    const veraltet = [];
    for (const o of offen) {
      const st = registerStand(o.name, o.range);
      if (st.erreichbar === false) process.stderr.write(`[lock-pruefung] ${o.name}@${o.range}: Register nicht erreichbar, nicht geprueft, ob das Lock (${o.aufgeloest}) folgen kann.\n`);
      else if (st.veroeffentlicht.length === 0) process.stderr.write(`[lock-pruefung] ${o.name}@${o.range}: noch nicht veroeffentlicht, Lock kann nicht folgen (aufgeloest ${o.aufgeloest}).\n`);
      else veraltet.push(`${o.name}: Lock hat ${o.aufgeloest}, package.json verlangt ${o.range}, veroeffentlicht ist ${st.veroeffentlicht.join(', ')}`);
    }
    if (veraltet.length) {
      process.stderr.write('BLOCKED (CR-GC-1197): package-lock.json ist veraltet — die aufgeloeste Version erfuellt die Range nicht, obwohl eine passende Version veroeffentlicht ist; `npm ci` bricht in der CI ab.\n');
      for (const v of veraltet) process.stderr.write(`  ${v}\n`);
      process.stderr.write('Behebung: npm install laufen lassen, package-lock.json stagen, erneut committen.\n');
      process.exit(1);
    }
  }
}
