/**
 * typbindung.ts — je Blatt-FUNC eine Zeile Typbindung gegen Anfrage- und Antwort-SCHEMA (CR-GC-1026).
 *
 * Die Zeile bindet die Funktion des Codes an die Signatur, die das Modell beschreibt:
 * `export const _FUNC_x: (p1: z.infer<typeof Anfrage>) => (Antwort) | Promise<Antwort> = fn;`
 * Der Typprüfer meldet jede Abweichung. Keine Regel prüft das sonst (CR-GC-1024).
 *
 * Regeln (gemessen in CR-GC-1026, Lauf 5):
 * 1. Nur `io`-FLOW mit `sync`.
 * 2. Je FLOW zwischen f und Partner p: Ruft im Code genau eine Seite die andere (`rufe`, aus `funcCalls` in
 *    contracts, Bedeutung von RC-13), gilt das. Sonst das Glied mit dem kleineren Abstand vom Auslöser
 *    (`tiefen`, je Kette `ChainRoles.depth`), wenn alle Ketten mit beiden Gliedern einig sind. Sonst offen.
 *    Ruft p, gehört der FLOW zur Signatur von f; ruft f, ist er ein Aufruf von f. FLOW von oder an
 *    einen ACTOR gehören zur Signatur. Offen → der `realRef` am FLOW entscheidet: Er nennt das angesprochene
 *    Symbol, also gehört der FLOW zur Signatur der Funktion, in deren Datei es steht (CR-GC-1253).
 *    Ohne das → die FUNC ist nicht prüfbar.
 *    Nicht prüfbar ist ein Fehler, kein Befund: `typbindungen` bricht mit Funktion und Grund ab (CR-GC-1255).
 *    Nennt der `realRef` am FLOW ein Symbol im Rumpf der Partner-Funktion, ist es deren Operation und kein Teil
 *    der Signatur von f, auch in derselben Datei (CR-GC-1254).
 * 2b: Die Antwort eines gerufenen Akteurs ist keine Signatur: Ein FLOW vom ACTOR an f, wenn f an denselben
 *    ACTOR einen `async`-FLOW stellt. Das ist das Paar aus Anfrage (`async`) und Antwort (`sync`) eines
 *    Fremdsystems; f ruft, die Antwort ist kein Parameter von f (CR-GC-1256).
 * 2a: Ein Steuerungskanal (`channelRank`) ohne eigenes Symbol am SCHEMA ist keine Signatur (CR-GC-1253).
 * 3. Parameter: je IN-FLOW der Signatur einer, gleiches SCHEMA = ein Parameter, Reihenfolge nach uid.
 *    3a: Je Operation eine Zeile (CR-GC-1253). Die Operation eines FLOW ist das Symbol seines `realRef` in der
 *    Datei der FUNC, ohne ihn das Symbol der FUNC. Tragen die IN-FLOW derselben Operation mehr als ein SCHEMA,
 *    nennen zwei Anfragen dasselbe Symbol: „mehrere Operationen“.
 *    3b: Eine Operation neben dem Symbol der FUNC wird so gebunden: exportiertes Symbol direkt; `return <symbol>;`
 *    → Rückgabe der Funktion; Methode einer Klasse → `InstanceType<typeof C>[…]`; sonst Glied der Rückgabe.
 * 4. Rückgabe: Vereinigung der SCHEMA der OUT-FLOW der Signatur, sonst `void`; verglichen mit `R | Promise<R>`.
 * 5. Typ eines SCHEMA: `z.infer<typeof <symbol>>` aus seinem `realRef`.
 * 7. Ein Symbol, das die Quelldatei als `export class` deklariert, wird über seinen Konstruktor gebunden:
 *    `new (p1: Anfrage) => Antwort` (ohne `Promise`, ein Konstruktor ist nicht asynchron) (CR-GC-1179).
 * 6. Ein Symbol, das seine Datei nicht exportiert, wird nicht gebunden.
 *    MCP-Werkzeug (`{…} satisfies MCPTool<…>`, als Rückgabe einer exportierten Fabrik oder als ihr Glied; eine
 *    Fabrik mit mehreren Gliedern bindet jedes) (CR-GC-1255): Gebunden wird nicht die Fabrik, sondern das
 *    Werkzeug. Anfrage ist der FLOW, dessen SCHEMA das Symbol von `inputSchema` trägt; Antwort die Vereinigung
 *    der SCHEMA aller FLOW zurück an dessen Absender, bei mehreren Gliedern nur die, deren `realRef` das Glied
 *    nennt. Ein SCHEMA ohne `realRef` (Steuerungskanal) zählt neben einem gebundenen nicht. Eingabe und
 *    Handler-Antwort müssen zum Vertrag passen, auch ohne Feld, das der Vertrag nicht nennt. Ein Werkzeug mit
 *    erklärtem Typ (`: MCPTool<…>`) ist nicht prüfbar: Der Typprüfer sieht seine Antwortfelder nicht.
 *
 * 8. Ein Symbol, das die Datei nicht selbst exportiert, aber als Methode einer exportierten Klasse oder eines
 *    exportierten Handle-Typs (`type`, `interface`) trägt, wird über den Träger gebunden:
 *    `InstanceType<typeof C>['m']` bzw. `T['m']`. Tragen mehrere Träger der Datei den Namen, ist er mehrdeutig
 *    und wird mit den Fundstellen genannt (CR-GC-1254).
 * 9. Prozesseinstieg: Hat das Symbol keinen Parameter und die erklärte Rückgabe `void`, gehören die FLOW zu
 *    ACTOR und externen FUNC nicht zur Signatur (Argumentliste und Ausgabe) (CR-GC-1254).
 *
 * Rein: Graph, Aufrufe, Abstände und Quelltexte rein (`TypbindungEingabeSchema`), Text der
 * Bindungsdatei und Befunde raus (`TypbindungErgebnisSchema`).
 * Jede Abweichung ist sofort ein Typfehler; eine Ausnahmeliste gibt es nicht (CR-GC-1245).
 *
 * @author andreas@siglochconsulting
 */
import ts from 'typescript';
import { z } from 'zod/v4';
import { OntologyGraph, readFlowSync, readRealRef } from '@sigloch/contracts/se';

/** Wer ruft zwischen f und p: die uid des Aufrufers, oder null, wenn nichts entscheidet. */
export type Aufrufer = (f: string, p: string) => string | null;

/** Aufrufvertrag von `typbindungen` (CR-GC-1027). */
export const TypbindungEingabeSchema = z.strictObject({
  graph: OntologyGraph,
  /** Gerichtete Aufrufe zwischen FUNC aus dem Code (`funcCalls`). */
  rufe: z.array(z.strictObject({ from: z.string(), to: z.string() })),
  /** Je Wirkkette der Abstand jedes Glieds vom Auslöser (`ChainRoles.depth`). */
  tiefen: z.array(z.record(z.string(), z.number().int().min(0))),
  /** Text jeder `realRef`-Datei im Repo, die eine Kandidaten-FUNC nennt (Regel 6). */
  quellen: z.record(z.string(), z.string()),
  /** Pfad der Bindungsdatei relativ zum Repo, z. B. `tests/typbindung/bindungen.ts`. */
  ziel: z.string(),
});
export type TypbindungEingabe = z.input<typeof TypbindungEingabeSchema>;

/** Regel 2: Code vor Kette. */
export function aufruferAus(rufe: TypbindungEingabe['rufe'], tiefen: TypbindungEingabe['tiefen']): Aufrufer {
  const ruft = new Set(rufe.map((c) => `${c.from}|${c.to}`));
  return (f, p) => {
    const hin = ruft.has(`${f}|${p}`);
    const her = ruft.has(`${p}|${f}`);
    if (hin !== her) return hin ? f : p;
    const urteile = new Set(tiefen.filter((t) => f in t && p in t).map((t) => (t[f] === t[p] ? null : t[f] < t[p] ? f : p)));
    return urteile.size === 1 ? [...urteile][0] : null;
  };
}

export const TypbindungErgebnisSchema = z.strictObject({
  text: z.string(),
  /** Die gebundenen Blatt-FUNC. Eine nicht prüfbare steht nie hier: Sie ist ein Fehler. */
  gebunden: z.array(z.string()),
});
export type TypbindungErgebnis = z.infer<typeof TypbindungErgebnisSchema>;

/** SCHEMA-typbindung-nicht-pruefbar-anfrage: je nicht prüfbarer Funktion ein Grund (CR-GC-1260). */
export const TypbindungNichtPruefbarAnfrageSchema = z.object({
  faelle: z.array(z.object({ func: z.string(), grund: z.string() })).min(1),
});

/** SCHEMA-typbindung-nicht-pruefbar: was die Abweisung einer Typbindung trägt. */
export const TypbindungNichtPruefbarSchema = z.object({
  name: z.literal('TypbindungNichtPruefbar'),
  ...TypbindungNichtPruefbarAnfrageSchema.shape,
  message: z.string(),
});

/** Nicht prüfbare Blatt-FUNC: Der Generator kann sie nicht gegen das Modell halten (CR-GC-1255). */
export class TypbindungNichtPruefbar extends Error {
  override readonly name = 'TypbindungNichtPruefbar' as const;
  readonly faelle: { func: string; grund: string }[];

  constructor(anfrage: z.infer<typeof TypbindungNichtPruefbarAnfrageSchema>) {
    const { faelle } = TypbindungNichtPruefbarAnfrageSchema.parse(anfrage);
    super(faelle.map((f) => `${f.func}: ${f.grund}`).join('\n'));
    this.faelle = faelle;
    TypbindungNichtPruefbarSchema.parse(this);
  }
}

interface Ref { file: string; symbol: string }

const ref = (attributes: unknown): Ref | null => {
  const r = readRealRef(attributes as Parameters<typeof readRealRef>[0]);
  return r.state === 'bound' && r.value.symbol ? { file: r.value.file, symbol: r.value.symbol } : null;
};

/** Importpfad eines `realRef` aus der Bindungsdatei heraus; Familienpakete über ihren Namen. */
function importPfad(file: string, ziel: string): string {
  const contracts = /^packages\/contracts\/src\/(.+)\/[^/]+\.ts$/.exec(file);
  if (contracts) return `@sigloch/contracts/${contracts[1]}`;
  const paket = /^packages\/([^/]+)\/src\/[^/]+\.ts$/.exec(file);
  if (paket) return `@sigloch/${paket[1]}`;
  const tiefe = ziel.split('/').length - 1;
  return `${'../'.repeat(tiefe)}${file.replace(/\.ts$/, '.js')}`;
}

const kennung = (uid: string): string => uid.replace(/\W/g, '_');
const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const exportiertIn = (text: string, symbol: string): boolean => {
  const sym = escape(symbol);
  return new RegExp(`export\\s+(async\\s+)?(function|const|let|class)\\s+${sym}\\b|export\\s*\\{[^}]*\\b${sym}\\b`).test(text);
};

/** Ein exportierter Träger der Datei, der `symbol` als Methode führt (Regel 8). */
interface Traeger { name: string; klasse: boolean; zeile: number }

function traegerVon(text: string, symbol: string): Traeger[] {
  const quelle = ts.createSourceFile('quelle.ts', text, ts.ScriptTarget.Latest, true);
  const treffer: Traeger[] = [];
  const nimm = (name: string, klasse: boolean, glied: ts.Node): void => {
    treffer.push({ name, klasse, zeile: quelle.getLineAndCharacterOfPosition(glied.getStart()).line + 1 });
  };
  const heisst = (glied: ts.ClassElement | ts.TypeElement): boolean => glied.name !== undefined && ts.isIdentifier(glied.name) && glied.name.text === symbol;
  const imTyp = (name: string, typ: ts.TypeNode): void => {
    if (ts.isIntersectionTypeNode(typ)) typ.types.forEach((t) => imTyp(name, t));
    else if (ts.isTypeLiteralNode(typ)) typ.members.filter((m) => ts.isMethodSignature(m) && heisst(m)).forEach((m) => nimm(name, false, m));
  };
  for (const s of quelle.statements) {
    if (!ts.canHaveModifiers(s) || !ts.getModifiers(s)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    if (ts.isClassDeclaration(s) && s.name) {
      for (const m of s.members) {
        const verdeckt = ts.getCombinedModifierFlags(m) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected);
        if (ts.isMethodDeclaration(m) && heisst(m) && !verdeckt) nimm(s.name.text, true, m);
      }
    } else if (ts.isInterfaceDeclaration(s)) {
      for (const m of s.members) if (ts.isMethodSignature(m) && heisst(m)) nimm(s.name.text, false, m);
    } else if (ts.isTypeAliasDeclaration(s)) imTyp(s.name.text, s.type);
  }
  return treffer;
}

/** Steht `innen` im Rumpf der Funktion `aussen` derselben Datei? Dann ist es eine Operation von `aussen`. */
function imRumpfVon(text: string, aussen: string, innen: string): boolean {
  const heisst = (n: ts.Node): string | undefined =>
    (ts.isFunctionDeclaration(n) || ts.isVariableDeclaration(n)) && n.name && ts.isIdentifier(n.name) ? n.name.text : undefined;
  const sucht = (n: ts.Node, drin: boolean): boolean =>
    (drin && heisst(n) === innen) || ts.forEachChild(n, (c) => sucht(c, drin || heisst(n) === aussen) || undefined) === true;
  return sucht(ts.createSourceFile('quelle.ts', text, ts.ScriptTarget.Latest, true), false);
}

/**
 * Prozesseinstieg (Regel 9): eine Funktion der Datei ohne Parameter, deren erklärte Rückgabe `void` ist. Was
 * sie mit einem Akteur tauscht, läuft über Argumentliste und Ausgabe, nicht durch ihre Signatur.
 */
function istProzessEinstieg(text: string, symbol: string): boolean {
  return ts.createSourceFile('quelle.ts', text, ts.ScriptTarget.Latest, true).statements.some(
    (s) => ts.isFunctionDeclaration(s) && s.name?.text === symbol && s.parameters.length === 0 && /^(void|Promise<void>)$/.test(s.type?.getText() ?? ''),
  );
}

/** Ein MCP-Werkzeug einer Quelldatei (Regel 6). `sichtbar`: der Typprüfer sieht die Felder der Antwort. */
interface Werkzeug { fabrik: string | null; glied: string | null; eingabe: string | null; sichtbar: boolean }

function werkzeugeVon(text: string): Werkzeug[] {
  const quelle = ts.createSourceFile('quelle.ts', text, ts.ScriptTarget.Latest, true);
  const werkzeuge: Werkzeug[] = [];
  const istWerkzeugTyp = (t: ts.TypeNode | undefined): boolean => t !== undefined && ts.isTypeReferenceNode(t) && t.typeName.getText() === 'MCPTool';
  const eingabeVon = (e: ts.Expression): string | null => {
    const feld = ts.isObjectLiteralExpression(e)
      ? e.properties.find((p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && p.name.getText() === 'inputSchema')
      : undefined;
    return feld && ts.isIdentifier(feld.initializer) ? feld.initializer.text : null;
  };
  const sucht = (n: ts.Node, fabrik: string | null): void => {
    if (ts.isVariableDeclaration(n) && n.initializer) {
      const geprueft = ts.isSatisfiesExpression(n.initializer) && istWerkzeugTyp(n.initializer.type) ? n.initializer.expression : null;
      if (geprueft || istWerkzeugTyp(n.type)) {
        werkzeuge.push({ fabrik, glied: n.name.getText(), eingabe: eingabeVon(geprueft ?? n.initializer), sichtbar: geprueft !== null });
        return;
      }
    }
    if (ts.isReturnStatement(n) && n.expression && ts.isSatisfiesExpression(n.expression) && istWerkzeugTyp(n.expression.type)) {
      werkzeuge.push({ fabrik, glied: null, eingabe: eingabeVon(n.expression.expression), sichtbar: true });
      return;
    }
    ts.forEachChild(n, (c) => sucht(c, fabrik));
  };
  for (const s of quelle.statements) {
    const exportiert = ts.canHaveModifiers(s) && ts.getModifiers(s)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) === true;
    if (ts.isFunctionDeclaration(s) && s.name && exportiert) {
      if (istWerkzeugTyp(s.type)) werkzeuge.push({ fabrik: s.name.text, glied: null, eingabe: null, sichtbar: false });
      else sucht(s, s.name.text);
    } else sucht(s, null);
  }
  return werkzeuge;
}

/** Die Typprüfungen der Werkzeug-Zeilen: ein Feld, das die andere Seite nicht kennt, macht die Zeile zum Typfehler. */
const WERKZEUG_TYPEN = [
  'type Schluessel<M> = M extends unknown ? keyof M : never;',
  'type Feld<M, K> = M extends unknown ? (K extends keyof M ? M[K] : never) : never;',
  'type Passend<A, M> = M extends unknown ? (A extends M ? M : never) : never;',
  'type Element<M> = M extends readonly (infer E)[] ? E : never;',
  '/** Die Namen der Felder von A, die M nicht kennt, in jeder Tiefe bis 6. */',
  'type Fremd<A, M, T extends 0[] = []> = unknown extends M ? never : T["length"] extends 6 ? never',
  '  : A extends readonly (infer E)[] ? Fremd<E, Element<M>, [...T, 0]>',
  '  : A extends (...a: never[]) => unknown ? never',
  '  : A extends object ? FremdIn<A, [Passend<A, M>] extends [never] ? Extract<M, object> : Passend<A, M>, T>',
  '  : never;',
  'type FremdIn<A, M, T extends 0[]> = string extends keyof A ? Fremd<A[keyof A], Feld<M, string>, [...T, 0]>',
  '  : { [K in keyof A]-?: [NonNullable<A[K]>] extends [never] ? never : K extends Schluessel<M> ? Fremd<NonNullable<A[K]>, NonNullable<Feld<M, K>>, [...T, 0]> : K }[keyof A];',
  'type OhneFremde<A, M> = [Fremd<A, M>] extends [never] ? true : { unbekannteFelder: Fremd<A, M> };',
  'type Gleich<W, M> = [W] extends [M] ? [M] extends [W] ? OhneFremde<W, M> & OhneFremde<M, W> : { demWerkzeugFehlt: M } : { demVertragFehlt: W };',
  '',
];

export function typbindungen(eingabe: TypbindungEingabe): TypbindungErgebnis {
  const { graph, rufe, tiefen, quellen, ziel } = TypbindungEingabeSchema.parse(eingabe);
  const aufrufer = aufruferAus(rufe, tiefen);
  const byId = new Map(graph.elements.map((e) => [e.id, e]));
  const typeOf = (id: string): string | undefined => byId.get(id)?.type;
  const io = graph.traces.filter((t) => t.type === 'io');
  const istSync = (flow: string): boolean => {
    const s = readFlowSync(byId.get(flow)?.attributes as Parameters<typeof readFlowSync>[0]);
    return s.state === 'bound' && s.value === 'sync';
  };
  const istAsync = (flow: string): boolean => {
    const s = readFlowSync(byId.get(flow)?.attributes as Parameters<typeof readFlowSync>[0]);
    return s.state === 'bound' && s.value === 'async';
  };
  const schemaVon = (flow: string): string | null => {
    const s = graph.traces.filter((t) => t.source === flow && typeOf(t.target) === 'SCHEMA').map((t) => t.target);
    return s.length === 1 ? s[0] : null;
  };
  const block = new Set(graph.traces.filter((t) => t.type === 'compose' && typeOf(t.source) === 'FUNC' && typeOf(t.target) === 'FUNC').map((t) => t.source));
  // Ein Steuerungskanal (`channelRank`) fährt als Text auf einer anderen Antwort mit; ohne eigenes Symbol
  // an seinem SCHEMA ist er keine Signatur (CR-GC-573, CR-GC-1253).
  const faehrtMit = (flow: string): boolean => {
    const s = schemaVon(flow);
    return byId.get(flow)?.attributes?.['channelRank'] !== undefined && s !== null && !ref(byId.get(s)?.attributes);
  };
  const kandidaten = graph.elements
    .filter((e) => e.type === 'FUNC' && !block.has(e.id))
    .map((e) => ({ id: e.id, real: ref(e.attributes) }))
    .filter((k): k is { id: string; real: Ref } => k.real !== null && k.real.file.endsWith('.ts') && (k.real.file in quellen || k.real.file.startsWith('packages/')))
    .sort((a, b) => a.id.localeCompare(b.id));

  const imports = new Map<string, Set<string>>();
  const importiere = (pfad: string, symbol: string, alias: string): void => {
    if (!imports.has(pfad)) imports.set(pfad, new Set());
    imports.get(pfad)!.add(symbol === alias ? symbol : `${symbol} as ${alias}`);
  };
  const zeilen: string[] = [];
  const gebunden: string[] = [];
  const faelle: { func: string; grund: string }[] = [];
  const nichtPruefbar = (func: string, grund: string): void => { faelle.push({ func, grund }); };
  let mitWerkzeug = false;
  // Typ eines SCHEMA: `z.infer<typeof <symbol>>` aus seinem `realRef` (Regel 5).
  const vertrag = (s: string, art: 'infer' | 'output'): string => {
    const r = ref(byId.get(s)!.attributes)!;
    const alias = `${r.symbol}_${kennung(s)}`;
    importiere(importPfad(r.file, ziel), r.symbol, alias);
    return `z.${art}<typeof ${alias}>`;
  };
  const gegenueber = (flow: string, dir: 'IN' | 'OUT', f: string): string[] =>
    io.filter((t) => (dir === 'IN' ? t.target === flow : t.source === flow)).map((t) => (dir === 'IN' ? t.source : t.target)).filter((p) => p !== f);

  /** Regel 6: die Zeilen eines Werkzeugs; bei einem Grund nichts. */
  const bindeWerkzeug = (f: string, real: Ref, w: Werkzeug, mehrere: boolean): string | null => {
    const werkzeugName = w.glied ?? real.symbol;
    if (!w.sichtbar) return `${werkzeugName}: Werkzeug mit erklärtem Typ (\`: MCPTool<…>\`), die Antwort ist nicht sichtbar; \`satisfies MCPTool<…>\` schreiben`;
    if (w.fabrik === null) return `${werkzeugName}: keine exportierte Fabrik`;
    if (w.eingabe === null) return `${werkzeugName}: \`inputSchema\` nennt keinen Vertrag beim Namen`;
    const flows = io
      .filter((t) => t.source === f || t.target === f)
      .map((t) => ({ flow: t.source === f ? t.target : t.source, dir: t.source === f ? ('OUT' as const) : ('IN' as const) }))
      .filter((x) => typeOf(x.flow) === 'FLOW' && istSync(x.flow));
    const ohnePartner = flows.filter((x) => gegenueber(x.flow, x.dir, f).length === 0).map((x) => x.flow);
    if (ohnePartner.length) return `ohne Partner: ${ohnePartner.sort().join(', ')}`;
    const symbolVon = (flow: string): string | undefined => {
      const s = schemaVon(flow);
      return s === null ? undefined : ref(byId.get(s)?.attributes)?.symbol;
    };
    const anfragen = flows.filter((x) => x.dir === 'IN' && symbolVon(x.flow) === w.eingabe);
    if (!anfragen.length) return `${werkzeugName}: kein Anfrage-FLOW trägt ${w.eingabe}`;
    const absender = new Set(anfragen.flatMap((x) => gegenueber(x.flow, 'IN', f)));
    if (!mehrere) {
      const andere = flows.filter((x) => x.dir === 'IN' && symbolVon(x.flow) !== undefined && symbolVon(x.flow) !== w.eingabe && gegenueber(x.flow, 'IN', f).some((p) => absender.has(p)));
      if (andere.length) return `mehrere Operationen: ${[...new Set([...anfragen, ...andere].map((x) => schemaVon(x.flow)!))].sort().join(', ')}`;
    }
    const zurueck = flows.filter((x) => x.dir === 'OUT' && gegenueber(x.flow, 'OUT', f).some((p) => absender.has(p)) && (!mehrere || ref(byId.get(x.flow)?.attributes)?.symbol === w.glied));
    const antworten = zurueck.filter((x) => symbolVon(x.flow) !== undefined).sort((a, b) => a.flow.localeCompare(b.flow));
    if (!antworten.length) return zurueck.length ? `SCHEMA ohne realRef: ${zurueck.map((x) => x.flow).sort().join(', ')}` : `${werkzeugName}: kein Antwort-FLOW`;

    const name = mehrere ? `${kennung(f)}__${w.glied}` : kennung(f);
    const fabrik = `fn_${name}`;
    importiere(importPfad(real.file, ziel), w.fabrik, fabrik);
    const anfrage = vertrag(schemaVon(anfragen[0].flow)!, 'output');
    const antwort = [...new Set(antworten.map((x) => vertrag(schemaVon(x.flow)!, 'infer')))].join(' | ');
    const tat = `Awaited<ReturnType<(typeof werkzeug_${name})['handler']>>`;
    mitWerkzeug = true;
    zeilen.push(
      `// ${f} — ${real.file}#${werkzeugName}`,
      `declare const werkzeug_${name}: ReturnType<typeof ${fabrik}>${w.glied === null ? '' : `['${w.glied}']`};`,
      `export const _${name}__anfrage: Gleich<z.output<(typeof werkzeug_${name})['inputSchema']>, ${anfrage}> = true;`,
      `export const _${name}__antwort: (p1: ${tat}) => (${antwort}) = (p1) => p1;`,
      `export const _${name}__felder: OhneFremde<${tat}, ${antwort}> = true;`,
    );
    return null;
  };

  for (const { id: f, real } of kandidaten) {
    // Regel 6
    const text = quellen[real.file];
    const alle = text === undefined ? [] : werkzeugeVon(text);
    const eigenes = alle.filter((w) => w.glied === real.symbol);
    const werkzeuge = eigenes.length ? eigenes : alle.filter((w) => w.fabrik === real.symbol);
    if (werkzeuge.length) {
      const mehrere = werkzeuge.length > 1;
      const gruende = werkzeuge.map((w) => bindeWerkzeug(f, real, w, mehrere)).filter((g): g is string => g !== null);
      if (gruende.length) nichtPruefbar(f, [...new Set(gruende)].join('; '));
      else gebunden.push(f);
      continue;
    }
    const istKlasse = text !== undefined && new RegExp(`export\\s+(abstract\\s+)?class\\s+${escape(real.symbol)}\\b`).test(text);
    // Regel 8: der Träger, über den eine Methode gebunden wird.
    let traeger: Traeger | null = null;
    if (text !== undefined) {
      const exportiert = exportiertIn(text, real.symbol);
      if (!exportiert) {
        const treffer = traegerVon(text, real.symbol);
        if (treffer.length !== 1) {
          const orte = treffer.map((t) => `${t.name}.${real.symbol} (${real.file}:${t.zeile})`).join(', ');
          nichtPruefbar(f, treffer.length ? `mehrdeutig: ${orte}` : 'nicht exportiert');
          continue;
        }
        traeger = treffer[0];
      }
    }
    // Regel 1 und 2
    // Das Symbol, das ein FLOW in einer Datei anspricht (`realRef` am FLOW).
    const angesprochen = (flow: string): Ref | null => ref(byId.get(flow)?.attributes);
    const flows = io
      .filter((t) => t.source === f || t.target === f)
      .map((t) => ({ flow: t.source === f ? t.target : t.source, dir: t.source === f ? ('OUT' as const) : ('IN' as const) }))
      .filter((x) => typeOf(x.flow) === 'FLOW' && istSync(x.flow) && !faehrtMit(x.flow));
    const einstieg = text !== undefined && istProzessEinstieg(text, real.symbol);
    // Regel 2b: die Akteure, die f selbst ruft (Anfrage `async`).
    const gerufeneAkteure = new Set(
      io.filter((t) => t.source === f && typeOf(t.target) === 'FLOW' && istAsync(t.target))
        .flatMap((t) => io.filter((u) => u.source === t.target && typeOf(u.target) === 'ACTOR').map((u) => u.target)),
    );
    const ausserhalb = (p: string): boolean => typeOf(p) === 'ACTOR' || byId.get(p)?.attributes?.['external'] === true;
    const sig: typeof flows = [];
    const offen: string[] = [];
    for (const x of flows) {
      const partner = io.filter((t) => (x.dir === 'IN' ? t.target === x.flow : t.source === x.flow)).map((t) => (x.dir === 'IN' ? t.source : t.target)).filter((p) => p !== f);
      const funcs = partner.filter((p) => typeOf(p) === 'FUNC');
      if (einstieg && partner.length > 0 && partner.every(ausserhalb)) continue; // Regel 9
      if (funcs.length === 0) {
        if (x.dir === 'IN' && partner.length > 0 && partner.every((p) => gerufeneAkteure.has(p))) continue; // Regel 2b
        if (partner.some((p) => typeOf(p) === 'ACTOR')) sig.push(x);
        else offen.push(`${x.flow} ohne Partner`);
        continue;
      }
      // Eine Operation im Rumpf des Partners gehört dem Partner, gleich wer nach Kette oder Code ruft.
      const innen = angesprochen(x.flow);
      if (text !== undefined && innen !== null && innen.file === real.file && innen.symbol !== real.symbol && funcs.some((p) => {
        const r = ref(byId.get(p)?.attributes);
        return r !== null && r.file === innen.file && imRumpfVon(text, r.symbol, innen.symbol);
      })) continue;
      const rufer = new Set(funcs.map((p) => aufrufer(f, p)));
      if (rufer.size === 1 && rufer.has(f)) continue; // Aufruf von f
      if (![...rufer].some((r) => r === f || r === null)) { sig.push(x); continue; }
      const ziel_ = angesprochen(x.flow);
      const beimPartner = ziel_ !== null && funcs.some((p) => {
        const r = ref(byId.get(p)?.attributes);
        return r !== null && r.file === ziel_.file && (ziel_.file !== real.file || ziel_.symbol === r.symbol);
      });
      if (ziel_?.file === real.file && !beimPartner) sig.push(x);
      else if (!beimPartner) offen.push(x.flow); // beim Partner: Aufruf von f
    }
    if (offen.length) { nichtPruefbar(f, `Richtung offen: ${offen.sort().join(', ')}`); continue; }
    // Regel 3a
    const operationVon = (flow: string): string => {
      const r = angesprochen(flow);
      return r && r.file === real.file ? r.symbol : real.symbol;
    };
    const ohneSchema = sig.filter((x) => schemaVon(x.flow) === null || !ref(byId.get(schemaVon(x.flow)!)?.attributes)).map((x) => x.flow);
    const operationen = [...new Set(sig.map((x) => operationVon(x.flow)))].sort((a, b) => Number(b === real.symbol) - Number(a === real.symbol) || a.localeCompare(b));
    if (!operationen.length) operationen.push(real.symbol);
    const anfragen = (op: string) => sig.filter((x) => x.dir === 'IN' && operationVon(x.flow) === op);
    const doppelt = operationen
      .map((op) => [...new Set(anfragen(op).map((x) => schemaVon(x.flow) ?? x.flow))].sort())
      .find((schemas) => schemas.length > 1);
    if (doppelt) { nichtPruefbar(f, `mehrere Operationen: ${doppelt.join(', ')}`); continue; }
    if (ohneSchema.length) { nichtPruefbar(f, `SCHEMA ohne realRef: ${ohneSchema.sort().join(', ')}`); continue; }
    // Regel 3, 4, 5
    const typ = (flow: string): string => vertrag(schemaVon(flow)!, 'infer');
    const fn = `fn_${kennung(f)}`;
    // Regel 8: Eine Methode hat kein eigenes Importsymbol; ihr Typ steht am Träger.
    const deklariere = (alias: string, t: Traeger, glied: string): void => {
      const name = `traeger_${kennung(f)}`;
      importiere(importPfad(real.file, ziel), t.name, name);
      zeilen.push(`declare const ${alias}: ${t.klasse ? `InstanceType<typeof ${name}>` : name}['${glied}'];`);
    };
    gebunden.push(f);
    for (const op of operationen) {
      const eigen = op === real.symbol;
      const name = eigen ? kennung(f) : `${kennung(f)}__${op}`;
      const anfrage = anfragen(op)[0];
      const params = anfrage ? [typ(anfrage.flow)] : [];
      const rueck = [...new Set(sig.filter((x) => x.dir === 'OUT' && operationVon(x.flow) === op).sort((a, b) => a.flow.localeCompare(b.flow)).map((x) => typ(x.flow)))];
      const R = rueck.length ? rueck.join(' | ') : 'void';
      const paramListe = params.map((p, i) => `p${i + 1}: ${p}`).join(', ');
      zeilen.push(`// ${f} — ${real.file}#${op}`);
      // Regel 3b
      let wert = fn;
      if (traeger) {
        if (eigen) deklariere(fn, traeger, op);
        else if (text !== undefined && exportiertIn(text, op)) {
          wert = `fn_${name}`;
          importiere(importPfad(real.file, ziel), op, wert);
        } else {
          wert = `op_${name}`;
          deklariere(wert, traeger, op);
        }
      } else if (eigen) importiere(importPfad(real.file, ziel), real.symbol, fn);
      else if (text !== undefined && exportiertIn(text, op)) {
        wert = `fn_${name}`;
        importiere(importPfad(real.file, ziel), op, wert);
      } else {
        importiere(importPfad(real.file, ziel), real.symbol, fn);
        wert = `op_${name}`;
        const rueckgabe = `NonNullable<Awaited<ReturnType<typeof ${fn}>>>`;
        const art =
          text !== undefined && new RegExp(`return\\s+${escape(op)}\\s*;`).test(text)
            ? rueckgabe
            : istKlasse
              ? `InstanceType<typeof ${fn}>['${op}']`
              : `${rueckgabe}['${op}']`;
        zeilen.push(`declare const ${wert}: ${art};`);
      }
      zeilen.push(
        eigen && istKlasse
          ? `export const _${name}: new (${paramListe}) => (${R}) = ${wert};`
          : `export const _${name}: (${paramListe}) => (${R}) | Promise<${R}> = ${wert};`,
      );
    }
  }

  if (faelle.length) throw new TypbindungNichtPruefbar({ faelle });
  const kopf = [
    '// erzeugt aus dem Modell (graphcode typbindung) — je Blatt-FUNC die Signatur gegen Anfrage- und Antwort-SCHEMA.',
    '// Nicht von Hand ändern, neu erzeugen. Der Typprüfer (npm run type-check) meldet jede Abweichung (CR-GC-1026).',
    "import { z } from 'zod/v4';",
    ...[...imports].sort(([a], [b]) => a.localeCompare(b)).map(([pfad, syms]) => `import { ${[...syms].sort().join(', ')} } from '${pfad}';`),
    '',
    ...(mitWerkzeug ? WERKZEUG_TYPEN : []),
  ];
  return TypbindungErgebnisSchema.parse({ text: [...kopf, ...zeilen, ''].join('\n'), gebunden });
}
