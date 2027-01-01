/**
 * CR-GC-718 — Schlupf des Volllaufs gegen die Auswahl und die Zusage der Blackbox-Bindung.
 * Reine Funktionen; der Graph ist klein und synthetisch, die Kantenform die des Snapshots.
 */
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { buildContext, planCodeLane } from '../src/projections/test-selection-audit.js';
import { basisVon, grundOhneBericht, zeilenAusLauf } from '../scripts/schlupf-aus-ci.mjs';
import { haengeAn } from '../scripts/messung.mjs';
import { INCLUDED as MODEL_TESTS } from '../scripts/model-test-set.mjs';
import type { Graph } from '@sigloch/graph-api-core';
import {
  blackboxBindung,
  crIdsAusNachricht,
  dauerVon,
  laufUrteil,
  leseSchlupfZeilen as leseSchlupfZeilenSync,
  schlupfFreieFolge,
  type VitestLauf,
  schlupfVon,
  type SchlupfZeile,
} from '../src/projections/test-schlupf.js';

const LEER = { total: 0, gebunden: 0, offen: [] };
function zeile(cr: string, at: string, spur: SchlupfZeile['spur'], schlupf: string[] = []): SchlupfZeile {
  return {
    cr, at, code: 'x', spur, ausgewaehlt: 1, ausGraph: 1, gesamt: 2, rot: schlupf, schlupf, schlupfNurGraph: schlupf,
    zusage: { blackbox: LEER, schnittstelle: LEER },
  };
}

describe('Schlupf (CR-GC-718)', () => {
  it('ein roter Test ausserhalb der Auswahl ist Schlupf, getrennt nach Auswahl und Graph-Anteil', () => {
    const r = schlupfVon({ rot: ['tests/a.test.ts', 'tests/b.test.ts'], auswahl: ['tests/a.test.ts'], ausGraph: [] });
    expect(r.schlupf).toEqual(['tests/b.test.ts']);
    expect(r.schlupfNurGraph).toEqual(['tests/a.test.ts', 'tests/b.test.ts']);
    expect(schlupfVon({ rot: [], auswahl: ['tests/a.test.ts'], ausGraph: [] }).schlupf).toEqual([]);
  });

  it('die Folge zaehlt CODE-CRs ohne Schlupf rueckwaerts, VOLL ist neutral, Schlupf bricht ab, ein Schlupf in irgendeinem Lauf eines CR zaehlt', () => {
    const zeilen = [
      zeile('CR-0', '2025-12-31', 'CODE'), // vor dem Schlupf — darf nicht mehr zaehlen
      zeile('CR-1', '2026-01-01', 'CODE', ['tests/x.test.ts']),
      zeile('CR-2', '2026-01-02', 'CODE'),
      zeile('CR-3', '2026-01-03', 'VOLL'),
      zeile('CR-4', '2026-01-04', 'CODE', ['tests/y.test.ts']),
      zeile('CR-4', '2026-01-05', 'CODE'), // Nachlauf nach dem Fix verdeckt den Schlupf NICHT (CR-GC-720)
      zeile('CR-5', '2026-01-06', 'CODE'),
    ];
    expect(schlupfFreieFolge(zeilen)).toBe(1);
    // ohne CR-4 zaehlt die Folge bis zum Schlupf von CR-1: CR-5, CR-2 (CR-3 VOLL neutral)
    expect(schlupfFreieFolge(zeilen.filter((z) => z.cr !== 'CR-4'))).toBe(2);
  });
});

describe('Zeilen aus dem Bestand: Felder des lokalen Volllaufs bleiben lesbar (CR-GC-947)', () => {
  const dist = 'tests/distribution.test.ts';

  it('eine Zeile aus dem Bestand ohne die neuen Felder wird gelesen; die Felder bleiben undefined, nie 0', () => {
    const alt = JSON.stringify(zeile('CR-GC-1', '2026-01-01', 'CODE'));
    const [z] = leseSchlupfZeilenSync(`${alt}\n`);
    expect(z.linkModus).toBeUndefined();
    expect(z.umgebung).toBeUndefined();
    expect(z.dauer).toBeUndefined();
    expect(z.grenzmenge).toBeUndefined();
  });

  it('eine Zeile mit den neuen Feldern wird gelesen; eine Dauer als Text weist sie ab', () => {
    const neu = {
      ...zeile('CR-GC-2', '2026-01-02', 'CODE'), linkModus: true, umgebung: [dist],
      dauer: { auswahlMs: 10, vollMs: 100 },
      grenzmenge: { FUNC: { pflicht: 59, da: 17 }, SCHEMA: { pflicht: 53, da: 12 } },
    };
    expect(leseSchlupfZeilenSync(`${JSON.stringify(neu)}\n`)[0].dauer).toEqual({ auswahlMs: 10, vollMs: 100 });
    expect(() => leseSchlupfZeilenSync(`${JSON.stringify({ ...neu, dauer: { auswahlMs: 'x', vollMs: 1 } })}\n`)).toThrow();
  });

  it('die Folge zaehlt einen CR mit leerem Schlupf und gefuellter umgebung als ohne Schlupf; ein alter Schlupf bleibt Schlupf', () => {
    const mitUmgebung = { ...zeile('CR-2', '2026-01-02', 'CODE'), linkModus: true, umgebung: [dist] };
    const alterSchlupf = zeile('CR-1', '2026-01-01', 'CODE', [dist]);
    expect(schlupfFreieFolge([alterSchlupf, mitUmgebung])).toBe(1);
  });
});

describe('Zusage: Blackbox- und Schnittstellentests gebunden (CR-GC-718)', () => {
  const n = (uid: string, type: string, attributes: Record<string, unknown> = {}) => ({ uid, type, name: uid, description: '', attributes });
  const e = (sourceId: string, edgeType: string, targetId: string) => ({ sourceId, edgeType, targetId, attributes: {} });
  const ref = { testRefs: [{ file: 'tests/x.test.ts' }] };
  const real = { realRef: { file: 'src/x.ts' } };
  const graph = {
    nodes: [
      n('MOD-a', 'MOD'), n('FUNC-top', 'FUNC'), n('FUNC-innen', 'FUNC'),
      n('REQ-mod', 'REQ'), n('REQ-top', 'REQ'), n('REQ-innen', 'REQ'),
      n('TEST-mod', 'TEST', ref), n('TEST-top', 'TEST'), n('TEST-innen', 'TEST'),
      n('FLOW-f', 'FLOW'), n('SCHEMA-ok', 'SCHEMA', real), n('SCHEMA-offen', 'SCHEMA', real), n('FLOW-g', 'FLOW'),
      n('SCHEMA-konzept', 'SCHEMA'),
      n('TEST-vertrag', 'TEST', ref),
    ],
    edges: [
      e('FUNC-top', 'compose', 'FUNC-innen'),
      e('MOD-a', 'satisfy', 'REQ-mod'), e('FUNC-top', 'satisfy', 'REQ-top'), e('FUNC-innen', 'satisfy', 'REQ-innen'),
      e('TEST-mod', 'verify', 'REQ-mod'), e('TEST-top', 'verify', 'REQ-top'), e('TEST-innen', 'verify', 'REQ-innen'),
      e('FLOW-f', 'relation', 'SCHEMA-ok'), e('FLOW-g', 'relation', 'SCHEMA-offen'), e('FLOW-g', 'relation', 'SCHEMA-konzept'),
      e('TEST-vertrag', 'verify', 'SCHEMA-ok'),
    ],
  } as unknown as Graph;

  it('zaehlt Tests an MOD und Wurzel-FUNC, nicht an einer inneren FUNC; ungebundene stehen offen', () => {
    const z = blackboxBindung(graph);
    expect(z.blackbox).toEqual({ total: 2, gebunden: 1, offen: ['TEST-top'] });
  });

  it('jeder realisierte Vertrag an einem FLOW braucht einen gebundenen TEST; ein Konzept-Vertrag zaehlt nicht', () => {
    expect(blackboxBindung(graph).schnittstelle).toEqual({ total: 2, gebunden: 1, offen: ['SCHEMA-offen'] });
  });
});

describe('testauswahl.jsonl (CR-GC-718)', () => {
  it('liest geprueft und weist eine kaputte Zeile laut ab', async () => {
    const { leseSchlupfZeilen } = await import('../src/projections/test-schlupf.js');
    const gut = JSON.stringify(zeile('CR-GC-1', '2026-01-01', 'CODE'));
    expect(leseSchlupfZeilen(`${gut}\n`)).toHaveLength(1);
    expect(() => leseSchlupfZeilen(`${gut}\n{"cr":"x"}\n`)).toThrow();
  });
});

/**
 * CR-GC-854 — das Urteil über einen vitest-Lauf. Befund 2026-10-25: der Mac schlief während
 * `verify:full CR-GC-796`; vitest zeigte `import-code-verb.test.ts` rot, endete nach 46 von 194
 * Dateien mit exit 0, ohne Zusammenfassung und ohne JSON-Bericht — die Spur schrieb „rot 0".
 * Die Fälle mit Bericht fahren ein echtes vitest auf einer Wegwerf-Suite.
 */
describe('Lauf-Urteil: grün nur mit Bericht ohne rote Datei (CR-GC-854)', () => {
  const repoRoot = process.cwd();
  function fahre(dateien: Record<string, string>): VitestLauf & { root: string } {
    const root = mkdtempSync(join(tmpdir(), 'lauf-urteil-'));
    writeFileSync(join(root, 'vitest.config.mjs'), "export default { test: { include: ['*.test.mjs'] } };\n");
    for (const [name, text] of Object.entries(dateien)) writeFileSync(join(root, name), text);
    const bericht = join(root, 'bericht.json');
    const res = spawnSync(
      process.execPath,
      [join(repoRoot, 'node_modules/vitest/vitest.mjs'), 'run', '--root', root, '--reporter=json', `--outputFile.json=${bericht}`],
      { cwd: repoRoot, encoding: 'utf8', env: { ...process.env, VITEST: undefined, VITEST_POOL_ID: undefined, VITEST_WORKER_ID: undefined, NODE_ENV: undefined } },
    );
    const lauf = { status: res.status, signal: res.signal, bericht: existsSync(bericht) ? readFileSync(bericht, 'utf8') : undefined, root, wurzel: root };
    return lauf;
  }
  const rel = (root: string) => (abs: string) => relative(root, abs);
  const OK = "import { it } from 'vitest';\nit('ok', () => {});\n";

  it('ein Test im Timeout ist rot und nennt seine Datei (Positivkontrolle)', () => {
    const lauf = fahre({
      'ok.test.mjs': OK,
      'timeout.test.mjs': "import { it } from 'vitest';\nit('schlaeft', () => new Promise((r) => setTimeout(r, 2000)), 50);\n",
    });
    try {
      expect(lauf.status).toBe(1);
      expect(laufUrteil(lauf)).toEqual({ beleg: true, rot: ['timeout.test.mjs'], gesamt: 2 });
    } finally {
      rmSync(lauf.root, { recursive: true, force: true });
    }
  }, 60_000);

  it('ein Hook im Timeout ist rot, obwohl kein Test fehlschlug', () => {
    const lauf = fahre({
      'hook.test.mjs': "import { it, beforeAll } from 'vitest';\nbeforeAll(() => new Promise((r) => setTimeout(r, 2000)), 50);\nit('nie', () => {});\n",
    });
    try {
      expect(laufUrteil(lauf)).toEqual({ beleg: true, rot: ['hook.test.mjs'], gesamt: 1 });
    } finally {
      rmSync(lauf.root, { recursive: true, force: true });
    }
  }, 60_000);

  it('ein Fehler ausserhalb eines Tests (Unhandled Error) ist rot, auch wenn der Bericht keine rote Datei nennt', () => {
    const lauf = fahre({
      'leck.test.mjs': "import { it } from 'vitest';\nit('leckt', () => { setTimeout(() => { throw new Error('leck'); }, 1); });\nit('wartet', () => new Promise((r) => setTimeout(r, 100)));\n",
    });
    try {
      expect(lauf.status).toBe(1);
      expect(JSON.parse(lauf.bericht!).testResults.every((t: { status: string }) => t.status === 'passed')).toBe(true);
      const urteil = laufUrteil(lauf);
      expect(urteil.beleg).toBe(false);
    } finally {
      rmSync(lauf.root, { recursive: true, force: true });
    }
  }, 60_000);

  it('ein Lauf ohne Bericht ist kein Beleg — auch mit exit 0 (der Lauf CR-GC-796 vom 2026-10-25)', () => {
    const urteil = laufUrteil({ status: 0, signal: null, bericht: undefined, wurzel: '/r' });
    expect(urteil).toEqual({ beleg: false, grund: expect.stringContaining('ohne Bericht') });
    expect(laufUrteil({ status: null, signal: 'SIGTERM', bericht: undefined, wurzel: '/r' }).beleg).toBe(false);
  });

  it('dauerVon summiert die Laufzeit je Testdatei, einmal fuer die Auswahl, einmal fuer alle (CR-GC-947)', () => {
    const lauf = fahre({
      'lang.test.mjs': "import { it } from 'vitest';\nit('lang', () => new Promise((r) => setTimeout(r, 400)));\n",
      'kurz.test.mjs': OK,
    });
    try {
      const d = dauerVon({ bericht: lauf.bericht!, auswahl: ['lang.test.mjs'], relativ: rel(lauf.root) });
      expect(d.auswahlMs).toBeGreaterThanOrEqual(400);
      expect(d.vollMs).toBeGreaterThanOrEqual(d.auswahlMs);
      const keine = dauerVon({ bericht: lauf.bericht!, auswahl: [], relativ: rel(lauf.root) });
      expect(keine.auswahlMs).toBe(0);
      expect(keine.vollMs).toBe(d.vollMs);
    } finally {
      rmSync(lauf.root, { recursive: true, force: true });
    }
  }, 60_000);

  it('ein gruener Lauf mit Bericht ist ein Beleg ohne rote Datei', () => {
    const lauf = fahre({ 'ok.test.mjs': OK });
    try {
      expect(laufUrteil(lauf)).toEqual({ beleg: true, rot: [], gesamt: 1 });
    } finally {
      rmSync(lauf.root, { recursive: true, force: true });
    }
  }, 60_000);
});

describe('CR-GC-1047: Schlupf aus CI-Läufen', () => {
  it('crIdsAusNachricht nimmt jede Kennung einmal, in der Reihenfolge des ersten Auftretens', () => {
    expect(crIdsAusNachricht('feat: x (CR-GC-1044)\n\nauch CR-GC-1045 und CR-GC-1044')).toEqual(['CR-GC-1044', 'CR-GC-1045']);
    expect(crIdsAusNachricht('docs: ohne Kennung')).toEqual([]);
  });

  // Der Bericht ist ein echter vitest-JSON-Lauf dreier Testdateien (Pfade auf den CI-Rechner umgeschrieben).
  // Rot wird je Fall in einer Kopie gesetzt: eine Datei in der Auswahl, eine außerhalb.
  const bericht = readFileSync(join(__dirname, 'fixtures/ci-bericht-vitest.json'), 'utf8');
  const ctx = buildContext(join(__dirname, '..'));
  const ZUSAGE = { blackbox: LEER, schnittstelle: LEER };
  const GEAENDERT = ['src/projections/test-schlupf.ts'];
  const rotSetzen = (text: string, datei: string): string => {
    const j = JSON.parse(text) as { testResults: Array<{ name: string; status: string }> };
    const t = j.testResults.find((r) => r.name.endsWith(`/${datei}`));
    if (!t) throw new Error(`Fixture ohne ${datei}`);
    t.status = 'failed';
    return JSON.stringify(j);
  };
  const lauf = (berichte: string[], erfolg: boolean, nachricht = 'refactor: x (CR-GC-1047)') =>
    zeilenAusLauf({
      ciRun: 4711, at: '2026-12-01T10:00:00Z', code: 'abcd1234', nachricht, erfolg, berichte,
      dateienJeCr: () => GEAENDERT, ctx, zusage: ZUSAGE,
    });

  it('Vorbedingung: die geänderte Datei wählt tests/rc04.erzeuger-parst-loop-projections.test.ts, nicht tests/messung.test.ts', () => {
    const plan = planCodeLane({ changedFiles: GEAENDERT, ctx });
    expect(plan.lane).toBe('CODE');
    expect(plan.files).toContain('tests/rc04.erzeuger-parst-loop-projections.test.ts');
    expect(plan.files).not.toContain('tests/messung.test.ts');
  });

  it('grüner Lauf: eine Zeile je CR, die SchlupfZeileSchema parst, Herkunft ciRun, kein Schlupf', () => {
    const r = lauf([bericht], true);
    if (!r.beleg) throw new Error(r.grund);
    expect(r.zeilen).toHaveLength(1);
    expect(r.zeilen[0]).toMatchObject({ cr: 'CR-GC-1047', ciRun: 4711, spur: 'CODE', rot: [], schlupf: [] });
    expect(r.zeilen[0].gesamt).toBe(3);
    expect(() => leseSchlupfZeilenSync(JSON.stringify(r.zeilen[0]) + '\n')).not.toThrow();
  });

  it('ein roter Test innerhalb der Auswahl ist kein Schlupf', () => {
    const r = lauf([rotSetzen(bericht, 'tests/rc04.erzeuger-parst-loop-projections.test.ts')], false);
    if (!r.beleg) throw new Error(r.grund);
    expect(r.zeilen[0].rot).toEqual(['tests/rc04.erzeuger-parst-loop-projections.test.ts']);
    expect(r.zeilen[0].schlupf).toEqual([]);
  });

  it('ein roter Test außerhalb der Auswahl ist Schlupf', () => {
    const r = lauf([rotSetzen(bericht, 'tests/messung.test.ts')], false);
    if (!r.beleg) throw new Error(r.grund);
    expect(r.zeilen[0].schlupf).toEqual(['tests/messung.test.ts']);
  });

  it('zwei Hälften werden zusammengelegt: Schlupf der zweiten Hälfte zählt', () => {
    const j = JSON.parse(bericht) as { testResults: Array<{ name: string }> };
    const messung = (t: { name: string }): boolean => t.name.endsWith('/tests/messung.test.ts');
    const a = JSON.stringify({ testResults: j.testResults.filter((t) => !messung(t)) });
    const b = rotSetzen(JSON.stringify({ testResults: j.testResults.filter(messung) }), 'tests/messung.test.ts');
    const r = lauf([a, b], false);
    if (!r.beleg) throw new Error(r.grund);
    expect(r.zeilen[0].gesamt).toBe(3);
    expect(r.zeilen[0].schlupf).toEqual(['tests/messung.test.ts']);
  });

  it('ein Push mit mehreren CRs: je CR eine Zeile', () => {
    const r = lauf([bericht], true, 'fix: a (CR-GC-1041)\n\nfeat: b (CR-GC-1042)\n\ndocs: CR-GC-1042 geschlossen');
    if (!r.beleg) throw new Error(r.grund);
    expect(r.zeilen.map((z) => z.cr)).toEqual(['CR-GC-1041', 'CR-GC-1042']);
  });

  it('basisVon: der Lauf davor mit Urteil; abgebrochene Läufe zählen nicht, ohne Vorgänger keine Basis', () => {
    const laeufe = [
      { headSha: 'c', conclusion: 'success' },
      { headSha: 'b', conclusion: 'cancelled' },
      { headSha: 'a', conclusion: 'failure' },
    ];
    expect(basisVon(laeufe, 0)).toBe('a');
    expect(basisVon(laeufe, 2)).toBeUndefined();
  });

  it('kein Beleg: roter Lauf ohne rote Datei, und eine Nachricht ohne CR-Kennung', () => {
    const rot = lauf([bericht], false);
    expect(rot.beleg).toBe(false);
    const ohne = lauf([bericht], true, 'chore: nichts');
    expect(ohne.beleg).toBe(false);
  });

  it('CR-GC-1127: dieselbe Auswahl wie verify:code --plan am selben Stand', () => {
    const wurzel = join(__dirname, '..');
    const cli = spawnSync(process.execPath, ['scripts/verify-code.mjs', '--plan', ...GEAENDERT], { cwd: wurzel, encoding: 'utf8' });
    const n = /Spur: CODE — (\d+) von (\d+) Testdateien/.exec(`${cli.stdout}${cli.stderr}`);
    if (!n) throw new Error(`verify:code --plan ohne Spur-Zeile: ${cli.stdout}${cli.stderr}`);
    const r = zeilenAusLauf({
      ciRun: 4711, at: '2026-12-01T10:00:00Z', code: 'abcd1234', nachricht: 'x (CR-GC-1127)', erfolg: true, berichte: [bericht],
      dateienJeCr: () => GEAENDERT, ctx, zusage: ZUSAGE, modelTests: MODEL_TESTS,
    });
    if (!r.beleg) throw new Error(r.grund);
    expect(r.zeilen[0].spur).toBe('CODE');
    expect(r.zeilen[0].ausgewaehlt).toBe(Number(n[1]));
  }, 60_000);

  it('CR-GC-1262: eine reine Doku-Änderung bucht die Dauer des Modellsatzes, nicht des vollen Laufs', () => {
    const modell = 'tests/messung.test.ts';
    const r = zeilenAusLauf({
      ciRun: 4713, at: '2027-01-01T10:00:00Z', code: 'abcd1234', nachricht: 'docs: x (CR-GC-1262)', erfolg: true, berichte: [bericht],
      dateienJeCr: () => ['docs/konzept.md'], ctx, zusage: ZUSAGE, modelTests: [modell],
    });
    if (!r.beleg) throw new Error(r.grund);
    const einzeln = dauerVon({ bericht, auswahl: [modell], relativ: (f) => f.slice(f.indexOf('/tests/') + 1) });
    expect(einzeln.auswahlMs).toBeLessThan(einzeln.vollMs);
    expect(r.zeilen[0]).toMatchObject({ spur: 'KEINE', ausgewaehlt: 1, gesamt: 3, schlupf: [], dauer: einzeln });
  });

  it('CR-GC-1127: Lauf ohne Testbericht ergibt je CR eine Zeile der Spur KEINE mit Grund', () => {
    const r = zeilenAusLauf({
      ciRun: 4712, at: '2026-12-05T10:00:00Z', code: 'abcd1234', nachricht: 'fix: a (CR-GC-1041)\n\nfeat: b (CR-GC-1042)', erfolg: false,
      berichte: [], ohneTestGrund: 'Schritt Type-check scheiterte', dateienJeCr: () => GEAENDERT, ctx, zusage: ZUSAGE,
    });
    if (!r.beleg) throw new Error(r.grund);
    expect(r.zeilen.map((z) => z.cr)).toEqual(['CR-GC-1041', 'CR-GC-1042']);
    expect(r.zeilen[0]).toMatchObject({ spur: 'KEINE', grund: 'Schritt Type-check scheiterte', ciRun: 4712, gesamt: 0, rot: [], schlupf: [] });
    expect(() => leseSchlupfZeilenSync(JSON.stringify(r.zeilen[0]) + '\n')).not.toThrow();
  });

  it('CR-GC-1127: ohne Bericht und ohne Grund keine Zeile mit erfundenem Inhalt', () => {
    expect(() => lauf([], false)).toThrow(/Bericht/);
  });

  it('CR-GC-1127: grundOhneBericht nennt den gescheiterten Schritt aus der Job-Liste, sonst „nicht ermittelt"', () => {
    const jobs = { jobs: [{ name: 'build-test (1/2)', steps: [{ name: 'Type-check', conclusion: 'failure' }, { name: 'Build', conclusion: 'skipped' }] }] };
    expect(grundOhneBericht(jobs)).toBe('Lauf ohne Testbericht: Schritt „Type-check" in „build-test (1/2)" scheiterte');
    expect(grundOhneBericht({ jobs: [] })).toBe('Lauf ohne Testbericht: gescheiterter Schritt nicht ermittelt');
  });
});

describe('CR-GC-1127: npm run messung sammelt die Zeilen der CI-Läufe ein', () => {
  const jsonl = (ciRun: number, crs: string[]) =>
    crs.map((cr) => JSON.stringify({ ...zeile(cr, '2026-12-13T10:00:00Z', 'CODE'), ciRun })).join('\n') + '\n';
  const mitDatei = (inhalt: string, f: (pfad: string) => void): void => {
    const dir = mkdtempSync(join(tmpdir(), 'einsammeln-'));
    try {
      const pfad = join(dir, 'testauswahl.jsonl');
      writeFileSync(pfad, inhalt);
      f(pfad);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };

  it('hängt genau die Zeilen der noch nicht erfassten Läufe an; ein zweiter Lauf hängt nichts an', () => {
    mitDatei(jsonl(1, ['CR-GC-1']), (pfad) => {
      const artefakte = [
        { ciRun: 1, text: jsonl(1, ['CR-GC-1']) },
        { ciRun: 2, text: jsonl(2, ['CR-GC-2', 'CR-GC-3']) },
      ];
      const erst = haengeAn(pfad, artefakte);
      expect(erst.neu).toEqual([2]);
      expect(leseSchlupfZeilenSync(readFileSync(pfad, 'utf8')).map((z) => z.cr)).toEqual(['CR-GC-1', 'CR-GC-2', 'CR-GC-3']);
      const zweit = haengeAn(pfad, artefakte);
      expect(zweit.neu).toEqual([]);
      expect(leseSchlupfZeilenSync(readFileSync(pfad, 'utf8'))).toHaveLength(3);
    });
  });

  it('ein Lauf ohne Artefakt steht mit Grund in der Meldung und wird nicht erfunden', () => {
    mitDatei(jsonl(1, ['CR-GC-1']), (pfad) => {
      const r = haengeAn(pfad, [{ ciRun: 7, text: null, grund: 'kein Artefakt schlupf-zeilen' }]);
      expect(r.neu).toEqual([]);
      expect(r.uebersprungen).toEqual([{ ciRun: 7, grund: 'kein Artefakt schlupf-zeilen' }]);
      expect(leseSchlupfZeilenSync(readFileSync(pfad, 'utf8'))).toHaveLength(1);
    });
  });

  it('ein Artefakt mit fremder Lauf-ID oder kaputter Zeile bricht laut ab und ändert die Datei nicht', () => {
    mitDatei(jsonl(1, ['CR-GC-1']), (pfad) => {
      const vorher = readFileSync(pfad, 'utf8');
      expect(() => haengeAn(pfad, [{ ciRun: 5, text: jsonl(6, ['CR-GC-9']) }])).toThrow(/5/);
      expect(() => haengeAn(pfad, [{ ciRun: 5, text: '{"cr":"x"}\n' }])).toThrow();
      expect(readFileSync(pfad, 'utf8')).toBe(vorher);
    });
  });

  it('die Datei ohne Schlusszeilenumbruch bekommt einen, bevor angehängt wird', () => {
    mitDatei(jsonl(1, ['CR-GC-1']).trimEnd(), (pfad) => {
      haengeAn(pfad, [{ ciRun: 2, text: jsonl(2, ['CR-GC-2']) }]);
      expect(leseSchlupfZeilenSync(readFileSync(pfad, 'utf8'))).toHaveLength(2);
    });
  });
});
