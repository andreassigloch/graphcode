/**
 * CR-GC-1026 — Typbindung je Blatt-FUNC gegen Anfrage- und Antwort-SCHEMA.
 *
 * Unit: die Regeln des Generators an einer Kette mit Aufrufer, gerufener FUNC und Helfer (Vorlage aus dem
 * Spike CR-GC-1024, Lauf 5). Die Richtung kommt als Funktion herein; welche Quelle sie verdrahtet, prüft der
 * Test des Verbs.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { toOntologyGraph } from '../src/kernel/conformance.js';
import { chainRoles } from '@sigloch/contracts/se';
import { aufruferAus, typbindungen, TypbindungNichtPruefbar } from '../src/projections/typbindung.js';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { erzeugeTypbindung, TYPBINDUNG_ZIEL } from '../src/surface/typbindung-verb.js';
import { leseSnapshot } from '../src/kernel/harness-import.js';

const el = (id: string, type: string, extra: Record<string, unknown> = {}) => ({ id, type, name: id, description: 'Vorlage CR-GC-1026', ...extra });
const io = (source: string, target: string) => ({ source, target, type: 'io' });
const rel = (source: string, target: string) => ({ source, target, type: 'relation' });

/** ACTOR → aufrufer → f → helfer; f bekommt `Ein`, antwortet `Aus`, fragt helfer und bekommt dessen Antwort. */
function vorlage(zusatz: { elements?: object[]; traces?: object[] } = {}) {
  return toOntologyGraph(
    leseSnapshot({
      elements: [
        el('ACTOR-nutzer', 'ACTOR'),
        el('FCHAIN-k', 'FCHAIN'),
        el('FUNC-aufrufer', 'FUNC', { realRef: { file: 'src/code.ts', symbol: 'aufrufer' } }),
        el('FUNC-f', 'FUNC', { realRef: { file: 'src/code.ts', symbol: 'f' } }),
        el('FUNC-helfer', 'FUNC', { realRef: { file: 'src/code.ts', symbol: 'helfer' } }),
        el('FLOW-start', 'FLOW', { sync: 'sync' }),
        el('FLOW-ein', 'FLOW', { sync: 'sync' }),
        el('FLOW-aus', 'FLOW', { sync: 'sync' }),
        el('FLOW-frage', 'FLOW', { sync: 'sync' }),
        el('FLOW-antwort', 'FLOW', { sync: 'sync' }),
        el('FLOW-datei', 'FLOW', { sync: 'async' }),
        el('SCHEMA-ein', 'SCHEMA', { realRef: { file: 'src/code.ts', symbol: 'Ein' } }),
        el('SCHEMA-aus', 'SCHEMA', { realRef: { file: 'src/code.ts', symbol: 'Aus' } }),
        ...(zusatz.elements ?? []),
      ],
      traces: [
        io('ACTOR-nutzer', 'FLOW-start'), io('FLOW-start', 'FUNC-aufrufer'),
        io('FUNC-aufrufer', 'FLOW-ein'), io('FLOW-ein', 'FUNC-f'),
        io('FUNC-f', 'FLOW-aus'), io('FLOW-aus', 'FUNC-aufrufer'),
        io('FUNC-f', 'FLOW-frage'), io('FLOW-frage', 'FUNC-helfer'),
        io('FUNC-helfer', 'FLOW-antwort'), io('FLOW-antwort', 'FUNC-f'),
        io('FLOW-datei', 'FUNC-f'),
        rel('FLOW-ein', 'SCHEMA-ein'), rel('FLOW-aus', 'SCHEMA-aus'),
        rel('FLOW-frage', 'SCHEMA-ein'), rel('FLOW-antwort', 'SCHEMA-aus'), rel('FLOW-start', 'SCHEMA-aus'),
        { source: 'FCHAIN-k', target: 'FUNC-aufrufer', type: 'compose' },
        { source: 'FCHAIN-k', target: 'FUNC-f', type: 'compose' },
        { source: 'FCHAIN-k', target: 'FUNC-helfer', type: 'compose' },
        ...(zusatz.traces ?? []),
      ],
    } as never).graph,
  );
}

/** Die echte Richtung der Vorlage im Code: aufrufer ruft f, f ruft helfer. */
const richtig = [{ from: 'FUNC-aufrufer', to: 'FUNC-f' }, { from: 'FUNC-f', to: 'FUNC-helfer' }];
const quellen = { 'src/code.ts': 'export const Ein = 1; export const Aus = 2;\nexport function aufrufer() {}\nexport function f() {}\nexport function helfer() {}\n' };
const basis = { rufe: richtig, tiefen: [], quellen, ziel: 'tests/typbindung/bindungen.ts' };
const zeileVon = (text: string, func: string) => text.split('\n').find((l) => l.startsWith(`export const _${func.replace(/\W/g, '_')}:`));

/** Die Gründe je FUNC, die den Lauf beenden (CR-GC-1255); leer, wenn alle gebunden sind. */
function gruende(args: Parameters<typeof typbindungen>[0]): Record<string, string> {
  try {
    typbindungen(args);
  } catch (e) {
    if (!(e instanceof TypbindungNichtPruefbar)) throw e;
    return Object.fromEntries(e.faelle.map((x) => [x.func, x.grund]));
  }
  return {};
}
const grundVon = (args: Parameters<typeof typbindungen>[0], func = 'FUNC-f') => gruende(args)[func];

/** Die Fehler des Typprüfers für Bindungsdatei + Quelle, in einem Wegwerf-Verzeichnis im Repo (für die Auflösung von zod). */
function typfehler(quelle: string, bindungen: string): string[] {
  const dir = mkdtempSync(join(process.cwd(), '.tmp-typbindung-'));
  try {
    writeFileSync(join(dir, 'code.ts'), quelle);
    writeFileSync(join(dir, 'bindungen.ts'), bindungen.replace(/'src\/code\.js'/g, "'./code.js'"));
    const programm = ts.createProgram([join(dir, 'bindungen.ts')], {
      strict: true, noEmit: true, skipLibCheck: true, target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext,
    });
    return ts.getPreEmitDiagnostics(programm).filter((d) => d.file?.fileName.startsWith(dir)).map((d) => ts.flattenDiagnosticMessageText(d.messageText, ' '));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('typbindungen (CR-GC-1026)', () => {
  it('bindet f an Anfrage `Ein` und Antwort `Aus`; Aufruf an helfer und async-FLOW gehören nicht zur Signatur', () => {
    const { text, gebunden } = typbindungen({ ...basis, graph: vorlage() });
    expect(zeileVon(text, 'FUNC-f')).toBe(
      'export const _FUNC_f: (p1: z.infer<typeof Ein_SCHEMA_ein>) => (z.infer<typeof Aus_SCHEMA_aus>) | Promise<z.infer<typeof Aus_SCHEMA_aus>> = fn_FUNC_f;',
    );
    expect(text).toContain("import { Aus as Aus_SCHEMA_aus, Ein as Ein_SCHEMA_ein, aufrufer as fn_FUNC_aufrufer, f as fn_FUNC_f, helfer as fn_FUNC_helfer } from '../../src/code.js';");
    expect(gebunden).toEqual(['FUNC-aufrufer', 'FUNC-f', 'FUNC-helfer']);
  });

  it('wirft, wo eine FUNC nicht prüfbar ist, und nennt Funktion und Grund (CR-GC-1255)', () => {
    // FLOW-start vom Akteur ohne SCHEMA: aufrufer ist nicht prüfbar.
    const graph = vorlage();
    const ohne = { ...graph, traces: graph.traces.filter((t) => !(t.source === 'FLOW-start' && t.type === 'relation')) };
    expect(() => typbindungen({ ...basis, graph: ohne })).toThrow(TypbindungNichtPruefbar);
    expect(() => typbindungen({ ...basis, graph: ohne })).toThrow('FUNC-aufrufer: SCHEMA ohne realRef: FLOW-start');
    expect(gruende({ ...basis, graph: ohne })).toEqual({ 'FUNC-aufrufer': 'SCHEMA ohne realRef: FLOW-start' });
  });

  it('dreht die Richtung um, wenn der Aufrufer es sagt: dann ist FLOW-frage die Anfrage an f', () => {
    const verkehrt = richtig.map(({ from, to }) => ({ from: to, to: from }));
    const zeile = zeileVon(typbindungen({ ...basis, rufe: verkehrt, graph: vorlage() }).text, 'FUNC-f');
    // helfer ruft jetzt f: FLOW-frage (an helfer) wird Rückgabe, FLOW-antwort (von helfer) Anfrage — beide Typen vertauscht.
    expect(zeile).toContain('(p1: z.infer<typeof Aus_SCHEMA_aus>) => (z.infer<typeof Ein_SCHEMA_ein>)');
  });

  it('nennt die FUNC nicht prüfbar, wenn die Richtung eines FLOW offen ist', () => {
    expect(grundVon({ ...basis, rufe: [], graph: vorlage() })).toBe('Richtung offen: FLOW-antwort, FLOW-aus, FLOW-ein, FLOW-frage');
  });

  it('nennt mehrere Operationen, wenn die Anfrage-FLOW der Signatur mehr als ein SCHEMA tragen', () => {
    const graph = vorlage({
      elements: [el('ACTOR-zweit', 'ACTOR'), el('FLOW-stopp', 'FLOW', { sync: 'sync' }), el('SCHEMA-stopp', 'SCHEMA', { realRef: { file: 'src/code.ts', symbol: 'Aus' } })],
      traces: [io('ACTOR-zweit', 'FLOW-stopp'), io('FLOW-stopp', 'FUNC-f'), rel('FLOW-stopp', 'SCHEMA-stopp')],
    });
    expect(grundVon({ ...basis, graph })).toBe('mehrere Operationen: SCHEMA-ein, SCHEMA-stopp');
  });

  // CR-GC-1253: eine Funktion mit zwei Operationen. Der FLOW der zweiten nennt per `realRef` das Symbol, das der Aufrufer anspricht.
  const zweiOperationen = () =>
    vorlage({
      elements: [
        el('ACTOR-zweit', 'ACTOR'),
        el('FLOW-stopp', 'FLOW', { sync: 'sync', realRef: { file: 'src/code.ts', symbol: 'halt' } }),
        el('SCHEMA-stopp', 'SCHEMA', { realRef: { file: 'src/code.ts', symbol: 'Aus' } }),
      ],
      traces: [io('ACTOR-zweit', 'FLOW-stopp'), io('FLOW-stopp', 'FUNC-f'), rel('FLOW-stopp', 'SCHEMA-stopp')],
    });

  it('schreibt je Operation eine Zeile, jede gegen ihr eigenes Symbol (CR-GC-1253)', () => {
    const { text, gebunden } = typbindungen({ ...basis, graph: zweiOperationen() });
    expect(zeileVon(text, 'FUNC-f')).toContain('(p1: z.infer<typeof Ein_SCHEMA_ein>) => (z.infer<typeof Aus_SCHEMA_aus>)');
    expect(text).toContain("declare const op_FUNC_f__halt: NonNullable<Awaited<ReturnType<typeof fn_FUNC_f>>>['halt'];");
    expect(zeileVon(text, 'FUNC-f__halt')).toBe(
      'export const _FUNC_f__halt: (p1: z.infer<typeof Aus_SCHEMA_stopp>) => (void) | Promise<void> = op_FUNC_f__halt;',
    );
    expect(gebunden.filter((f) => f === 'FUNC-f')).toEqual(['FUNC-f']);
    // Methode einer Klasse und eigene exportierte Funktion: derselbe Name, anderer Weg zum Typ.
    const klasse = { 'src/code.ts': quellen['src/code.ts'].replace('export function f() {}', 'export class f {}') };
    expect(typbindungen({ ...basis, quellen: klasse, graph: zweiOperationen() }).text).toContain("declare const op_FUNC_f__halt: InstanceType<typeof fn_FUNC_f>['halt'];");
    const exportiert = { 'src/code.ts': quellen['src/code.ts'] + 'export function halt() {}\n' };
    expect(zeileVon(typbindungen({ ...basis, quellen: exportiert, graph: zweiOperationen() }).text, 'FUNC-f__halt')).toContain('= fn_FUNC_f__halt;');
  });

  it('zaehlt einen Steuerungskanal ohne eigenes Symbol nicht zur Signatur (CR-GC-1253)', () => {
    const kanal = (schema: Record<string, unknown>) =>
      vorlage({
        elements: [el('ACTOR-k', 'ACTOR'), el('FLOW-kanal', 'FLOW', { sync: 'sync', channelRank: 1 }), el('SCHEMA-kanal', 'SCHEMA', schema)],
        traces: [io('ACTOR-k', 'FLOW-kanal'), io('FLOW-kanal', 'FUNC-f'), rel('FLOW-kanal', 'SCHEMA-kanal')],
      });
    expect(zeileVon(typbindungen({ ...basis, graph: kanal({}) }).text, 'FUNC-f')).toContain('(p1: z.infer<typeof Ein_SCHEMA_ein>) => (z.infer<typeof Aus_SCHEMA_aus>)');
    // Mit eigenem Symbol am SCHEMA ist es eine zweite Anfrage derselben Operation: keine Zeile.
    expect(grundVon({ ...basis, graph: kanal({ realRef: { file: 'src/code.ts', symbol: 'Aus' } }) })).toMatch(/^mehrere Operationen/);
  });

  it('liest die Richtung am Symbol des FLOW, wo Code und Kette schweigen (CR-GC-1253)', () => {
    const graph = vorlage({ elements: [], traces: [] });
    const setze = (id: string, attributes: Record<string, unknown>) => {
      (graph.elements.find((x) => x.id === id) as { attributes?: Record<string, unknown> }).attributes = attributes;
    };
    // f wird angesprochen (FLOW-ein/aus nennen f), f spricht helfer an (FLOW-frage/antwort nennen helfer).
    for (const id of ['FLOW-ein', 'FLOW-aus']) setze(id, { sync: 'sync', realRef: { file: 'src/code.ts', symbol: 'f' } });
    for (const id of ['FLOW-frage', 'FLOW-antwort']) setze(id, { sync: 'sync', realRef: { file: 'src/helfer.ts', symbol: 'helfer' } });
    setze('FUNC-helfer', { realRef: { file: 'src/helfer.ts', symbol: 'helfer' } });
    const dazu = { ...quellen, 'src/helfer.ts': 'export function helfer() {}\n' };
    const { text } = typbindungen({ ...basis, quellen: dazu, rufe: [], graph });
    expect(zeileVon(text, 'FUNC-f')).toContain('(p1: z.infer<typeof Ein_SCHEMA_ein>) => (z.infer<typeof Aus_SCHEMA_aus>)');
  });

  it('bindet ein nicht exportiertes Symbol nicht', () => {
    const privat = { 'src/code.ts': quellen['src/code.ts'].replace('export function f()', 'function f()') };
    expect(grundVon({ ...basis, quellen: privat, graph: vorlage() })).toBe('nicht exportiert');
  });

  // CR-GC-1254: Methoden exportierter Klassen und Handle-Typen werden über ihren Träger gebunden.
  const mitF = (ersatz: string) => ({ 'src/code.ts': quellen['src/code.ts'].replace('export function f() {}', ersatz) });
  const erzeugeF = (ersatz: string) => typbindungen({ ...basis, quellen: mitF(ersatz), graph: vorlage() });
  const signatur = 'export const _FUNC_f: (p1: z.infer<typeof Ein_SCHEMA_ein>) => (z.infer<typeof Aus_SCHEMA_aus>) | Promise<z.infer<typeof Aus_SCHEMA_aus>> = fn_FUNC_f;';

  it('bindet die Methode einer exportierten Klasse über den Instanztyp', () => {
    const { text, gebunden } = erzeugeF('export class Lager {\n  async f(a: string) { return a; }\n}');
    expect(text).toContain("declare const fn_FUNC_f: InstanceType<typeof traeger_FUNC_f>['f'];");
    expect(text).toContain('Lager as traeger_FUNC_f');
    expect(zeileVon(text, 'FUNC-f')).toBe(signatur);
    expect(gebunden).toContain('FUNC-f');
  });

  it('bindet die Methode eines exportierten Handle-Typs über den Typ', () => {
    const { text } = erzeugeF('export type Griff = { id: string } & {\n  f(): Promise<void>;\n};');
    expect(text).toContain("declare const fn_FUNC_f: traeger_FUNC_f['f'];");
    expect(text).toContain('Griff as traeger_FUNC_f');
    expect(zeileVon(text, 'FUNC-f')).toBe(signatur);
  });

  it('nennt einen Methodennamen mit zwei Trägern mehrdeutig, mit beiden Fundstellen; private und fremde zählen nicht', () => {
    const doppelt = 'export class Lager { f() {} }\nexport interface Griff { f(): void }';
    expect(grundVon({ ...basis, quellen: mitF(doppelt), graph: vorlage() })).toBe('mehrdeutig: Lager.f (src/code.ts:3), Griff.f (src/code.ts:4)');
    const verdeckt = 'export class Lager { private f() {} }\ninterface Griff { f(): void }';
    expect(grundVon({ ...basis, quellen: mitF(verdeckt), graph: vorlage() })).toBe('nicht exportiert');
  });

  // CR-GC-1254: Eine Operation, die im Rumpf des Partners steht, gehört dem Partner, auch in derselben Datei.
  it('nennt eine innere Operation des Partners als Aufruf von f, nicht als eigene Operation', () => {
    const graph = vorlage();
    for (const id of ['FLOW-frage', 'FLOW-antwort']) {
      (graph.elements.find((x) => x.id === id) as { attributes?: Record<string, unknown> }).attributes = { sync: 'sync', realRef: { file: 'src/code.ts', symbol: 'innen' } };
    }
    const innen = { 'src/code.ts': quellen['src/code.ts'].replace('export function helfer() {}', 'export function helfer() {\n  function innen() {}\n  return innen;\n}') };
    const { text } = typbindungen({ ...basis, quellen: innen, rufe: [richtig[0], { from: 'FUNC-helfer', to: 'FUNC-f' }], graph });
    expect(zeileVon(text, 'FUNC-f')).toBe(signatur);
    expect(text).not.toContain('_FUNC_f__innen');
  });

  // CR-GC-1254: Der Prozesseinstieg (ohne Parameter, ohne Rückgabe) tauscht mit Akteuren über Argumentliste und Ausgabe.
  it('lässt beim Prozesseinstieg die Flüsse zum Akteur aus der Signatur', () => {
    const graph = vorlage({ traces: [io('ACTOR-nutzer', 'FLOW-ein'), io('FLOW-aus', 'ACTOR-nutzer')] });
    const ohneAufrufer = graph.traces.filter((t) => !(t.type === 'io' && (t.source === 'FUNC-aufrufer' || t.target === 'FUNC-aufrufer')));
    const nurAkteur = { ...graph, traces: ohneAufrufer };
    const einstieg = { 'src/code.ts': quellen['src/code.ts'].replace('export function f() {}', 'export async function f(): Promise<void> {}') };
    expect(zeileVon(typbindungen({ ...basis, quellen: einstieg, graph: nurAkteur }).text, 'FUNC-f')).toBe('export const _FUNC_f: () => (void) | Promise<void> = fn_FUNC_f;');
    // Mit Parameter ist es kein Einstieg: der Vertrag zum Akteur bleibt gebunden.
    const mitParameter = { 'src/code.ts': quellen['src/code.ts'].replace('export function f() {}', 'export async function f(a: string): Promise<void> {}') };
    expect(zeileVon(typbindungen({ ...basis, quellen: mitParameter, graph: nurAkteur }).text, 'FUNC-f')).toBe(signatur);
  });

  it('aufruferAus: der Code entscheidet vor der Kette, die Kette nur, wo der Code schweigt', () => {
    // Kette: Auslöser an aufrufer (Abstand 0), f 1, helfer 2 — aus `ChainRoles.depth` in contracts.
    const tiefen = chainRoles(vorlage()).map((k) => k.depth);
    expect(tiefen).toEqual([{ 'FUNC-aufrufer': 0, 'FUNC-f': 1, 'FUNC-helfer': 2 }]);
    const nurKette = aufruferAus([], tiefen);
    expect(nurKette('FUNC-f', 'FUNC-aufrufer')).toBe('FUNC-aufrufer');
    expect(nurKette('FUNC-f', 'FUNC-helfer')).toBe('FUNC-f');
    // Der Code sagt das Gegenteil für f/helfer: er gewinnt. Für aufrufer/f schweigt er: die Kette bleibt.
    const mitCode = aufruferAus([{ from: 'FUNC-helfer', to: 'FUNC-f' }], tiefen);
    expect(mitCode('FUNC-f', 'FUNC-helfer')).toBe('FUNC-helfer');
    expect(mitCode('FUNC-f', 'FUNC-aufrufer')).toBe('FUNC-aufrufer');
    // Rufen sich beide im Code, entscheidet wieder die Kette; ohne Kette und Code bleibt es offen.
    const beide = aufruferAus([{ from: 'FUNC-helfer', to: 'FUNC-f' }, { from: 'FUNC-f', to: 'FUNC-helfer' }], tiefen);
    expect(beide('FUNC-f', 'FUNC-helfer')).toBe('FUNC-f');
    expect(aufruferAus([], [])('FUNC-f', 'FUNC-helfer')).toBeNull();
  });

  it('nennt ein SCHEMA ohne realRef als Grund', () => {
    const graph = vorlage();
    const aus = graph.elements.find((e) => e.id === 'SCHEMA-aus')!;
    (aus as { attributes?: Record<string, unknown> }).attributes = {};
    expect(grundVon({ ...basis, graph })).toBe('SCHEMA ohne realRef: FLOW-aus');
  });
});

describe('Klassen-FUNC wird über den Konstruktor gebunden (CR-GC-1179)', () => {
  const klassenQuelle = (konstruktor: string) =>
    `import { z } from 'zod/v4';\nexport const Ein = z.object({ a: z.string() });\nexport const Aus = z.object({ b: z.number() });\n` +
    `export function aufrufer() {}\nexport class f { b = 1; constructor(${konstruktor}) {} }\nexport function helfer(_p: z.infer<typeof Ein>): z.infer<typeof Aus> { return { b: 1 }; }\n`;
  const erzeuge = (konstruktor: string) =>
    typbindungen({ ...basis, ziel: 'bindungen.ts', quellen: { 'src/code.ts': klassenQuelle(konstruktor) }, graph: vorlage() });
  it('schreibt für `export class` die Konstruktor-Signatur statt einer Funktion', () => {
    const { text, gebunden } = erzeuge('p: z.infer<typeof Ein>');
    expect(zeileVon(text, 'FUNC-f')).toBe(
      'export const _FUNC_f: new (p1: z.infer<typeof Ein_SCHEMA_ein>) => (z.infer<typeof Aus_SCHEMA_aus>) = fn_FUNC_f;',
    );
    expect(gebunden).toContain('FUNC-f');
  });

  it('eine Klasse mit passendem Konstruktor ist für den Typprüfer grün', () => {
    const q = klassenQuelle('p: z.infer<typeof Ein>');
    expect(typfehler(q, erzeuge('p: z.infer<typeof Ein>').text)).toEqual([]);
  });

  it('eine Klasse mit falschem Konstruktor-Typ meldet der Typprüfer als Befund', () => {
    const q = klassenQuelle('p: number');
    const fehler = typfehler(q, erzeuge('p: number').text);
    expect(fehler.length).toBeGreaterThan(0);
    expect(fehler.join('\n')).toMatch(/not assignable[\s\S]*new \(p1/);
    expect(fehler.join('\n')).not.toMatch(/Cannot find module/);
  });
});

describe('Werkzeuge: Eingabe und Antwort gegen die Verträge (CR-GC-1255)', () => {
  const werkzeugQuelle = (antwort: string, erklaert = false) =>
    `import { z } from 'zod/v4';\nexport const Ein = z.object({ a: z.string() });\nexport const Aus = z.object({ b: z.number() });\n` +
    `interface MCPTool<I, O> { name: string; inputSchema: I; handler(roh: unknown): Promise<O> }\n` +
    `export function aufrufer() {}\n` +
    `export function f()${erklaert ? ': MCPTool<typeof Ein, z.infer<typeof Aus>>' : ''} {\n` +
    `  return { name: 'f', inputSchema: Ein, async handler(_roh: unknown) { const antwort = ${antwort}; return antwort; } }` +
    `${erklaert ? '' : ' satisfies MCPTool<typeof Ein, unknown>'};\n}\n` +
    `export function helfer(_p: z.infer<typeof Ein>): z.infer<typeof Aus> { return { b: 1 }; }\n`;
  const args = (quelle: string, graph = vorlage()) => ({ ...basis, ziel: 'bindungen.ts', quellen: { 'src/code.ts': quelle }, graph });
  const fehlerVon = (antwort: string) => typfehler(werkzeugQuelle(antwort), typbindungen(args(werkzeugQuelle(antwort))).text).join('\n');

  it('eine Antwort nach Vertrag ist gebunden und für den Typprüfer grün', () => {
    const { text, gebunden } = typbindungen(args(werkzeugQuelle('{ b: 1 }')));
    expect(gebunden).toContain('FUNC-f');
    expect(text).toContain('export const _FUNC_f__felder: OhneFremde<');
    expect(fehlerVon('{ b: 1 }')).toBe('');
  });

  it('ein umbenanntes Antwortfeld ist rot', () => {
    expect(fehlerVon('{ c: 1 }')).toMatch(/not assignable/);
  });

  it('ein geliefertes Feld, das der Vertrag nicht nennt, ist rot und wird genannt', () => {
    expect(fehlerVon('{ b: 1, c: 2 }')).toMatch(/unbekannteFelder: "c"/);
    expect(fehlerVon('{ b: 1, c: 2 }')).not.toMatch(/Cannot find module/);
  });

  it('ein Werkzeug mit erklärtem Typ verbirgt seine Antwort und beendet den Lauf', () => {
    expect(grundVon(args(werkzeugQuelle('{ b: 1 }', true)))).toMatch(/die Antwort ist nicht sichtbar/);
  });

  it('ein Fluss ohne Gegenüber beendet den Lauf', () => {
    const graph = vorlage({ elements: [el('FLOW-lose', 'FLOW', { sync: 'sync' })], traces: [io('FUNC-f', 'FLOW-lose')] });
    expect(grundVon(args(werkzeugQuelle('{ b: 1 }'), graph))).toBe('ohne Partner: FLOW-lose');
  });
});

describe('Bindungsdatei im Repo (CR-GC-1027)', () => {
  it('die committete tests/typbindung/bindungen.ts entspricht der neu erzeugten aus Snapshot und Code', () => {
    // Ändert sich Modell oder Code, ohne dass jemand `graphcode typbindung` fährt, wird dieser Test rot.
    // Den Inhalt der Bindungen prüft `npm run type-check`.
    const { text } = erzeugeTypbindung(process.cwd());
    expect(readFileSync(TYPBINDUNG_ZIEL, 'utf8')).toBe(text);
  }, 60_000);
});

describe('Antwort eines gerufenen Akteurs (CR-GC-1256)', () => {
  const fremd = (anfrage: 'async' | 'sync') =>
    vorlage({
      elements: [el('ACTOR-fremd', 'ACTOR'), el('FLOW-befehl', 'FLOW', { sync: anfrage }), el('FLOW-ausgabe', 'FLOW', { sync: 'sync' })],
      traces: [io('FUNC-f', 'FLOW-befehl'), io('FLOW-befehl', 'ACTOR-fremd'), io('ACTOR-fremd', 'FLOW-ausgabe'), io('FLOW-ausgabe', 'FUNC-f'),
        rel('FLOW-befehl', 'SCHEMA-ein'), rel('FLOW-ausgabe', 'SCHEMA-aus')],
    });

  it('ist kein Parameter: f ruft den Akteur (Anfrage async) und bekommt seine Antwort', () => {
    const { text } = typbindungen({ ...basis, graph: fremd('async') });
    expect(zeileVon(text, 'FUNC-f')).toContain('(p1: z.infer<typeof Ein');
    expect(zeileVon(text, 'FUNC-f')).not.toContain('p2:');
  });

  it('bleibt Parameter ohne async-Anfrage an den Akteur: dann ruft der Akteur', () => {
    expect(grundVon({ ...basis, graph: fremd('sync') })).toContain('mehrere Operationen');
  });
});
