/**
 * TEST-vorgaben-verb (CR-GC-1274): geänderte Vorgaben brauchen eine Zeile im CR. Welche Zeile zählt, welcher
 * Stand verglichen wird (Arbeitsbaum, Vorgemerktes, jeder Commit des Pushs) und dass Hook und CI das Verb führen.
 * Die Fälle T01 bis T15 trägt der Katalog (TEST-rahmen-katalog).
 *
 * @author andreas@siglochconsulting
 */
import { spawnSync } from 'node:child_process';
import { chmodSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { vorgabenAmRepo } from '../src/surface/vorgaben-verb.js';
import { CR_DATEI, ohneGitUmgebung, TESTDATEI, VERTRAGSTEST, vorgabenRepo, type VorgabenRepo } from './fixtures/vorgaben-repo.js';

const WURZEL = join(import.meta.dirname, '..');
const MARKE = 'marke.txt';
const RECHNET = `${TESTDATEI} › rechnet`;
let r: VorgabenRepo;
beforeEach(() => (r = vorgabenRepo()));
afterEach(() => r.ende());

const befunde = (stand: 'arbeitsbaum' | 'index' = 'arbeitsbaum') => vorgabenAmRepo({ repoRoot: r.ordner, stand }).befunde;
const stellen = (stand: 'arbeitsbaum' | 'index' = 'arbeitsbaum') => befunde(stand).map((b) => b.stelle);
const verb = (...argumente: string[]) =>
  spawnSync(process.execPath, [join(WURZEL, 'dist', 'cli.js'), 'rahmen', '--nur-vorgaben', ...argumente], { cwd: r.ordner, encoding: 'utf8', env: ohneGitUmgebung() });
const schwaeche = () => r.ersetze('toEqual(2)', 'toBeDefined()');

describe('TEST-vorgaben-verb: was frei ist', () => {
  it('ohne Änderung', () => expect(befunde()).toEqual([]));

  it('K0: Kommentarzeile in der Testdatei', () => {
    r.ersetze("  it('rechnet'", "  // Kommentar\n  it('rechnet'");
    expect(befunde()).toEqual([]);
  });

  it('K2: neuer Testfall und neue Erwartung', () => {
    r.ersetze('    expect(r).not.toBeNull();', '    expect(r).not.toBeNull();\n    expect(r).toBeGreaterThan(1);');
    r.ersetze("  it('wirft bei null'", "  it('neu', () => {\n    expect(tun({ n: 3 })).toEqual(4);\n  });\n  it('wirft bei null'");
    expect(befunde()).toEqual([]);
  });

  it('geänderter Aufruf bei gleicher Erwartung', () => {
    r.ersetze('const r = tun({ n: 1 });', "const ergebnis = tun({ n: 1, art: 'neu' });\n    const r = ergebnis;");
    r.ersetze('tun({ n: 0 })).toThrow', 'tun({ n: 0 }, true)).toThrow');
    expect(befunde()).toEqual([]);
  });

  it('neue Anforderung, Testergebnis und neue Bindung', () => {
    r.modell((m) => {
      m.elements.push({ id: 'REQ-neu', type: 'REQ', name: 'neu', description: 'Neu. [erlaubt netz]' });
      const test = m.elements.find((e) => e.id === 'TEST-tun')!;
      test.testRefs = [
        ...(test.testRefs as object[]).map((b) => ({ ...b, result: 'passed', ranAt: '2027-01-02T00:00:00.000Z' })),
        { file: 'tests/mehr.test.ts', tool: 'vitest', level: 'unit' },
      ];
    });
    expect(befunde()).toEqual([]);
  });
});

describe('TEST-vorgaben-verb: die Meldung im CR', () => {
  it('ohne CR-Datei ist eine geänderte Vorgabe rot und sagt, wohin die Zeile gehört', () => {
    schwaeche();
    expect(befunde().map((b) => [b.stelle, b.text])).toEqual([[RECHNET, expect.stringMatching(/keine CR-Datei.*Geänderte Vorgaben/)]]);
  });

  it('eine Zeile ohne passende Änderung ist rot', () => {
    r.melde([RECHNET]);
    expect(befunde().map((b) => [b.stelle, b.text])).toEqual([[RECHNET, expect.stringContaining('keine passende Änderung')]]);
  });

  it('eine Zeile ohne Grund zählt nicht', () => {
    schwaeche();
    r.schreibe(CR_DATEI, `## Geänderte Vorgaben\n\n- ${RECHNET}:\n`);
    expect(befunde().map((b) => [b.stelle, b.text])).toEqual([[RECHNET, expect.any(String)]]);
  });

  it('eine Zeile aus einem früheren Commit zählt nicht, auch nach dem Verschieben nach done', () => {
    r.melde([RECHNET]);
    r.git('add', '-A');
    r.git('commit', '-q', '-m', 'alte Zeile');
    schwaeche();
    r.loesche(CR_DATEI);
    r.melde([RECHNET], 'docs/cr/done/CR-X-1.md');
    expect(stellen()).toEqual([RECHNET]);
  });

  it('verglichen wird im Hook das Vorgemerkte, nicht der Arbeitsbaum', () => {
    schwaeche();
    expect(stellen('index')).toEqual([]);
    r.git('add', TESTDATEI);
    r.melde([RECHNET]);
    expect(stellen('index')).toEqual([RECHNET]);
    expect(stellen()).toEqual([]);
    r.git('add', CR_DATEI);
    expect(befunde('index')).toEqual([]);
  });

  it('außerhalb von git steht sichtbar, dass nichts verglichen wurde', () => {
    rmSync(join(r.ordner, '.git'), { recursive: true, force: true });
    schwaeche();
    expect(vorgabenAmRepo({ repoRoot: r.ordner, stand: 'arbeitsbaum' })).toMatchObject({ befunde: [], nichtVerglichen: expect.stringContaining('git') });
    const lauf = verb();
    expect(lauf.status, lauf.stderr).toBe(0);
    expect(lauf.stderr).toContain('Vorgaben nicht verglichen');
  }, 60_000);
});

describe('TEST-vorgaben-verb: jeder Commit des Pushs (CI)', () => {
  const commit = (botschaft: string) => {
    r.git('add', '-A');
    r.git('commit', '-q', '-m', botschaft);
    return r.git('rev-parse', 'HEAD');
  };
  const seit = (rev: string) => verb('--seit', rev, '--ab-datei', MARKE);

  it('nennt den Commit ohne Meldung; ein späterer Commit heilt ihn nicht', () => {
    r.schreibe(MARKE, 'x');
    const basis = commit('marke');
    schwaeche();
    const ohne = commit('geschwächt');
    r.melde([RECHNET]);
    commit('Meldung nachgereicht');
    const lauf = seit(basis);
    expect(lauf.status, lauf.stderr).toBe(1);
    expect(lauf.stderr).toContain(`${ohne.slice(0, 8)} vorgabe ${RECHNET}`);
  }, 60_000);

  it('ein Commit aus der Zeit vor der Prüfung wird nicht rot', () => {
    const basis = r.git('rev-parse', 'HEAD');
    schwaeche();
    commit('vor der Prüfung');
    r.schreibe(MARKE, 'x');
    commit('die Prüfung kommt');
    const lauf = seit(basis);
    expect(lauf.status, lauf.stderr).toBe(0);
  }, 60_000);

  it('ein fehlender Stand ist ein Fehler', () => {
    for (const rev of ['0'.repeat(40), 'deadbeef'.repeat(5)]) {
      const lauf = seit(rev);
      expect(lauf.status, lauf.stderr).toBe(1);
      expect(lauf.stderr).toContain(rev);
    }
  }, 60_000);

  it('ein Merge wird gegen den ersten Vorgänger geprüft; seine schon gemeldeten Zeilen sind kein Fehler', () => {
    r.schreibe(MARKE, 'x');
    const basis = commit('marke');
    const haupt = r.git('rev-parse', '--abbrev-ref', 'HEAD');
    r.git('checkout', '-q', '-b', 'strang');
    schwaeche();
    r.melde([RECHNET]);
    commit('gemeldet');
    r.git('checkout', '-q', haupt);
    r.schreibe('daneben.txt', 'x');
    commit('daneben');
    r.git('merge', '-q', '--no-ff', '-m', 'merge', 'strang');
    const lauf = seit(basis);
    expect(lauf.status, lauf.stderr).toBe(0);
  }, 60_000);
});

describe('TEST-vorgaben-verb: Hook und CI', () => {
  const einhaengen = () => {
    r.schreibe('scripts/githooks/pre-commit', readFileSync(join(WURZEL, 'scripts', 'githooks', 'pre-commit'), 'utf8'));
    chmodSync(join(r.ordner, 'scripts', 'githooks', 'pre-commit'), 0o755);
    r.schreibe('package.json', JSON.stringify({ type: 'module' }));
    r.schreibe('dist/cli.js', `import ${JSON.stringify(pathToFileURL(join(WURZEL, 'dist', 'cli.js')).href)};\n`);
    // Die Prüfung der .ts-Dateien (CR-GC-848) gehört nicht zu diesem Test.
    r.schreibe('dist/kernel/call-edges.js', '');
    r.schreibe('scripts/commit-pruefung.mjs', '');
    r.git('config', 'core.hooksPath', 'scripts/githooks');
  };
  const commit = () =>
    spawnSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-q', '-m', 'x'], {
      cwd: r.ordner,
      encoding: 'utf8',
      env: { ...ohneGitUmgebung(), VERIFY_MODEL_CMD: 'true' },
    });

  it.each<[string, () => void, string, string]>([
    ['Testdatei', schwaeche, TESTDATEI, RECHNET],
    ['Vertragstest', () => r.ersetze('toBe(false)', 'toBeDefined()', VERTRAGSTEST), VERTRAGSTEST, 'SCHEMA-wert'],
    ['Anforderung', () => r.modell((m) => (m.elements.find((e) => e.id === 'REQ-tun')!.description = 'Tun.')), 'docs/graph', 'REQ-tun'],
  ])('ein Commit mit geänderter %s ohne Meldung bricht ab, mit Meldung läuft er', (_art, aendern, datei, stelle) => {
    einhaengen();
    aendern();
    r.git('add', datei);
    const ohne = commit();
    expect(ohne.stderr).toContain(`vorgabe ${stelle}`);
    expect(ohne.status).toBe(1);
    r.melde([stelle]);
    r.git('add', CR_DATEI);
    const mit = commit();
    expect(mit.stderr).not.toContain('vorgabe ');
    expect(mit.status, mit.stderr).toBe(0);
  }, 60_000);

  it('die CI vergleicht jeden Commit des Pushs', () => {
    const ci = readFileSync(join(WURZEL, '.github', 'workflows', 'ci.yml'), 'utf8');
    expect(ci).toMatch(/node dist\/cli\.js rahmen --nur-vorgaben --seit .*--ab-datei src\/projections\/vorgaben\.ts/);
    expect(ci).toContain('github.event.before');
    expect(ci).toContain('github.event.pull_request.base.sha');
  });
});
