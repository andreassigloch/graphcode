/**
 * CR-GC-1128 — Grenzmenge nach Deklaration: Art je Symbol aus der Quelldatei, feste Werte
 * ausserhalb der Pflichtmenge, Klassen als FUNC, abgeleitete Typen gefaltet, Sichten gedeckt.
 * Echtes Wegwerf-Repo auf der Platte (zwei MOD mit `path`), echte Dateien, keine Mocks.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, basename, join } from 'node:path';
import { messeGrenzmenge } from '../scripts/grenzmenge.mjs';

type Bindung = { id: string; type: 'FUNC' | 'SCHEMA' | 'FLOW'; file: string; symbol: string };
const aufraeumen: string[] = [];
afterEach(() => { while (aufraeumen.length) rmSync(aufraeumen.pop()!, { recursive: true, force: true }); });

/** Ein Repo: MOD-a = src/a, MOD-b = src/b; `dateien` relativ zum Repo; `gebunden` sind Knoten mit realRef. */
function repo(dateien: Record<string, string>, gebunden: Bindung[] = []) {
  const wurzel = mkdtempSync(join(tmpdir(), 'gm-'));
  aufraeumen.push(wurzel);
  for (const [pfad, text] of Object.entries(dateien)) {
    mkdirSync(dirname(join(wurzel, pfad)), { recursive: true });
    writeFileSync(join(wurzel, pfad), text);
  }
  mkdirSync(join(wurzel, 'docs/graph'), { recursive: true });
  const graph = {
    graphVersion: 1,
    elements: [
      { id: 'MOD-a', type: 'MOD', path: 'src/a' },
      { id: 'MOD-b', type: 'MOD', path: 'src/b' },
      ...gebunden.map((g) => ({ id: g.id, type: g.type, realRef: { file: g.file, symbol: g.symbol } })),
    ],
    traces: [],
  };
  writeFileSync(join(wurzel, `docs/graph/${basename(wurzel)}.graph.json`), JSON.stringify(graph));
  return wurzel;
}
const zeile = (gm: any, typ: 'FUNC' | 'SCHEMA') => gm.r.find((x: any) => x.typ === typ);

describe('Punkt 1: feste Werte zaehlen nicht zur Pflichtmenge', () => {
  it('nennt ihre Zahl getrennt und laesst sie aus FUNC und SCHEMA heraus', () => {
    const gm = messeGrenzmenge(repo({
      'src/a/k.ts': "export const GRAPHCODE_DIR = '.graphcode';\nexport const ERLAUBT = new Set(['a', 'b']);\nexport const MODI = { x: 1 } as const;\n",
      'src/b/n.ts': "import { GRAPHCODE_DIR, ERLAUBT, MODI } from '../a/k.js';\nexport const t = [GRAPHCODE_DIR, ERLAUBT, MODI];\n",
    }));
    expect(zeile(gm, 'SCHEMA').pflicht).toBe(0);
    expect(zeile(gm, 'FUNC').pflicht).toBe(0);
    expect(gm.feste).toHaveLength(3);
  });
});

describe('Punkt 2: Klassen zaehlen als FUNC', () => {
  const dateien = {
    'src/a/h.ts': 'export class GraphHarness {}\nexport abstract class Basis {}\n',
    'src/b/n.ts': "import { GraphHarness, Basis } from '../a/h.js';\nexport const t = [GraphHarness, Basis];\n",
  };
  it('Pflichtmenge FUNC, ungedeckt gemeldet', () => {
    const gm = messeGrenzmenge(repo(dateien));
    expect(zeile(gm, 'FUNC').pflicht).toBe(2);
    expect(zeile(gm, 'SCHEMA').pflicht).toBe(0);
    expect(zeile(gm, 'FUNC').da).toBe(0);
  });
  it('gedeckt, wenn eine FUNC realRef {file, symbol} auf die Klasse traegt', () => {
    const gm = messeGrenzmenge(repo(dateien, [{ id: 'FUNC-h', type: 'FUNC', file: 'src/a/h.ts', symbol: 'GraphHarness' }]));
    expect(zeile(gm, 'FUNC').da).toBe(1);
    expect(zeile(gm, 'FUNC').fehlt).toEqual(['src/a/h.ts#Basis']);
  });
});

describe('Punkt 3: z.infer/z.input/z.output ist dasselbe Grenzsymbol wie sein Schema', () => {
  const schema =
    "import { z } from 'zod/v4';\nexport const AntwortSchema = z.object({ a: z.string() });\n" +
    'export type Ergebnis = z.infer<typeof AntwortSchema>;\n' +
    'export type Eingabe = z.input<typeof AntwortSchema>;\nexport type Ausgabe = z.output<typeof AntwortSchema>;\n';
  it('zaehlt Schema und drei Typen mit anderen Namen einmal', () => {
    const gm = messeGrenzmenge(repo({
      'src/a/s.ts': schema,
      'src/b/n.ts': "import { AntwortSchema, type Ergebnis, type Eingabe, type Ausgabe } from '../a/s.js';\nexport const t = [AntwortSchema];\n",
    }));
    expect(zeile(gm, 'SCHEMA').pflicht).toBe(1);
  });
  it('ein Knoten auf das Zod-Symbol deckt auch den Typ, der allein importiert wird', () => {
    const gm = messeGrenzmenge(repo({
      'src/a/s.ts': schema,
      'src/b/n.ts': "import type { Ergebnis } from '../a/s.js';\nexport const t: Ergebnis | undefined = undefined;\n",
    }, [{ id: 'SCHEMA-antwort', type: 'SCHEMA', file: 'src/a/s.ts', symbol: 'AntwortSchema' }]));
    expect(zeile(gm, 'SCHEMA').pflicht).toBe(1);
    expect(zeile(gm, 'SCHEMA').da).toBe(1);
  });
  it('die Faltung X / XSchema bleibt', () => {
    const gm = messeGrenzmenge(repo({
      'src/a/s.ts': "import { z } from 'zod/v4';\nexport const KonfigSchema = z.object({});\nexport type Konfig = z.infer<typeof KonfigSchema>;\n",
      'src/b/n.ts': "import { KonfigSchema, type Konfig } from '../a/s.js';\nexport const t = [KonfigSchema];\n",
    }));
    expect(zeile(gm, 'SCHEMA').pflicht).toBe(1);
  });
});

describe('CR-GC-1175: eine Funktion oder Klasse namens ...Schema wird nicht auf ihren Stamm gefaltet', () => {
  const dateien = {
    'src/a/f.ts': 'export function strengesSchema(x: number): number { return x; }\nexport class RegisterSchema {}\n',
    'src/b/n.ts': "import { strengesSchema, RegisterSchema } from '../a/f.js';\nexport const t = [strengesSchema, RegisterSchema];\n",
  };
  it('die Meldung nennt das Symbol mit seinem Namen', () => {
    const gm = messeGrenzmenge(repo(dateien));
    expect(zeile(gm, 'FUNC').fehlt.sort()).toEqual(['src/a/f.ts#RegisterSchema', 'src/a/f.ts#strengesSchema']);
  });
  it('eine FUNC mit realRef auf den vollen Namen deckt es', () => {
    const gm = messeGrenzmenge(repo(dateien, [{ id: 'FUNC-s', type: 'FUNC', file: 'src/a/f.ts', symbol: 'strengesSchema' }]));
    expect(zeile(gm, 'FUNC').fehlt).toEqual(['src/a/f.ts#RegisterSchema']);
  });
});

describe('Punkt 4: eine Sicht auf einen gebundenen Vertrag ist gedeckt', () => {
  const dateien = {
    'src/a/port.ts': 'export interface Port { a: string }\n',
    'src/b/ctx.ts': "import type { Port } from '../a/port.js';\nexport interface Kontext extends Port { b: string }\n",
    'src/b/n.ts': "import type { Port } from '../a/port.js';\nexport const t = (p: Port) => p;\n",
  };
  it('zaehlt als gedeckt und nennt den deckenden Vertrag', () => {
    const gm = messeGrenzmenge(repo(dateien, [{ id: 'SCHEMA-kontext', type: 'SCHEMA', file: 'src/b/ctx.ts', symbol: 'Kontext' }]));
    expect(zeile(gm, 'SCHEMA').pflicht).toBe(1);
    expect(zeile(gm, 'SCHEMA').da).toBe(1);
    expect(gm.sichten).toEqual([{ key: 'src/a/port.ts#Port', vertrag: 'SCHEMA-kontext' }]);
  });
  it('auch wenn das erweiternde Interface ein Zod-Schema gleichen Namens neben sich hat', () => {
    const gm = messeGrenzmenge(repo({
      ...dateien,
      'src/b/ctx.ts': "import { z } from 'zod/v4';\nimport type { Port } from '../a/port.js';\n" +
        'export interface Kontext extends Port { b: string }\nexport const Kontext = z.object({ b: z.string() });\n',
    }, [{ id: 'SCHEMA-kontext', type: 'SCHEMA', file: 'src/b/ctx.ts', symbol: 'Kontext' }]));
    expect(gm.sichten).toEqual([{ key: 'src/a/port.ts#Port', vertrag: 'SCHEMA-kontext' }]);
  });
  it('ohne gebundenen Vertrag fehlt das Interface', () => {
    const gm = messeGrenzmenge(repo(dateien));
    expect(zeile(gm, 'SCHEMA').da).toBe(0);
    expect(zeile(gm, 'SCHEMA').fehlt).toEqual(['src/a/port.ts#Port']);
    expect(gm.sichten).toEqual([]);
  });
});

describe('Punkt 5: die Art kommt aus der Deklaration, nicht aus dem ersten Buchstaben', () => {
  it('Grossbuchstabe-Funktion ist FUNC, kleingeschriebener Typ ist SCHEMA', () => {
    const gm = messeGrenzmenge(repo({
      'src/a/d.ts': 'export function Rendere() { return 1; }\nexport const Baue = async () => 2;\nexport type gateErgebnis = { ok: boolean };\n' +
        'export const holeWert = (a: string, b: number): string =>\n  a + b;\n',
      'src/b/n.ts': "import { Rendere, Baue, holeWert, type gateErgebnis } from '../a/d.js';\nexport const t = [Rendere, Baue, holeWert];\n",
    }));
    expect(zeile(gm, 'FUNC').pflicht).toBe(3);
    expect(zeile(gm, 'SCHEMA').pflicht).toBe(1);
    expect(zeile(gm, 'SCHEMA').fehlt).toEqual(['src/a/d.ts#gateErgebnis']);
  });
  it('ein Re-Export wird zur deklarierenden Datei aufgeloest', () => {
    const gm = messeGrenzmenge(repo({
      'src/a/echt.ts': 'export class Echt {}\n',
      'src/a/index.ts': "export { Echt } from './echt.js';\n",
      'src/b/n.ts': "import { Echt } from '../a/index.js';\nexport const t = Echt;\n",
    }));
    expect(zeile(gm, 'FUNC').fehlt).toEqual(['src/a/echt.ts#Echt']);
    expect(gm.nichtZugeordnet).toEqual([]);
  });
  it('ein Re-Export aus einem Paket steht getrennt als nicht zugeordnet, in keiner Pflichtmenge', () => {
    const gm = messeGrenzmenge(repo({
      'src/a/r.ts': "export type { Fremd } from 'ein-paket';\n",
      'src/b/n.ts': "import type { Fremd } from '../a/r.js';\nexport const t: Fremd | undefined = undefined;\n",
    }));
    expect(zeile(gm, 'SCHEMA').pflicht).toBe(0);
    expect(zeile(gm, 'FUNC').pflicht).toBe(0);
    expect(gm.nichtZugeordnet).toEqual(['src/a/r.ts#Fremd']);
  });
});

describe('CR-GC-1130: eine Huelle um eine gebundene FUNC ist gedeckt', () => {
  const importiert = (name: string, datei: string) =>
    `import { ${name} } from '../a/${datei}.js';\nexport const t = [${name}];\n`;

  it('Registrierfunktion: das Werkzeug im Rumpf ist gebunden, die Funktion gedeckt', () => {
    const gm = messeGrenzmenge(repo({
      'src/a/reg.ts': "export function bindX() {\n  const graph_x = { name: 'graph_x' };\n  return { graph_x };\n}\n",
      'src/b/n.ts': importiert('bindX', 'reg'),
    }, [{ id: 'FUNC-x', type: 'FUNC', file: 'src/a/reg.ts', symbol: 'graph_x' }]));
    expect(zeile(gm, 'FUNC').pflicht).toBe(1);
    expect(zeile(gm, 'FUNC').da).toBe(1);
    expect(zeile(gm, 'FUNC').fehlt).toEqual([]);
    expect(gm.huellen).toEqual([{ key: 'src/a/reg.ts#bindX', func: ['FUNC-x'] }]);
  });

  it('Klasse: eine gebundene Methode deckt die Klasse', () => {
    const gm = messeGrenzmenge(repo({
      'src/a/h.ts': 'export class Harness {\n  async impact(id: string): Promise<number> {\n    return 1;\n  }\n}\n',
      'src/b/n.ts': importiert('Harness', 'h'),
    }, [{ id: 'FUNC-impact', type: 'FUNC', file: 'src/a/h.ts', symbol: 'impact' }]));
    expect(zeile(gm, 'FUNC').da).toBe(1);
    expect(gm.huellen).toEqual([{ key: 'src/a/h.ts#Harness', func: ['FUNC-impact'] }]);
  });

  it('Klasse ohne gebundene Methode fehlt', () => {
    const gm = messeGrenzmenge(repo({
      'src/a/h.ts': 'export class Harness {\n  async impact(id: string): Promise<number> {\n    return 1;\n  }\n}\n',
      'src/b/n.ts': importiert('Harness', 'h'),
    }, [{ id: 'FUNC-anders', type: 'FUNC', file: 'src/a/h.ts', symbol: 'andere' }]));
    expect(zeile(gm, 'FUNC').da).toBe(0);
    expect(zeile(gm, 'FUNC').fehlt).toEqual(['src/a/h.ts#Harness']);
    expect(gm.huellen).toEqual([]);
  });

  it('ein Symbol der obersten Ebene deckt keine andere Deklaration', () => {
    const gm = messeGrenzmenge(repo({
      'src/a/h.ts': 'export function impact() { return 2; }\nexport class Harness {\n  impact() {\n    return 1;\n  }\n}\n',
      'src/b/n.ts': "import { Harness } from '../a/h.js';\nexport const t = [Harness];\n",
    }, [{ id: 'FUNC-impact', type: 'FUNC', file: 'src/a/h.ts', symbol: 'impact' }]));
    expect(zeile(gm, 'FUNC').da).toBe(0);
    expect(zeile(gm, 'FUNC').fehlt).toEqual(['src/a/h.ts#Harness']);
    expect(gm.huellen).toEqual([]);
  });

  it('ein FLOW mit realRef deckt nicht', () => {
    const gm = messeGrenzmenge(repo({
      'src/a/h.ts': 'export class Harness {\n  async impact(id: string): Promise<number> {\n    return 1;\n  }\n}\n',
      'src/b/n.ts': importiert('Harness', 'h'),
    }, [{ id: 'FLOW-impact', type: 'FLOW', file: 'src/a/h.ts', symbol: 'impact' }]));
    expect(zeile(gm, 'FUNC').da).toBe(0);
    expect(zeile(gm, 'FUNC').fehlt).toEqual(['src/a/h.ts#Harness']);
    expect(gm.huellen).toEqual([]);
  });
});

describe('CR-GC-1137: nicht pflichtige Symbole stehen in einer Liste und zaehlen getrennt', () => {
  const LISTE = 'scripts/grenzmenge-nicht-pflichtig.json';
  const quellen = {
    'src/a/q.ts': 'export function liesX() { return 1; }\nexport function tuY() { return 2; }\n',
    'src/b/n.ts': "import { liesX, tuY } from '../a/q.js';\nexport const t = [liesX, tuY];\n",
  };
  const mitListe = (liste: unknown, gebunden: Bindung[] = []) => {
    const wurzel = repo({ ...quellen, [LISTE]: typeof liste === 'string' ? liste : JSON.stringify(liste) }, gebunden);
    return messeGrenzmenge(wurzel, join(wurzel, LISTE));
  };
  const abfrage = { symbol: 'src/a/q.ts#liesX', klasse: 'abfrage', grund: 'liest einen Wert, kein Fluss' };

  it('ein Symbol der Liste zaehlt nicht zur Pflichtmenge FUNC und steht getrennt je Klasse', () => {
    const gm = mitListe([abfrage]);
    expect(zeile(gm, 'FUNC').pflicht).toBe(1);
    expect(zeile(gm, 'FUNC').fehlt).toEqual(['src/a/q.ts#tuY']);
    expect(gm.nichtPflichtig.abfrage).toEqual(['src/a/q.ts#liesX']);
    expect(gm.verstoesse).toEqual([]);
  });

  it('ohne Liste zaehlt dasselbe Symbol zur Pflichtmenge', () => {
    expect(zeile(messeGrenzmenge(repo(quellen)), 'FUNC').pflicht).toBe(2);
  });

  it('ein Eintrag, dessen Symbol keine Grenze kreuzt, macht die Messung rot und wird genannt', () => {
    const gm = mitListe([abfrage, { symbol: 'src/a/q.ts#nirgends', klasse: 'fehlerklasse', grund: 'gibt es nicht' }]);
    expect(gm.verstoesse.map((v: any) => v.symbol)).toEqual(['src/a/q.ts#nirgends']);
    expect(zeile(gm, 'FUNC').pflicht).toBe(1);
  });

  it('teil ohne im Modell stehende, an dieselbe Datei gebundene FUNC ist rot', () => {
    const teil = { symbol: 'src/a/q.ts#liesX', klasse: 'teil', func: 'FUNC-ganz', grund: 'Teil von FUNC-ganz' };
    expect(mitListe([teil]).verstoesse.map((v: any) => v.symbol)).toEqual(['src/a/q.ts#liesX']);
    const andereDatei = mitListe([teil], [{ id: 'FUNC-ganz', type: 'FUNC', file: 'src/a/anders.ts', symbol: 'ganz' }]);
    expect(andereDatei.verstoesse).toHaveLength(1);
    const gut = mitListe([teil], [{ id: 'FUNC-ganz', type: 'FUNC', file: 'src/a/q.ts', symbol: 'ganz' }]);
    expect(gut.verstoesse).toEqual([]);
    expect(gut.nichtPflichtig.teil).toEqual(['src/a/q.ts#liesX']);
  });

  it('eine formfremde oder fehlende Liste bricht mit Pfad und Feld ab', () => {
    expect(() => mitListe([{ symbol: 'src/a/q.ts#liesX', klasse: 'sonstiges', grund: 'x' }])).toThrow(/grenzmenge-nicht-pflichtig\.json.*klasse/s);
    expect(() => mitListe([{ symbol: 'src/a/q.ts#liesX', klasse: 'teil', grund: 'x' }])).toThrow(/func/);
    expect(() => mitListe('kein json')).toThrow(/grenzmenge-nicht-pflichtig\.json/);
    const wurzel = repo(quellen);
    expect(() => messeGrenzmenge(wurzel, join(wurzel, LISTE))).toThrow(/grenzmenge-nicht-pflichtig\.json/);
  });
});
