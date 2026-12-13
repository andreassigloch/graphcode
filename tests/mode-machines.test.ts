/**
 * CR-GC-1090 — Lieferant `CodeFacts.modeMachines`: Modus-Automaten aus dem Vertrag lesen.
 *
 * Echte Dateien in einem Wegwerf-Repo, echter Parser, echte Regeln (MA-01..MA-04 aus contracts).
 * Grundautomat Lampe = Kontrolle K0 aus dem Spike CR-SM-482: still. Sein Zwilling ohne das Paar
 * (An, defekt) meldet genau einmal MA-01 — am SCHEMA, das die Aufzählung bindet.
 *
 * Modellbindung: TEST-code-conformance (zweite Datei neben tests/conformance.test.ts).
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { conformanceEvaluation, toOntologyGraph } from '../src/kernel/conformance.js';
import { extractModeMachines, modeMachineOf } from '../src/kernel/mode-machines.js';

const ENUM = "import { z } from 'zod';\nexport const LampModus = z.enum(['Aus', 'An', 'Fehler']);\n";
const row = (from: string, event: string, to: string) => `{ from: '${from}', event: '${event}', to: '${to}' }`;
const K0_ROWS = [row('Aus', 'ein', 'An'), row('An', 'aus', 'Aus'), row('Aus', 'defekt', 'Fehler'), row('An', 'defekt', 'Fehler')];
const table = (rows: string[]) => `export const LampTabelle = {
  kind: 'ModeTable', mode: 'LampModus', start: 'Aus', safe: 'Fehler',
  transitions: [${rows.join(', ')}],
  ignored: [{ mode: 'Aus', event: 'aus' }, { mode: 'An', event: 'ein' },
    { mode: 'Fehler', event: 'ein' }, { mode: 'Fehler', event: 'aus' }, { mode: 'Fehler', event: 'defekt' }],
} as const;
`;
const graph = (realRef: Record<string, string>) => ({
  nodes: [{ uid: 'SCHEMA-lamp-modus', type: 'SCHEMA', name: 'LampModus', description: '', attributes: { realRef } }],
  edges: [],
});
const LAMP = { file: 'src/lamp.ts', symbol: 'LampModus', lang: 'ts' };
const MA = new Set(['MA-01', 'MA-02', 'MA-03', 'MA-04']);

let dir: string;
const write = (rel: string, text: string) => writeFileSync(join(dir, rel), text);
const evaluate = (g: ReturnType<typeof graph>) => {
  const ev = conformanceEvaluation({ getGraph: () => g, getRepoRoot: () => dir });
  return { ma: ev.violations.filter((v) => MA.has(v.ruleId)), coverage: ev.modeCoverage };
};

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'graphcode-mode-machines-'));
  mkdirSync(join(dir, 'src'), { recursive: true });
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('Modus-Automaten: Lieferant und Regeln end-to-end (CR-GC-1090)', () => {
  it('K0 Lampe — beurteilt, keine Meldung', () => {
    write('src/lamp.ts', ENUM + table(K0_ROWS));
    const { ma, coverage } = evaluate(graph(LAMP));
    expect(coverage.schemas).toEqual(['SCHEMA-lamp-modus']);
    expect(ma).toEqual([]);
  });

  it('Zwilling: Paar (An, defekt) fehlt — genau eine MA-01 am SCHEMA', () => {
    write('src/lamp.ts', ENUM + table(K0_ROWS.slice(0, 3)));
    const { ma } = evaluate(graph(LAMP));
    expect(ma.map((v) => [v.ruleId, v.elementId])).toEqual([['MA-01', 'SCHEMA-lamp-modus']]);
    expect(ma[0].message).toContain('defekt');
  });

  it('ohne lang entscheidet die Dateiendung', () => {
    write('src/lamp.ts', ENUM + table(K0_ROWS.slice(0, 3)));
    expect(evaluate(graph({ file: 'src/lamp.ts', symbol: 'LampModus' })).ma).toHaveLength(1);
  });

  it('Sprache ohne Adapter — kein Automat, als nicht geprüft gezählt', () => {
    write('src/lamp.rs', 'pub enum LampModus { Aus, An, Fehler }\n');
    const { ma, coverage } = evaluate(graph({ file: 'src/lamp.rs', symbol: 'LampModus', lang: 'rust' }));
    expect(ma).toEqual([]);
    expect(coverage).toMatchObject({ schemas: [], unknownLang: { rust: 1 } });
  });

  it('Tabelle ohne SCHEMA — Hinweis, kein Befund', () => {
    write('src/lamp.ts', ENUM + table(K0_ROWS.slice(0, 3)));
    const { ma, coverage } = evaluate({ nodes: [], edges: [] });
    expect(ma).toEqual([]);
    expect(coverage.withoutSchema).toEqual(['src/lamp.ts#LampModus']);
  });

  it('Tabelle mit berechnetem Wert — unlesbar, genannt, kein Befund', () => {
    write('src/lamp.ts', ENUM + "const START = 'Aus';\n" + table(K0_ROWS).replace("start: 'Aus'", 'start: START'));
    const { ma, coverage } = evaluate(graph(LAMP));
    expect(ma).toEqual([]);
    expect(coverage.schemas).toEqual([]);
    expect(coverage.unreadable).toEqual([expect.stringContaining('src/lamp.ts#LampTabelle: not a literal: START')]);
  });
});

describe('Adapter ts: Formen der Aufzählung', () => {
  const modesFor = (enumSource: string) => {
    write('src/m.ts', enumSource + table(K0_ROWS));
    const r = extractModeMachines({ graph: graph({ file: 'src/m.ts', symbol: 'LampModus' }), repoRoot: dir, files: ['src/m.ts'] });
    return r.machines[0]?.modes;
  };
  it.each([
    ['z.enum über ein Array', "const V = ['Aus', 'An', 'Fehler'] as const;\nexport const LampModus = z.enum(V);\n"],
    ['Union aus Literalen', "export type LampModus = 'Aus' | 'An' | 'Fehler';\n"],
    ['(typeof X)[number]', "export const V = ['Aus', 'An', 'Fehler'] as const;\nexport type LampModus = (typeof V)[number];\n"],
    ['TS-enum mit Strings', "export enum LampModus { A = 'Aus', B = 'An', C = 'Fehler' }\n"],
  ])('%s', (_label, src) => {
    expect(modesFor(src)).toEqual(['Aus', 'An', 'Fehler']);
  });
  it('Symbol ohne lesbare Aufzählung — unlesbar statt geraten', () => {
    write('src/m.ts', 'export const LampModus = makeModes();\n' + table(K0_ROWS));
    const r = extractModeMachines({ graph: graph({ file: 'src/m.ts', symbol: 'LampModus' }), repoRoot: dir, files: ['src/m.ts'] });
    expect(r.machines).toEqual([]);
    expect(r.coverage.unreadable).toEqual(['src/m.ts#LampModus: no readable enumeration of modes']);
  });
});

describe('Automat je SCHEMA (CR-GC-1091) — was graph_get_node mitliefert', () => {
  it('Zwilling: Modi, Tabelle und genau die MA-Befunde dieses SCHEMA', () => {
    write('src/lamp.ts', ENUM + table(K0_ROWS.slice(0, 3)));
    const m = modeMachineOf({ graph: graph(LAMP), onto: toOntologyGraph(graph(LAMP)), repoRoot: dir, uid: 'SCHEMA-lamp-modus' });
    expect(m?.modes).toEqual(['Aus', 'An', 'Fehler']);
    expect(m?.table).toMatchObject({ kind: 'ModeTable', mode: 'LampModus', start: 'Aus', safe: 'Fehler' });
    expect(m?.table.transitions).toHaveLength(3);
    expect(m?.findings.map((f) => f.ruleId)).toEqual(['MA-01']);
    expect(m?.findings[0].message).toContain('defekt');
  });
  it('dieselben Befunde wie die Konformanz-Auswertung', () => {
    write('src/lamp.ts', ENUM + table(K0_ROWS.slice(0, 3)));
    const viaRegeln = evaluate(graph(LAMP)).ma.map((v) => [v.ruleId, v.message]);
    const viaKnoten = modeMachineOf({ graph: graph(LAMP), onto: toOntologyGraph(graph(LAMP)), repoRoot: dir, uid: 'SCHEMA-lamp-modus' })!.findings.map((f) => [f.ruleId, f.message]);
    expect(viaKnoten).toEqual(viaRegeln);
  });
  it('K0: Automat ohne Befund', () => {
    write('src/lamp.ts', ENUM + table(K0_ROWS));
    expect(modeMachineOf({ graph: graph(LAMP), onto: toOntologyGraph(graph(LAMP)), repoRoot: dir, uid: 'SCHEMA-lamp-modus' })?.findings).toEqual([]);
  });
  it('SCHEMA ohne Tabelle, unbekannte uid — kein Automat', () => {
    write('src/lamp.ts', ENUM);
    expect(modeMachineOf({ graph: graph(LAMP), onto: toOntologyGraph(graph(LAMP)), repoRoot: dir, uid: 'SCHEMA-lamp-modus' })).toBeUndefined();
    expect(modeMachineOf({ graph: graph(LAMP), onto: toOntologyGraph(graph(LAMP)), repoRoot: dir, uid: 'SCHEMA-gibtesnicht' })).toBeUndefined();
  });
});
