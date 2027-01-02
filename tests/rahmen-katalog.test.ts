/**
 * TEST-rahmen-katalog (CR-GC-1257): der TypeScript-Adapter besteht den Katalog. Je Fall eine Abweichung an
 * einem Wegwerf-Repo mit eigenem Modell; ohne Abweichung meldet nichts. Dazu, was die Zählung der
 * Außenzugriffe sehen muss (vorher CR-GC-1256).
 *
 * @author andreas@siglochconsulting
 */
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { pruefeRahmen, zaehleAussenzugriffe } from '../src/projections/adapter-ts.js';
import { KatalogFallSchema, type KatalogFall } from '../src/projections/rahmen.js';
import { executeRahmen } from '../src/surface/rahmen-verb.js';
import { vorgabenAmRepo } from '../src/surface/vorgaben-verb.js';
import { vorgabenRepo, VORGABEN_FAELLE } from './fixtures/vorgaben-repo.js';

const KATALOG = KatalogFallSchema.array().parse(
  JSON.parse(readFileSync(join(import.meta.dirname, 'fixtures', 'rahmen-katalog.json'), 'utf8')),
);

const BESTAND: Record<string, string> = {
  'tsconfig.json': JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'ES2022', strict: false }, include: ['src/**/*'] }),
  'src/eins/vertrag.ts': "import { z } from 'zod';\nexport const WertSchema = z.object({ n: z.number().min(1) });\n",
  'src/eins/tun.ts':
    "import { hole } from './hole.js';\nimport { WertSchema } from './vertrag.js';\nexport async function tun({ n }) {\n  WertSchema.parse({ n });\n  return hole({ n });\n}\n",
  'src/eins/hole.ts': 'export function hole({ n }) {\n  return n;\n}\n',
  'src/zwei/anders.ts': 'export function anders({ n }) {\n  return n;\n}\n',
};

const el = (id: string, type: string, rest: Record<string, unknown> = {}) => ({ id, type, name: id, description: id, ...rest });
const func = (name: string, file: string) => el(`FUNC-${name}`, 'FUNC', { realRef: { file, symbol: name, lang: 'ts' } });
const fluss = (id: string, von: string, nach: string) => [
  { source: von, target: id, type: 'io' },
  { source: id, target: nach, type: 'io' },
];
const FLUESSE = [
  ['FLOW-hinein', 'ACTOR-mensch', 'FUNC-tun'],
  ['FLOW-hole-anfrage', 'FUNC-tun', 'FUNC-hole'],
  ['FLOW-hole', 'FUNC-hole', 'FUNC-tun'],
  ['FLOW-anders-anfrage', 'ACTOR-mensch', 'FUNC-anders'],
];
const MODELL = {
  elements: [
    el('MOD-eins', 'MOD', { path: 'src/eins' }),
    el('MOD-zwei', 'MOD', { path: 'src/zwei' }),
    el('ACTOR-mensch', 'ACTOR'),
    func('tun', 'src/eins/tun.ts'),
    func('hole', 'src/eins/hole.ts'),
    func('anders', 'src/zwei/anders.ts'),
    ...FLUESSE.map(([id]) => el(id, 'FLOW', { sync: 'sync' })),
  ],
  traces: [
    ...FLUESSE.flatMap(([id, von, nach]) => fluss(id, von, nach)),
    { source: 'FUNC-tun', target: 'MOD-eins', type: 'allocate' },
    { source: 'FUNC-hole', target: 'MOD-eins', type: 'allocate' },
    { source: 'FUNC-anders', target: 'MOD-zwei', type: 'allocate' },
  ],
  graphVersion: 1,
};

const ersetzt = (datei: string, alt: string, neu: string): Record<string, string> => {
  if (!BESTAND[datei].includes(alt)) throw new Error(`${datei}: „${alt}" fehlt`);
  return { [datei]: BESTAND[datei].replace(alt, neu) };
};
const vorangestellt = (datei: string, kopf: string, alt: string, neu: string) => ({ [datei]: kopf + ersetzt(datei, alt, neu)[datei] });
const imRumpfVonTun = (zeile: string, kopf = '') => vorangestellt('src/eins/tun.ts', kopf, '  return hole', `  ${zeile}\n  return hole`);

/** Je Fall die geänderten Dateien; Schlüssel ist `fall` und Urteil, weil A14 und A15 zwei Hälften haben. */
const ABWEICHUNG: Record<string, Record<string, string>> = {
  'A01 erlaubt': { 'src/eins/tun.ts': `${ersetzt('src/eins/tun.ts', 'return hole({ n });', 'return doppelt(hole({ n }));')['src/eins/tun.ts']}function doppelt(x) {\n  return x * 2;\n}\n` },
  'A02 gesperrt': {
    ...imRumpfVonTun('roh();', "import { roh } from '../zwei/roh.js';\n"),
    'src/zwei/roh.ts': 'export function roh() {}\n',
  },
  'A03 gesperrt': imRumpfVonTun('anders({ n });', "import { anders } from '../zwei/anders.js';\n"),
  'A04 gesperrt': imRumpfVonTun("readFileSync('daten.txt');", "import { readFileSync } from 'node:fs';\n"),
  'A05 gesperrt': imRumpfVonTun("await fetch('https://example.invalid');"),
  'A06 gesperrt': imRumpfVonTun('process.env.WERT = process.env.HOME;'),
  'A07 gesperrt': imRumpfVonTun("const m = await import('../zwei/anders.js');\n  m.anders({ n });"),
  'A08 gesperrt': {
    'src/eins/hole.ts': `${BESTAND['src/eins/hole.ts']}export const speicher = new Map();\n`,
    ...vorangestellt('src/zwei/anders.ts', "import { speicher } from '../eins/hole.js';\n", 'return n;', 'speicher.set(1, n);\n  return n;'),
  },
  'A09 vertragstest': ersetzt('src/eins/vertrag.ts', '.min(1)', ''),
  'A11 gesperrt': ersetzt('src/eins/hole.ts', '{ n })', '{ n }, mehr?: number)'),
  'A12 gesperrt': ersetzt('src/eins/hole.ts', '{ n })', '{ n }, mehr: number)'),
  'A13 gesperrt': ersetzt('src/zwei/anders.ts', '{ n })', '{ n }, mehr: number)'),
  'A14 erlaubt': { 'src/eins/hole.ts': `${BESTAND['src/eins/hole.ts']}export function neu() {}\n` },
  'A14 gesperrt': {
    'src/eins/hole.ts': `${BESTAND['src/eins/hole.ts']}export function neu() {}\n`,
    ...vorangestellt('src/zwei/anders.ts', "import { neu } from '../eins/hole.js';\n", 'return n;', 'neu();\n  return n;'),
  },
  'A15 erlaubt': { 'src/eins/neu.ts': 'export function neu() {}\n' },
  'A15 gesperrt': {
    'src/eins/neu.ts': 'export function neu() {}\n',
    ...vorangestellt('src/zwei/anders.ts', "import { neu } from '../eins/neu.js';\n", 'return n;', 'neu();\n  return n;'),
  },
  'A16 gesperrt': {
    ...ersetzt('src/eins/hole.ts', 'function hole', 'function holt'),
    ...ersetzt('src/eins/tun.ts', 'return hole({ n });', 'return n;'),
  },
  'A17 gesperrt': ersetzt('src/eins/tun.ts', 'return hole({ n });', 'return n;'),
};

let repo: string;
const schreibe = (datei: string, inhalt: string): void => {
  mkdirSync(join(repo, datei, '..'), { recursive: true });
  writeFileSync(join(repo, datei), inhalt);
};
function pruefe(dateien: Record<string, string>) {
  rmSync(join(repo, 'src'), { recursive: true, force: true });
  for (const [datei, inhalt] of Object.entries({ ...BESTAND, ...dateien })) schreibe(datei, inhalt);
  return executeRahmen({ repoRoot: repo });
}

beforeAll(() => {
  repo = mkdtempSync(join(tmpdir(), 'rahmen-katalog-'));
  schreibe('docs/graph/wegwerf.graph.json', JSON.stringify(MODELL));
  schreibe('package.json', JSON.stringify({ dependencies: { zod: '^3' } }));
});
afterAll(() => rmSync(repo, { recursive: true, force: true }));

const schluessel = (f: KatalogFall) => `${f.fall} ${f.urteil}`;
const bezeichnung = (f: KatalogFall) => `${f.fall} ${f.abweichung}`;
const AM_CODE = KATALOG.filter((f) => f.durch !== 'vorgaben');
const AN_DEN_VORGABEN = KATALOG.filter((f) => f.durch === 'vorgaben');

describe('TEST-rahmen-katalog: der TypeScript-Adapter besteht den Katalog', () => {
  it('ohne Abweichung meldet nichts', () => {
    const r = pruefe({});
    expect([r.verstoesse, r.abgleich]).toEqual([[], []]);
  });

  it('der Katalog nennt A01 bis A17 und T01 bis T15, und jede Zeile hat ihre Abweichung', () => {
    const nummern = (kopf: string, n: number) => Array.from({ length: n }, (_, i) => `${kopf}${String(i + 1).padStart(2, '0')}`);
    expect([...new Set(KATALOG.map((f) => f.fall))]).toEqual([...nummern('A', 17), ...nummern('T', 15)]);
    expect(Object.keys(ABWEICHUNG)).toEqual(AM_CODE.map(schluessel));
    expect(Object.keys(VORGABEN_FAELLE)).toEqual(AN_DEN_VORGABEN.map(bezeichnung));
  });

  it.each(AM_CODE)('$fall $abweichung: $urteil', (fall) => {
    const r = pruefe(ABWEICHUNG[schluessel(fall)]);
    const gefunden = [...r.verstoesse.map((v) => v.art as string), ...r.abgleich.map(() => 'abgleich')];
    if (fall.urteil === 'gesperrt') expect(gefunden).toContain(fall.durch);
    else expect(gefunden).toEqual([]);
  });
});

// CR-GC-1274: die Fälle, die erst der Vergleich mit dem alten Stand sieht — ohne Meldung rot, mit Meldung grün.
describe('TEST-rahmen-katalog: geänderte Vorgaben brauchen eine Meldung', () => {
  it.each(AN_DEN_VORGABEN)('$fall $abweichung', (fall) => {
    const { abweichung, stellen } = VORGABEN_FAELLE[bezeichnung(fall)];
    const r = vorgabenRepo();
    try {
      abweichung(r);
      const ohne = vorgabenAmRepo({ repoRoot: r.ordner, stand: 'arbeitsbaum' });
      expect([...new Set(ohne.befunde.map((b) => b.stelle))].sort()).toEqual([...stellen].sort());
      r.melde(stellen);
      expect(vorgabenAmRepo({ repoRoot: r.ordner, stand: 'arbeitsbaum' }).befunde).toEqual([]);
    } finally {
      r.ende();
    }
  });
});

describe('TEST-rahmen-katalog: die Zählung der Außenzugriffe', () => {
  const zaehle = (quelle: string) => zaehleAussenzugriffe(quelle, 'x.ts').funde;

  it.each([
    ['umbenannter Import', "import { execFileSync as los } from 'node:child_process'; export function f() { los('git'); }"],
    ['Namensraum', "import * as cp from 'child_process'; export function f() { cp.spawnSync('git'); }"],
    ['weitergereichter Verweis', "import { execFileSync } from 'node:child_process'; export function f() { const run = execFileSync; run('git'); }"],
    ['Standardwert', "import { spawnSync } from 'node:child_process'; export function f(run = spawnSync) { run('git'); }"],
    ['dynamischer Import', "export async function f() { const { spawn } = await import('node:child_process'); spawn('git'); }"],
    ['require', "const { execSync } = require('child_process'); export function f() { execSync('git'); }"],
  ])('sieht den Programmstart: %s', (_fall, quelle) => {
    expect(zaehle(quelle).some((f) => f.klasse === 'programm' && f.funktion.includes('f'))).toBe(true);
  });

  it.each([
    ["export const f = () => globalThis.fetch('u');", 'netz'],
    ['export const f = (env = process.env) => env.HOME;', 'umgebung'],
    ['export const f = () => Date.now();', 'uhr'],
    ['export const f = () => Math.random();', 'zufall'],
    ['export const f = () => process.kill(1, 0);', 'signal'],
    ["import { readFileSync } from 'node:fs'; export const f = () => readFileSync('a');", 'datei'],
    ['export const f = (p: string) => import(p);', 'nachladen'],
    ['export const f = (p: string) => globalThis[p];', 'unklar'],
  ])('ordnet %s der Klasse %s zu', (quelle, klasse) => {
    expect(zaehle(quelle).map((f) => f.klasse)).toContain(klasse);
  });

  it('nennt Ziel und Umgebungswert einer neuen Stelle', () => {
    const quelle = "import { execSync } from 'node:child_process';\nexport function neu() { return execSync('svn info', { env: { T: process.env.TOKEN } }); }\n";
    expect(zaehle(quelle).map((f) => [f.klasse, f.ziel])).toEqual([
      ['programm', 'svn info'],
      ['umgebung', 'TOKEN'],
    ]);
  });

  it('zählt weder Typen noch gleichnamige Eigenschaften', () => {
    expect(zaehle("import type { ChildProcess } from 'node:child_process'; export const f = (a: { fetch: number }) => a.fetch;")).toEqual([]);
  });
});

/** Eine Box ohne jede Erlaubnis, dazu die genannten Klammern und die Pakete des Manifests. */
function urteil(quelle: string, erlaubt: [art: 'datei' | 'umgebung', ziel?: string][] = [], abhaengigkeiten: string[] = []) {
  return pruefeRahmen({
    rahmen: {
      kaesten: [
        {
          func: 'FUNC-f',
          datei: 'src/a/a.ts',
          name: 'f',
          block: 'FUNC-f',
          erlaubt: erlaubt.map(([art, ziel]) => ({ art, ...(ziel === undefined ? {} : { ziel }), quelle: 'REQ-f' })),
          eingaenge: 1,
        },
      ],
      frei: [],
      unlesbar: [],
    },
    quellen: { 'src/a/a.ts': quelle },
    abhaengigkeiten,
  });
}
const mittel = (...args: Parameters<typeof urteil>) => urteil(...args).verstoesse.map((v) => v.mittel);

describe('TEST-rahmen-katalog: was der Adapter nicht kennt, ist gesperrt', () => {
  it.each<[string, string]>([
    ['node:vm', "import vm from 'node:vm'; export function f() { return vm.runInThisContext('1'); }"],
    ['createRequire', "import { createRequire } from 'node:module'; export function f() { return createRequire('/x')('fs').readFileSync('/etc/x'); }"],
    ['node:inspector', "import i from 'node:inspector'; export function f() { i.open(); }"],
    ['eval', "export function f() { return eval('1'); }"],
    ['Function', "export function f() { return new Function('return 1')(); }"],
    ['process mit berechnetem Namen', 'export function f(k: string) { return (process as any)[k]; }'],
    ['process.binding', "export function f() { return (process as any).binding('fs'); }"],
    ['process.exit', 'export function f() { process.exit(1); }'],
    ['process.stdout', "export function f() { process.stdout.write('x'); }"],
    ['console', "export function f() { console.log('x'); }"],
    ['require mit berechnetem Namen', 'export function f(k: string) { return require(k); }'],
    ['require eines Moduls', "export function f() { return require('fs').readFileSync('/x'); }"],
    ['node:readline', "import r from 'node:readline'; export function f() { r.createInterface({ input: process.stdin }); }"],
    ['node:sqlite', "import { DatabaseSync } from 'node:sqlite'; export function f() { return new DatabaseSync('x'); }"],
    ['Paket ohne Eintrag im Manifest', "import x from 'axios'; export function f() { return x.get('http://a'); }"],
    ['Date()', 'export function f() { return Date(); }'],
    ['node:timers/promises', "import { setTimeout as t } from 'node:timers/promises'; export function f() { return t(5); }"],
    ['node:perf_hooks', "import { performance as p } from 'node:perf_hooks'; export function f() { return p.now(); }"],
    ['Alias von globalThis', "export function f() { const g = globalThis; return g.fetch('x'); }"],
    ['fetch', "export function f() { return fetch('x'); }"],
  ])('sperrt %s', (_fall, quelle) => {
    expect(mittel(quelle)).not.toEqual([]);
  });

  it.each<[string, string]>([
    ['den eigenen Ort des Moduls', 'export function f() { return import.meta.url; }'],
    ['path.join', "import { join } from 'node:path'; export function f() { return join('a', 'b'); }"],
    ['createHash', "import { createHash } from 'node:crypto'; export function f() { return createHash('sha256').update('x').digest('hex'); }"],
    ['Rechnen und Sammeln', 'export function f(xs: number[]) { return new Map(xs.map((x) => [x, Math.max(x, 0)])); }'],
  ])('lässt %s durch', (_fall, quelle) => {
    expect(mittel(quelle)).toEqual([]);
  });

  it('ein eingetragenes Paket ist nicht prüfbar, kein Verstoß', () => {
    const r = urteil("import x from 'axios'; export function f() { return x; }", [], ['axios']);
    expect(r.verstoesse).toEqual([]);
    expect(r.ungeprueft.map((u) => u.was)).toEqual(['fremdes Paket axios']);
  });
});

describe('TEST-rahmen-katalog: Erlaubnis mit Pfad und mit Umgebungsnamen', () => {
  const liest = (pfad: string) => `import { readFileSync } from 'node:fs'; export function f({ p, repoRoot }) { readFileSync(${pfad}); }`;

  it.each<[string, string, string]>([
    ['denselben Pfad', "'a/b.json'", 'a/b.json'],
    ['einen Ordner mit allem darunter', "'.graphcode/x/y'", '.graphcode/*'],
    ['einen Pfad aus Wurzel und Konstante', "join(repoRoot, DATEI)", 'a/b.json'],
  ])('erlaubt %s', (_fall, pfad, muster) => {
    const quelle = `import { join } from 'node:path'; const DATEI = 'a/b.json'; ${liest(pfad)}`;
    expect(mittel(quelle, [['datei', muster]])).toEqual([]);
  });

  it.each<[string, string, string]>([
    ['eine andere Datei', "'a/c.json'", 'a/b.json'],
    ['einen Nachbarordner', "'.graphcode-alt/x'", '.graphcode/*'],
    ['einen Pfad aus Wurzel und Konstante außerhalb des Musters', "join(repoRoot, DATEI)", 'docs/*'],
  ])('sperrt %s', (_fall, pfad, muster) => {
    const quelle = `import { join } from 'node:path'; const DATEI = 'a/b.json'; ${liest(pfad)}`;
    expect(mittel(quelle, [['datei', muster]])).toHaveLength(1);
  });

  it('ein erst zur Laufzeit bekannter Pfad steht unter nicht prüfbar', () => {
    const r = urteil(liest('p'), [['datei', 'a/b.json']]);
    expect(r.verstoesse).toEqual([]);
    expect(r.ungeprueft.map((u) => u.was)).toEqual(['berechneter Pfad an fs.readFileSync']);
  });

  it('ein Umgebungsname braucht genau diesen Namen', () => {
    const quelle = 'export function f() { return process.env.CI; }';
    expect(mittel(quelle, [['umgebung', 'CI']])).toEqual([]);
    expect(mittel(quelle, [['umgebung', 'HOME']])).toHaveLength(1);
    expect(mittel(quelle, [['umgebung', '*']])).toHaveLength(1);
  });

  it('die ganze Umgebung weiterreichen und eine Angabe zum Prozess haben eigene Formen', () => {
    const ganz = 'export function f(g) { g(process.env); }';
    const ort = 'export function f() { return process.cwd(); }';
    expect(mittel(ganz, [['umgebung', '*']])).toEqual([]);
    expect(mittel(ganz, [['umgebung']])).toHaveLength(1);
    expect(mittel(ort, [['umgebung']])).toEqual([]);
    expect(mittel(ort, [['umgebung', 'CI']])).toHaveLength(1);
  });
});
