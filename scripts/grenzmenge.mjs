#!/usr/bin/env node
// CR-GC-545 — Grenzmenge: welche Symbole kreuzen eine MOD-Grenze?
//
// Die Definition, die den Auswahl-Streit beendet: eine FUNC MUSS ins Modell, wenn ihr Symbol
// aus seinem Modul heraustelefoniert. Eine Blackbox ist ihre Grenze (Leitlinie Satz 1); was sie
// kreuzt, ist ihre Schnittstelle, und was drinnen bleibt, geht niemanden an.
//
// UNTERGRENZE, keine Gleichheit: mehr darf modelliert sein, wenn es Warum oder Wie traegt
// (Leitlinie Satz 2). Sparsamkeit hat einen eigenen Besitzer — Satz 3 und die Kennzahlen.
//
// Voraussetzung ist CR-GC-544: ohne `MOD.path` kannte die Datei->MOD-Aufloesung 59 % der
// Dateien, und „kreuzt eine Grenze" waere eine Aussage ueber die andere Haelfte gewesen.
//
// CR-GC-1128 — die Art eines Symbols bestimmt seine DEKLARATION in der Quelldatei (Funktion, Klasse,
// Zod-Schema, Typ, fester Wert), nicht sein Name (`grenzmenge-deklaration.mjs`). Feste Werte zaehlen
// nicht zur Pflichtmenge, Klassen sind FUNC, ein per z.infer/z.input/z.output abgeleiteter Typ ist das
// Symbol seines Schemas, und ein Interface, das ein gebundener Vertrag per `extends` erweitert, gilt
// als gedeckt. CR-GC-1130: eine Funktion oder Klasse, in deren Rumpf eine FUNC als Methode oder
// Objekt-Schluessel gebunden ist, gilt ebenfalls als gedeckt (`huellen`).
//
// CR-GC-1137: Symbole ohne eigene Leistung stehen in `scripts/grenzmenge-nicht-pflichtig.json` (Abfrage ohne Fluss,
// Teil einer modellierten FUNC, Fehlerklasse). Sie zaehlen nicht zur Pflichtmenge FUNC, getrennt gefuehrt wie die festen Werte.
//
// Aufruf aus dem graphcode-Repo: node scripts/grenzmenge.mjs
// Read-only: liest den committeten Snapshot und die Quellen, schreibt nichts.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';
import { z } from 'zod/v4';
import { liesDeklarationen, falteSchema } from './grenzmenge-deklaration.mjs';

const IMPORT = /import\s+(type\s+)?\{([^}]*)\}\s+from\s+'([^']+)'/g;
/** Art im Sinn der Pflichtmenge: FUNC, SCHEMA oder WERT (kein Vertrag, keine Pflicht). */
const gruppeVon = (art) => (art === 'funktion' || art === 'klasse' ? 'FUNC' : art === 'wert' ? 'WERT' : 'SCHEMA');
const ANZEIGE = { funktion: 'Funktion', klasse: 'Klasse', zod: 'Zod-Schema', typ: 'TS-Typ', abgeleitet: 'abgeleiteter Typ', wert: 'fester Wert' };

/**
 * CR-GC-1137 — die Liste der nicht pflichtigen Symbole (Konfiguration des Messskripts, keine Regel am Gate):
 * Abfragen ohne Fluss, Teile einer modellierten FUNC und Fehlerklassen. Sie zaehlen nicht zur Pflichtmenge FUNC.
 */
const SymbolKey = z.string().regex(/^[^#]+#[^#]+$/, 'erwartet datei#Symbol');
const Grund = z.string().min(1);
export const NichtPflichtigSchema = z.array(z.discriminatedUnion('klasse', [
  z.strictObject({ symbol: SymbolKey, klasse: z.literal('abfrage'), grund: Grund }),
  z.strictObject({ symbol: SymbolKey, klasse: z.literal('fehlerklasse'), grund: Grund }),
  z.strictObject({ symbol: SymbolKey, klasse: z.literal('teil'), func: z.string().min(1), grund: Grund }),
]));
const KLASSEN = ['abfrage', 'teil', 'fehlerklasse'];

/** Liest und prueft die Liste; fehlende Datei oder falsche Form bricht mit Pfad und Feld ab. */
function liesNichtPflichtig(pfad) {
  if (!existsSync(pfad)) throw new Error(`${pfad}: Liste der nicht pflichtigen Symbole fehlt`);
  let roh;
  try { roh = JSON.parse(readFileSync(pfad, 'utf8')); } catch (e) { throw new Error(`${pfad}: kein JSON (${e.message})`); }
  const r = NichtPflichtigSchema.safeParse(roh);
  if (!r.success) {
    const i = r.error.issues[0];
    throw new Error(`${pfad}: Feld ${i.path.join('.') || '(Wurzel)'}: ${i.message}`);
  }
  const doppelt = r.data.map((e) => e.symbol).find((k, n, a) => a.indexOf(k) !== n);
  if (doppelt) throw new Error(`${pfad}: Feld symbol: ${doppelt} steht zweimal`);
  return r.data;
}
const RANG = ['funktion', 'klasse', 'zod', 'abgeleitet', 'typ', 'wert'];

/**
 * Die Messung als Funktion — CR-GC-546 braucht dieselben Zahlen fuer den Kennzahlen-Verlauf,
 * und eine zweite Rechnung waere ein zweites Ergebnis. Ein Rechenweg, zwei Aufrufer.
 * `nichtPflichtigPfad`: die Liste nach CR-GC-1137; ohne Pfad gibt es keine Liste (fremde Repos).
 * @param {string} [REPO]
 * @param {string} [nichtPflichtigPfad]
 */
export function messeGrenzmenge(REPO = process.cwd(), nichtPflichtigPfad) {
const MEMBER = REPO.replace(/\/+$/, '').split('/').pop();
// Greenfield: noch kein Snapshot, noch kein src/. Das ist ein ZUSTAND, kein Fehler — die
// Null-Zeile eines neuen Projekts muss gezogen werden koennen, sonst hat „start -> ende"
// keinen Start (CR-GC-548). `leer` sagt es der Zeile, statt eine Null zu erfinden.
const snapshotPfad = join(REPO, `docs/graph/${MEMBER}.graph.json`);
const graph = existsSync(snapshotPfad)
  ? JSON.parse(readFileSync(snapshotPfad, 'utf8'))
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
      if (gruppeVon(hier.decl.art) === 'WERT') { feste.add(key); continue; }
      if (!grenze.has(key)) grenze.set(key, { arten: new Set(), holer: new Set() });
      grenze.get(key).arten.add(hier.decl.art);
      grenze.get(key).holer.add(von);
    }
  }
}
// Steht derselbe Schluessel als Wert und als Vertrag da, ist er ein Vertrag.
for (const k of [...feste]) if (grenze.has(k)) feste.delete(k);
// Eine Funktion neben einem Typ gleichen Namens ist ein Symbol: die FUNC gewinnt.
const gruppeVonKey = (k) => (grenze.get(k).arten.has('funktion') || grenze.get(k).arten.has('klasse') ? 'FUNC' : 'SCHEMA');
const artVonKey = (k) => ANZEIGE[RANG.find((a) => grenze.get(k).arten.has(a))];

// ---------------------------------------------------------------------------
// Gegen das Modell halten
// ---------------------------------------------------------------------------
/** Schluessel `datei#Symbol` je gebundenem Knoten; gleiche Faltung wie auf der Codeseite. */
const gebunden = (typ) => {
  const m = new Map();
  for (const e of graph.elements) {
    if (e.type !== typ || !e.realRef?.file || !e.realRef?.symbol) continue;
    const { file, symbol } = e.realRef;
    m.set(`${file}#${kanonisch(file, symbol, info(file)?.decls.get(symbol))}`, e.id);
  }
  return m;
};
const funcGebunden = gebunden('FUNC');
const schemaGebunden = gebunden('SCHEMA');

const pflicht = { FUNC: [], SCHEMA: [] };
for (const k of grenze.keys()) pflicht[gruppeVonKey(k)].push(k);

// CR-GC-1137: nicht pflichtige Symbole verlassen die Pflichtmenge FUNC und werden je Klasse getrennt gefuehrt.
// Ratsche: ein Eintrag ohne kreuzendes FUNC-Symbol oder ein `teil` ohne gebundene FUNC derselben Datei ist ein Verstoss.
const nichtPflichtig = Object.fromEntries(KLASSEN.map((k) => [k, []]));
const verstoesse = [];
if (nichtPflichtigPfad) {
  const pflichtFunc = new Set(pflicht.FUNC);
  for (const e of liesNichtPflichtig(nichtPflichtigPfad)) {
    if (!pflichtFunc.has(e.symbol)) { verstoesse.push({ symbol: e.symbol, grund: 'kreuzt keine Grenze als Funktion oder Klasse' }); continue; }
    if (e.klasse === 'teil') {
      const datei = e.symbol.slice(0, e.symbol.indexOf('#'));
      const f = graph.elements.find((x) => x.id === e.func && x.type === 'FUNC');
      if (!f) { verstoesse.push({ symbol: e.symbol, grund: `${e.func} steht nicht im Modell` }); continue; }
      if (f.realRef?.file !== datei) { verstoesse.push({ symbol: e.symbol, grund: `${e.func} ist nicht an ${datei} gebunden` }); continue; }
    }
    nichtPflichtig[e.klasse].push(e.symbol);
  }
  const raus = new Set(Object.values(nichtPflichtig).flat());
  pflicht.FUNC = pflicht.FUNC.filter((k) => !raus.has(k));
  for (const k of KLASSEN) nichtPflichtig[k].sort();
}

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
for (const k of pflicht.SCHEMA.sort()) {
  if (schemaGebunden.has(k)) continue;
  for (const x of erweiterer.get(k) ?? []) {
    const vertrag = schemaGebunden.get(`${x.datei}#${kanonisch(x.datei, x.name, info(x.datei)?.decls.get(x.name))}`);
    if (vertrag) { sichten.push({ key: k, vertrag }); break; }
  }
}
const sichtGedeckt = new Set(sichten.map((s) => s.key));

// CR-GC-1130: eine Funktion oder Klasse ist gedeckt, wenn eine FUNC auf dieselbe Datei an ein Symbol gebunden ist,
// das ihr Rumpf als Methode oder Objekt-Schluessel deklariert. Ein Symbol der obersten Ebene deckt nichts; nur FUNC deckt.
const huellen = [];
for (const k of pflicht.FUNC.sort()) {
  if (funcGebunden.has(k)) continue;
  const i = k.indexOf('#');
  const datei = k.slice(0, i);
  const glieder = info(datei)?.decls.get(k.slice(i + 1))?.glieder;
  if (!glieder?.size) continue;
  const func = graph.elements
    .filter((e) => e.type === 'FUNC' && e.realRef?.file === datei && glieder.has(e.realRef.symbol) && !info(datei).decls.has(e.realRef.symbol))
    .map((e) => e.id);
  if (func.length > 0) huellen.push({ key: k, func });
}
const huelleGedeckt = new Set(huellen.map((h) => h.key));

const zeile =(typ, menge, modell, gedeckt = new Set()) => {
  const da = menge.filter((k) => modell.has(k) || gedeckt.has(k));
  const fehlt = menge.filter((k) => !modell.has(k) && !gedeckt.has(k));
  return { typ, pflicht: menge.length, da: da.length, fehlt, extra: [...modell.keys()].filter((k) => !grenze.has(k)) };
};
const r = [zeile('FUNC', pflicht.FUNC, funcGebunden, huelleGedeckt), zeile('SCHEMA', pflicht.SCHEMA, schemaGebunden, sichtGedeckt)];
  // REICHWEITE der Aussage, nicht nur ihr Ergebnis (CR-GC-548). Ohne `MOD.path` loesen kaum
  // Dateien zu einem MOD auf, fast nichts gilt als grenzueberschreitend — und die Deckung
  // meldet ein schmeichelhaftes 100 % auf einem winzigen Nenner. graph-view-edit: 2 von 2.
  // Dieselbe Lehre wie `importCoverage` (CR-SM-268): eine Zahl ohne ihre Reichweite luegt.
  const mitMod = dateien.filter((f) => modOf(f) !== undefined).length;
  const arten = new Map([...grenze.keys()].map((k) => [k, artVonKey(k)]));
  return { MEMBER, graph, direkt, pfade, dateien, innen, grenze, blind, r, fmt,
    feste: [...feste].sort(), nichtPflichtig, verstoesse, nichtZugeordnet: [...nichtZugeordnet].sort(), sichten, huellen, arten,
    aufloesung: dateien.length === 0 ? 0 : mitMod / dateien.length,
    mitMod,
    leer: !existsSync(snapshotPfad) || dateien.length === 0 };
}

const fmt = (n, d) => (d === 0 ? '—' : `${((100 * n) / d).toFixed(1)} %`);

/** Der Bericht — nur beim direkten Aufruf. */
function bericht({ MEMBER, graph, direkt, pfade, dateien, innen, grenze, blind, r, aufloesung, mitMod, feste, nichtPflichtig, verstoesse, nichtZugeordnet, sichten, huellen, arten }) {
console.log(`# Grenzmenge — ${MEMBER} (graphVersion ${graph.graphVersion})\n`);
console.log(`Datei→MOD: ${direkt.size} Dateien direkt gebunden, ${pfade.length} MOD mit \`path\`.`);
console.log(`${dateien.length} Quelldateien unter \`src/\`, ${innen} modul-INTERNE Import-Bindungen ` +
  `(die gehen niemanden an) und ${grenze.size + feste.length} grenzüberschreitende Symbole ` +
  `(${grenze.size} Pflichtmenge, ${feste.length} feste Werte).\n`);
console.log(`**Reichweite: ${mitMod} von ${dateien.length} Dateien (${(100 * aufloesung).toFixed(1)} %) lösen zu einem MOD auf.**` +
  (aufloesung < 0.8 ? ' ⚠ Darunter ist die Deckung unten eine Aussage über einen kleinen Nenner, kein Gütesiegel.' : '') + '\n');

console.log('| | Pflichtmenge | im Modell | Deckung | fehlt | modelliert, kreuzt nicht |');
console.log('|---|---:|---:|---:|---:|---:|');
for (const x of r) {
  console.log(`| ${x.typ} | ${x.pflicht} | ${x.da} | **${fmt(x.da, x.pflicht)}** | ${x.fehlt.length} | ${x.extra.length} |`);
}
console.log(`\nFeste Werte, die eine Grenze kreuzen (nicht in der Pflichtmenge): **${feste.length}**`);
for (const k of feste) console.log(`- \`${k}\``);

const np = Object.values(nichtPflichtig).flat().length;
console.log(`\nNicht pflichtige Symbole (Liste \`scripts/grenzmenge-nicht-pflichtig.json\`, nicht in der Pflichtmenge FUNC): **${np}**`);
for (const [klasse, keys] of Object.entries(nichtPflichtig)) {
  console.log(`- ${klasse}: ${keys.length}`);
  for (const k of keys) console.log(`  - \`${k}\``);
}
if (verstoesse.length > 0) {
  console.log(`\n## ROT — Einträge der Liste, die nicht mehr stimmen (${verstoesse.length})\n`);
  for (const v of verstoesse) console.log(`- \`${v.symbol}\` — ${v.grund}`);
  process.exitCode = 1;
}

if (sichten.length > 0) {
  console.log(`\nGedeckte Sichten (Interface erweitert einen gebundenen Vertrag): **${sichten.length}**`);
  for (const s of sichten) console.log(`- \`${s.key}\` — gedeckt durch \`${s.vertrag}\``);
}
if (huellen.length > 0) {
  console.log(`\nGedeckte Hüllen (Funktion oder Klasse, in deren Rumpf eine FUNC gebunden ist): **${huellen.length}**`);
  for (const h of huellen) console.log(`- \`${h.key}\` — gedeckt durch ${h.func.map((f) => `\`${f}\``).join(', ')}`);
}
if (nichtZugeordnet.length > 0) {
  console.log(`\nNicht zugeordnet (Deklaration liegt nicht im Repo, z. B. Re-Export aus einem Paket): **${nichtZugeordnet.length}**`);
  for (const k of nichtZugeordnet) console.log(`- \`${k}\``);
}

for (const x of r) {
  if (x.fehlt.length === 0) continue;
  console.log(`\n## ${x.typ} — was die Grenze kreuzt und NICHT im Modell steht (${x.fehlt.length})\n`);
  const nachArt = new Map();
  for (const k of x.fehlt) {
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
  const wurzel = process.argv[2] ?? process.cwd();
  bericht(messeGrenzmenge(wurzel, join(wurzel, 'scripts/grenzmenge-nicht-pflichtig.json')));
}
