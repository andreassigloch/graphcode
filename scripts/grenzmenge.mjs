#!/usr/bin/env node
// CR-GC-545 — Grenzmenge: welche Verträge (Zod-Schema, TS-Typ) kreuzen eine MOD-Grenze, und welche davon fehlen
// im Modell? Ein Typ, der die Grenze verlässt, ist ein SCHEMA.
//
// CR-GC-1226: Funktionen und Klassen misst dieses Skript nicht mehr. Ob ein Aufruf über den Rand eines Moduls oder
// eines Funktionsblocks im Modell steht, prüft die Regel RC-13 (contracts); eine zweite Rechnung wäre ein zweites Ergebnis.
//
// CR-GC-1128 — die Art eines Symbols bestimmt seine DEKLARATION in der Quelldatei (Funktion, Klasse,
// Zod-Schema, Typ, fester Wert), nicht sein Name (`grenzmenge-deklaration.mjs`). Feste Werte zaehlen nicht zur
// Pflichtmenge, ein per z.infer/z.input/z.output abgeleiteter Typ ist das Symbol seines Schemas, und ein
// Interface, das ein gebundener Vertrag per `extends` erweitert, gilt als gedeckt.
//
// Voraussetzung ist CR-GC-544: ohne `MOD.path` loest kaum eine Datei zu einem MOD auf.
//
// Aufruf aus dem graphcode-Repo: node scripts/grenzmenge.mjs
// Read-only: liest den committeten Snapshot und die Quellen, schreibt nichts.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';
import { snapshotPfad } from '../dist/kernel/harness-import.js';
import { liesDeklarationen, falteSchema } from './grenzmenge-deklaration.mjs';

const IMPORT = /import\s+(type\s+)?\{([^}]*)\}\s+from\s+'([^']+)'/g;
/** Art im Sinn der Messung: SCHEMA zaehlt, WERT steht getrennt daneben, FUNC gehoert RC-13. */
const gruppeVon = (art) => (art === 'funktion' || art === 'klasse' ? 'FUNC' : art === 'wert' ? 'WERT' : 'SCHEMA');
const ANZEIGE = { zod: 'Zod-Schema', typ: 'TS-Typ', abgeleitet: 'abgeleiteter Typ' };
const RANG = ['zod', 'abgeleitet', 'typ'];

/**
 * Die Messung als Funktion — CR-GC-546 braucht dieselben Zahlen fuer den Kennzahlen-Verlauf,
 * und eine zweite Rechnung waere ein zweites Ergebnis. Ein Rechenweg, zwei Aufrufer.
 * @param {string} [REPO]
 */
export function messeGrenzmenge(REPO = process.cwd()) {
// Greenfield: noch kein Snapshot, noch kein src/. Das ist ein ZUSTAND, kein Fehler — die
// Null-Zeile eines neuen Projekts muss gezogen werden koennen, sonst hat „start -> ende"
// keinen Start (CR-GC-548). `leer` sagt es der Zeile, statt eine Null zu erfinden.
// Welche Datei das Modell ist, sagt `snapshotPfad`: in einem Arbeitsordner mit anderem Namen (Nachtlauf, Strang)
// heisst sie nicht wie der Ordner (CR-GC-1264).
const graphDir = join(REPO, 'docs', 'graph');
const ohneModell = !existsSync(graphDir) || !readdirSync(graphDir).some((f) => f.endsWith('.graph.json'));
const modell = ohneModell ? null : snapshotPfad({ repoRoot: REPO });
const graph = modell !== null
  ? JSON.parse(readFileSync(join(REPO, modell), 'utf8'))
  : { graphVersion: 0, elements: [], traces: [] };
const quellDir = join(REPO, 'src');

// ---------------------------------------------------------------------------
// Datei -> MOD, beide Wege wie `buildModResolver` in contracts (CR-SM-268)
// ---------------------------------------------------------------------------
const typeOf = new Map(graph.elements.map((e) => [e.id, e.type]));
const direkt = new Map();
for (const e of graph.elements) {
  if (e.type !== 'FUNC' || !e.realRef?.file) continue;
  const t = graph.traces.find((t) => t.source === e.id && t.type === 'allocate' && typeOf.get(t.target) === 'MOD');
  if (t) direkt.set(e.realRef.file, t.target);
}
const pfade = graph.elements
  .filter((e) => e.type === 'MOD' && typeof e.path === 'string' && e.path.length > 0)
  .map((e) => [e.id, e.path]);
const modOf = (f) => {
  if (direkt.has(f)) return direkt.get(f);
  let best = null;
  for (const [id, p] of pfade) if ((f === p || f.startsWith(p + '/')) && (!best || p.length > best[1].length)) best = [id, p];
  return best?.[0];
};

// ---------------------------------------------------------------------------
// Quellen lesen: Dateien, Importe, Deklarationen (CR-GC-1128)
// ---------------------------------------------------------------------------
const walk = (d, out = []) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    // CR-GC-548: nicht nur .ts — graph-view-edit ist JSX, und ein Projekt, das der Laeufer
    // nicht liest, meldet 0 Grenzsymbole statt „nicht gemessen". Das ist derselbe Fehler,
    // den `skipped`/`importCoverage` in der Familie ueberall sonst vermeiden.
    else if (/\.(ts|tsx|js|jsx|mjs)$/.test(e.name) && !/\.d\.ts$/.test(e.name)) out.push(p.slice(REPO.length + 1));
  }
  return out;
};
const dateien = existsSync(quellDir) ? walk(quellDir) : [];

/** Importspezifizierer -> Quelldatei. Er traegt die LAUFZEIT-Endung (.js) oder gar keine; die Quelle kann
 *  .ts/.tsx/.js/.jsx/.mjs heissen oder ein Verzeichnis mit index.* sein. Paket-Importe: undefined. */
const quelleVon = (f, spez) => {
  if (!spez.startsWith('.')) return undefined; // Paket-Importe: RC-06s Gebiet, nicht MOD-Grenze
  const roh = normalize(join(dirname(f), spez));
  const kandidaten = [roh, ...['.ts', '.tsx', '.js', '.jsx', '.mjs'].flatMap((ext) => [
    roh.replace(/\.js$/, ext), roh + ext, join(roh, 'index' + ext),
  ])];
  return kandidaten.find((k) => existsSync(join(REPO, k)) && !k.endsWith('/'));
};

const infoCache = new Map();
const info = (f) => {
  if (!infoCache.has(f)) infoCache.set(f, existsSync(join(REPO, f)) ? liesDeklarationen(readFileSync(join(REPO, f), 'utf8')) : null);
  return infoCache.get(f);
};
/** Lokaler Name -> { quelle (Importspezifizierer), name (Name in der Quelle) } der benannten Importe einer Datei. */
const importeCache = new Map();
const importeVon = (f) => {
  if (!importeCache.has(f)) {
    const m = new Map();
    for (const t of readFileSync(join(REPO, f), 'utf8').matchAll(IMPORT))
      for (const x of t[2].split(',')) {
        const [orig, lokal] = x.trim().replace(/^type\s+/, '').split(/\s+as\s+/).map((y) => y.trim());
        if (orig) m.set(lokal ?? orig, { quelle: t[3], name: orig });
      }
    importeCache.set(f, m);
  }
  return importeCache.get(f);
};

/** Wo ist `name`, exportiert aus `datei`, deklariert? Re-Exporte werden verfolgt; null = nicht zuzuordnen. */
const loese = (datei, name, tiefe = 0) => {
  const d = info(datei);
  if (!d || tiefe > 8) return null;
  const decl = d.decls.get(name);
  if (decl?.exportiert) return { datei, name, decl };
  for (const e of d.exportListe.filter((x) => x.name === name)) {
    if (e.quelle === null) {
      const lokal = d.decls.get(e.lokal);
      if (lokal) return { datei, name: e.lokal, decl: lokal };
      const imp = importeVon(datei).get(e.lokal); // `import { X } …; export { X }`
      const z = imp && quelleVon(datei, imp.quelle);
      const r = z && loese(z, imp.name, tiefe + 1);
      if (r) return r;
    } else {
      const z = quelleVon(datei, e.quelle);
      const r = z && loese(z, e.lokal, tiefe + 1);
      if (r) return r;
    }
  }
  for (const stern of d.sterne) {
    const z = quelleVon(datei, stern);
    const r = z && loese(z, name, tiefe + 1);
    if (r) return r;
  }
  return null;
};

/**
 * Das Grenzsymbol hinter einer Deklaration. CR-GC-547: `X` und `XSchema` aus DERSELBEN Datei sind EIN
 * Vertrag mit zwei Gesichtern — die Zod-Laufzeitform und ihre TS-Sicht; ungefaltet zaehlt die Grenzmenge
 * beide und bestraft genau den Zod-first-Schritt, den R-32/RC-04 verlangen. CR-GC-1128: ein per
 * z.infer/z.input/z.output abgeleiteter Typ anderen Namens faltet auf sein Schema derselben Datei.
 */
const kanonisch = (datei, name, decl) =>
  decl?.art === 'funktion' || decl?.art === 'klasse' ? name // CR-GC-1175: Verhalten hat kein Zod-Gesicht — `strengesSchema()` bleibt `strengesSchema`
    : decl?.art === 'abgeleitet' && info(datei)?.decls.has(decl.von) ? falteSchema(decl.von) : falteSchema(name);

// ---------------------------------------------------------------------------
// Importe: wer holt welches Symbol aus welcher Datei?
// ---------------------------------------------------------------------------
/** Grenzsymbol -> { arten: Set<Art>, holer: Set<MOD> } */
const grenze = new Map();
/** Feste Werte, die eine Grenze kreuzen: zaehlen nicht zur Pflichtmenge. */
const feste = new Set();
/** Funktionen und Klassen, die eine Grenze kreuzen: RC-13 prueft sie, hier zaehlen sie nicht. */
const verhalten = new Set();
/** Importe, deren Deklaration im Repo nicht liegt (Re-Export aus einem Paket): keiner Art zugeordnet. */
const nichtZugeordnet = new Set();
let innen = 0;
const blind = new Set(); // Importziele ohne MOD — die Aussage reicht nicht bis dorthin

for (const f of dateien) {
  const von = modOf(f);
  const text = readFileSync(join(REPO, f), 'utf8');
  for (const m of text.matchAll(IMPORT)) {
    const ziel = quelleVon(f, m[3]);
    if (!ziel) continue;
    const nach = modOf(ziel);
    if (!von || !nach) { blind.add(!nach ? ziel : f); continue; }
    for (let s of m[2].split(',')) {
      s = s.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0].trim();
      if (!s) continue;
      // Die deklarierende Datei entscheidet: hinter einem Re-Export (index.ts) liegt das Symbol woanders.
      const hier = loese(ziel, s);
      if (hier && !modOf(hier.datei)) { blind.add(hier.datei); continue; }
      const dort = hier ? modOf(hier.datei) : nach;
      if (von === dort) { innen++; continue; }
      if (!hier) { nichtZugeordnet.add(`${ziel}#${s}`); continue; }
      const key = `${hier.datei}#${kanonisch(hier.datei, hier.name, hier.decl)}`;
      const gruppe = gruppeVon(hier.decl.art);
      if (gruppe === 'WERT') { feste.add(key); continue; }
      if (gruppe === 'FUNC') { verhalten.add(key); continue; }
      if (!grenze.has(key)) grenze.set(key, { arten: new Set(), holer: new Set() });
      grenze.get(key).arten.add(hier.decl.art);
      grenze.get(key).holer.add(von);
    }
  }
}
// Steht derselbe Schluessel als Wert und als Vertrag da, ist er ein Vertrag.
for (const k of [...feste]) if (grenze.has(k)) feste.delete(k);
// Eine Funktion neben einem Typ gleichen Namens ist ein Symbol: die Funktion gewinnt.
for (const k of verhalten) { grenze.delete(k); feste.delete(k); }
const artVonKey = (k) => ANZEIGE[RANG.find((a) => grenze.get(k).arten.has(a))];

// ---------------------------------------------------------------------------
// Gegen das Modell halten
// ---------------------------------------------------------------------------
/** Schluessel `datei#Symbol` je gebundenem SCHEMA; gleiche Faltung wie auf der Codeseite. */
const schemaGebunden = new Map();
for (const e of graph.elements) {
  if (e.type !== 'SCHEMA' || !e.realRef?.file || !e.realRef?.symbol) continue;
  const { file, symbol } = e.realRef;
  schemaGebunden.set(`${file}#${kanonisch(file, symbol, info(file)?.decls.get(symbol))}`, e.id);
}
const pflicht = [...grenze.keys()].sort();

// Punkt 4: ein Interface, das ein gebundener Vertrag per `extends` erweitert, ist gedeckt.
// Der Erweiterer steht in irgendeiner Quelldatei; sein `extends`-Name wird dort aufgeloest.
const erweiterer = new Map(); // Grenzsymbol -> [{ datei, name }]
for (const f of dateien) {
  for (const [name, decl] of info(f)?.decls ?? []) {
    for (const e of decl.erweitert ?? []) {
      const lokal = info(f).decls.has(e) ? { datei: f, name: e } : null;
      const imp = importeVon(f).get(e);
      const z = imp && quelleVon(f, imp.quelle);
      const hier = lokal ? { datei: f, name: e, decl: info(f).decls.get(e) } : z ? loese(z, imp.name) : null;
      if (!hier) continue;
      const key = `${hier.datei}#${kanonisch(hier.datei, hier.name, hier.decl)}`;
      if (!erweiterer.has(key)) erweiterer.set(key, []);
      erweiterer.get(key).push({ datei: f, name });
    }
  }
}
const sichten = [];
for (const k of pflicht) {
  if (schemaGebunden.has(k)) continue;
  for (const x of erweiterer.get(k) ?? []) {
    const vertrag = schemaGebunden.get(`${x.datei}#${kanonisch(x.datei, x.name, info(x.datei)?.decls.get(x.name))}`);
    if (vertrag) { sichten.push({ key: k, vertrag }); break; }
  }
}
const sichtGedeckt = new Set(sichten.map((s) => s.key));

const da = pflicht.filter((k) => schemaGebunden.has(k) || sichtGedeckt.has(k));
const schema = {
  pflicht: pflicht.length, da: da.length,
  fehlt: pflicht.filter((k) => !da.includes(k)),
  extra: [...schemaGebunden.keys()].filter((k) => !grenze.has(k)),
};
  // REICHWEITE der Aussage, nicht nur ihr Ergebnis (CR-GC-548). Ohne `MOD.path` loesen kaum
  // Dateien zu einem MOD auf, fast nichts gilt als grenzueberschreitend — und die Deckung
  // meldet ein schmeichelhaftes 100 % auf einem winzigen Nenner. graph-view-edit: 2 von 2.
  // Dieselbe Lehre wie `importCoverage` (CR-SM-268): eine Zahl ohne ihre Reichweite luegt.
  const mitMod = dateien.filter((f) => modOf(f) !== undefined).length;
  const arten = new Map([...grenze.keys()].map((k) => [k, artVonKey(k)]));
  return { modell, graph, direkt, pfade, dateien, innen, grenze, blind, schema, fmt,
    feste: [...feste].sort(), nichtZugeordnet: [...nichtZugeordnet].sort(), sichten, arten,
    aufloesung: dateien.length === 0 ? 0 : mitMod / dateien.length,
    mitMod,
    leer: ohneModell || dateien.length === 0 };
}

const fmt = (n, d) => (d === 0 ? '—' : `${((100 * n) / d).toFixed(1)} %`);

/** Der Bericht — nur beim direkten Aufruf. */
function bericht({ modell, graph, direkt, pfade, dateien, innen, grenze, blind, schema, aufloesung, mitMod, feste, nichtZugeordnet, sichten, arten }) {
console.log(`# Grenzmenge — ${modell ?? 'kein Modell'} (graphVersion ${graph.graphVersion})\n`);
console.log(`Datei→MOD: ${direkt.size} Dateien direkt gebunden, ${pfade.length} MOD mit \`path\`.`);
console.log(`${dateien.length} Quelldateien unter \`src/\`, ${innen} modul-INTERNE Import-Bindungen ` +
  `(die gehen niemanden an) und ${grenze.size + feste.length} grenzüberschreitende Symbole ` +
  `(${grenze.size} Pflichtmenge, ${feste.length} feste Werte).\n`);
console.log(`**Reichweite: ${mitMod} von ${dateien.length} Dateien (${(100 * aufloesung).toFixed(1)} %) lösen zu einem MOD auf.**` +
  (aufloesung < 0.8 ? ' ⚠ Darunter ist die Deckung unten eine Aussage über einen kleinen Nenner, kein Gütesiegel.' : '') + '\n');

console.log('| | Pflichtmenge | im Modell | Deckung | fehlt | modelliert, kreuzt nicht |');
console.log('|---|---:|---:|---:|---:|---:|');
console.log(`| SCHEMA | ${schema.pflicht} | ${schema.da} | **${fmt(schema.da, schema.pflicht)}** | ${schema.fehlt.length} | ${schema.extra.length} |`);
console.log('\nFunktionen und Klassen an der Grenze prüft die Regel RC-13 (`rules_get_violations`).');
console.log(`\nFeste Werte, die eine Grenze kreuzen (nicht in der Pflichtmenge): **${feste.length}**`);
for (const k of feste) console.log(`- \`${k}\``);

if (sichten.length > 0) {
  console.log(`\nGedeckte Sichten (Interface erweitert einen gebundenen Vertrag): **${sichten.length}**`);
  for (const s of sichten) console.log(`- \`${s.key}\` — gedeckt durch \`${s.vertrag}\``);
}
if (nichtZugeordnet.length > 0) {
  console.log(`\nNicht zugeordnet (Deklaration liegt nicht im Repo, z. B. Re-Export aus einem Paket): **${nichtZugeordnet.length}**`);
  for (const k of nichtZugeordnet) console.log(`- \`${k}\``);
}

if (schema.fehlt.length > 0) {
  console.log(`\n## SCHEMA — was die Grenze kreuzt und NICHT im Modell steht (${schema.fehlt.length})\n`);
  const nachArt = new Map();
  for (const k of schema.fehlt) {
    const a = arten.get(k);
    if (!nachArt.has(a)) nachArt.set(a, []);
    nachArt.get(a).push(k);
  }
  for (const [art, keys] of [...nachArt].sort((a, b) => b[1].length - a[1].length)) {
    console.log(`### ${art} (${keys.length})\n`);
    for (const k of keys.sort((a, b) => grenze.get(b).holer.size - grenze.get(a).holer.size || a.localeCompare(b)))
      console.log(`- \`${k}\` — geholt von ${grenze.get(k).holer.size} MOD: ${[...grenze.get(k).holer].sort().join(', ')}`);
    console.log('');
  }
}

if (blind.size > 0) {
  console.log(`\n## Blinder Fleck (${blind.size})\n`);
  console.log('Dateien ohne MOD an einem Ende des Imports — bis dorthin reicht die Aussage nicht:\n');
  for (const b of [...blind].sort()) console.log(`- \`${b}\``);
}
}

if (import.meta.url === `file://${process.argv[1]}`) {
  bericht(messeGrenzmenge(process.argv[2] ?? process.cwd()));
}
