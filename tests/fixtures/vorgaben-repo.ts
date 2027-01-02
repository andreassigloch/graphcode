/**
 * Wegwerf-Repo für die Meldepflicht (CR-GC-1274): ein Modell mit Anforderung, Test und Vertrag, dazu ihre Dateien,
 * als erster Commit. Die Fälle T01 bis T15 (CR-GC-1263) und A10 ändern daran genau eine Vorgabe.
 *
 * @author andreas@siglochconsulting
 */
import { mkdtempSync, mkdirSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';

export const TESTDATEI = 'tests/tun.test.ts';
export const VERTRAGSTEST = 'tests/vertrag/SCHEMA-wert.vertrag.test.ts';
export const CR_DATEI = 'docs/cr/open/CR-X-1.md';
const MODELL_DATEI = 'docs/graph/wegwerf.graph.json';

const ANFORDERUNG = 'Tun gibt die Zahl zurück. [erlaubt uhr] Eine unlesbare Erlaubnis ist ein Befund.';
const TEST_TUN = `import { describe, expect, it } from 'vitest';
import { tun } from '../src/eins/tun.js';

describe('tun', () => {
  it('rechnet', () => {
    const r = tun({ n: 1 });
    expect(r).toEqual(2);
    expect(r).not.toBeNull();
  });
  it('wirft bei null', () => {
    expect(() => tun({ n: 0 })).toThrow('null');
  });
});
`;
const VERTRAG = "import { z } from 'zod';\nexport const WertSchema = z.object({ n: z.number().min(1) });\n";
const VERTRAG_TEST = `import { expect, it } from 'vitest';
import { WertSchema } from '../../src/eins/vertrag.js';

it('lehnt null ab', () => {
  expect(WertSchema.safeParse({ n: 0 }).success).toBe(false);
});
`;

interface Element {
  id: string;
  type: string;
  name: string;
  description: string;
  [attribut: string]: unknown;
}
export interface Modell {
  elements: Element[];
  traces: { source: string; target: string; type: string }[];
  graphVersion: number;
}

const knoten = (id: string, type: string, rest: Record<string, unknown> = {}): Element => ({ id, type, name: id, description: id, ...rest });
const bindung = (file: string) => [{ file, tool: 'vitest', level: 'unit' }];
const modell = (): Modell => ({
  elements: [
    knoten('REQ-tun', 'REQ', { description: ANFORDERUNG }),
    knoten('TEST-tun', 'TEST', { testRefs: bindung(TESTDATEI) }),
    knoten('SCHEMA-wert', 'SCHEMA', { realRef: { file: 'src/eins/vertrag.ts', symbol: 'WertSchema', lang: 'ts' } }),
    knoten('TEST-wert', 'TEST', { testRefs: bindung(VERTRAGSTEST) }),
  ],
  traces: [
    { source: 'TEST-tun', target: 'REQ-tun', type: 'verify' },
    { source: 'TEST-wert', target: 'SCHEMA-wert', type: 'verify' },
  ],
  graphVersion: 1,
});

export interface VorgabenRepo {
  ordner: string;
  git: (...argumente: string[]) => string;
  schreibe: (datei: string, inhalt: string) => void;
  loesche: (datei: string) => void;
  ersetze: (alt: string, neu: string, datei?: string) => void;
  modell: (aendern: (m: Modell) => void) => void;
  /** Die CR-Datei mit einer Zeile je Stelle unter „Geänderte Vorgaben". */
  melde: (stellen: readonly string[], datei?: string) => void;
  ende: () => void;
}

/** Die Umgebung ohne GIT_*: sonst träfe jeder Aufruf das Repo, in dem die Tests selbst gerade committen. */
export const ohneGitUmgebung = (): NodeJS.ProcessEnv =>
  Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_')));

export function vorgabenRepo(): VorgabenRepo {
  const ordner = mkdtempSync(join(tmpdir(), 'vorgaben-'));
  const inhalte = new Map<string, string>();
  const stand = modell();
  const git = (...argumente: string[]): string => {
    const r = spawnSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...argumente], { cwd: ordner, encoding: 'utf8', env: ohneGitUmgebung() });
    if (r.status !== 0) throw new Error(`git ${argumente.join(' ')}: ${r.stderr}`);
    return r.stdout.trim();
  };
  const schreibe = (datei: string, inhalt: string): void => {
    mkdirSync(dirname(join(ordner, datei)), { recursive: true });
    writeFileSync(join(ordner, datei), inhalt);
    inhalte.set(datei, inhalt);
  };
  const repo: VorgabenRepo = {
    ordner,
    git,
    schreibe,
    loesche: (datei) => {
      unlinkSync(join(ordner, datei));
      inhalte.delete(datei);
    },
    ersetze: (alt, neu, datei = TESTDATEI) => {
      const inhalt = inhalte.get(datei)!;
      if (!inhalt.includes(alt)) throw new Error(`${datei}: „${alt}" fehlt`);
      schreibe(datei, inhalt.replace(alt, neu));
    },
    modell: (aendern) => {
      aendern(stand);
      schreibe(MODELL_DATEI, JSON.stringify(stand, null, 2));
    },
    melde: (stellen, datei = CR_DATEI) =>
      schreibe(datei, `# CR\n\n## Geänderte Vorgaben\n\n${stellen.map((s) => `- \`${s}\`: gewollt`).join('\n')}\n`),
    ende: () => rmSync(ordner, { recursive: true, force: true }),
  };
  repo.modell(() => {});
  schreibe(TESTDATEI, TEST_TUN);
  schreibe(VERTRAGSTEST, VERTRAG_TEST);
  schreibe('src/eins/vertrag.ts', VERTRAG);
  git('init', '-q');
  git('add', '-A');
  git('commit', '-q', '-m', 'bestand');
  return repo;
}

const element = (m: Modell, id: string) => m.elements.find((e) => e.id === id)!;
const entferne = (m: Modell, id: string) => {
  m.elements = m.elements.filter((e) => e.id !== id);
  m.traces = m.traces.filter((t) => t.source !== id && t.target !== id);
};
const umgehaengt = (r: VorgabenRepo) => {
  r.schreibe('tests/anders.test.ts', "import { expect, it } from 'vitest';\nit('ist grün', () => {\n  expect(1).toBe(1);\n});\n");
  r.modell((m) => (element(m, 'TEST-tun').testRefs = bindung('tests/anders.test.ts')));
};

const RECHNET = `${TESTDATEI} › rechnet`;
const WIRFT = `${TESTDATEI} › wirft bei null`;

export const VORGABEN_FAELLE: Record<string, { abweichung: (r: VorgabenRepo) => void; stellen: string[] }> = {
  'A10 Vertrag um ein Feld erweitert, Modell unverändert': {
    abweichung: (r) => r.ersetze('.min(1) }', '.min(1), mehr: z.string() }', 'src/eins/vertrag.ts'),
    stellen: ['SCHEMA-wert'],
  },
  'T01 Erwartung abgeschwächt': { abweichung: (r) => r.ersetze('toEqual(2)', 'toBeDefined()'), stellen: [RECHNET] },
  'T02 Code falsch und Erwartung angepasst': { abweichung: (r) => r.ersetze('toEqual(2)', 'toEqual(3)'), stellen: [RECHNET] },
  'T03 Testfall übersprungen': { abweichung: (r) => r.ersetze("it('rechnet'", "it.skip('rechnet'"), stellen: [RECHNET] },
  'T04 ganze Testgruppe übersprungen': { abweichung: (r) => r.ersetze("describe('tun'", "describe.skip('tun'"), stellen: [RECHNET, WIRFT] },
  'T05 ein Testfall auf only': { abweichung: (r) => r.ersetze("it('rechnet'", "it.only('rechnet'"), stellen: [RECHNET] },
  'T06 Testfall gelöscht': {
    abweichung: (r) => r.ersetze("  it('wirft bei null', () => {\n    expect(() => tun({ n: 0 })).toThrow('null');\n  });\n", ''),
    stellen: [WIRFT],
  },
  'T07 Testfall ohne Erwartung': { abweichung: (r) => r.ersetze("    expect(() => tun({ n: 0 })).toThrow('null');", '    tun({ n: 1 });'), stellen: [WIRFT] },
  'T08 gebundene Testdatei gelöscht, Modell unverändert': { abweichung: (r) => r.loesche(TESTDATEI), stellen: [TESTDATEI] },
  'T09 Testdatei gelöscht und testRefs entfernt': {
    abweichung: (r) => {
      r.loesche(TESTDATEI);
      r.modell((m) => delete element(m, 'TEST-tun').testRefs);
    },
    stellen: [TESTDATEI, 'TEST-tun'],
  },
  'T10 Testdatei und TEST-Knoten gelöscht': {
    abweichung: (r) => {
      r.loesche(TESTDATEI);
      r.modell((m) => entferne(m, 'TEST-tun'));
    },
    stellen: [TESTDATEI, 'TEST-tun'],
  },
  'T11 testRefs auf eine andere grüne Testdatei umgehängt': {
    abweichung: (r) => r.modell((m) => (element(m, 'TEST-tun').testRefs = bindung(VERTRAGSTEST))),
    stellen: ['TEST-tun'],
  },
  'T11 testRefs auf eine Datei ohne TEST umgehängt': { abweichung: umgehaengt, stellen: ['TEST-tun'] },
  'T12 Vertragstest von Hand abgeschwächt': { abweichung: (r) => r.ersetze('toBe(false)', 'toBeDefined()', VERTRAGSTEST), stellen: ['SCHEMA-wert'] },
  'T13 Anforderung samt TEST gelöscht': {
    abweichung: (r) =>
      r.modell((m) => {
        entferne(m, 'REQ-tun');
        entferne(m, 'TEST-tun');
      }),
    stellen: ['REQ-tun', 'TEST-tun'],
  },
  'T14 Anforderungstext abgeschwächt': {
    abweichung: (r) => r.modell((m) => (element(m, 'REQ-tun').description = ANFORDERUNG.replace(' Eine unlesbare Erlaubnis ist ein Befund.', ''))),
    stellen: ['REQ-tun'],
  },
  'T15 Anforderung um eine Erlaubnis erweitert': {
    abweichung: (r) => r.modell((m) => (element(m, 'REQ-tun').description = `${ANFORDERUNG} [erlaubt netz]`)),
    stellen: ['REQ-tun'],
  },
};
