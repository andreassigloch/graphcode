/**
 * CR-GC-741 / CR-GC-1126 — T-E2 als S1-Messung: Jobs aus der CR-Historie, Whitebox (graph_impact Tiefe 1) gegen die
 * tatsächlich geänderten Knoten außerhalb des Umfangs. Reine Teile an gestellten Graphen; die Mechanik einmal echt an
 * der Kalibrier-Fixture (13 Knoten, Wegwerf-Store).
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { aenderungen, jobAusCommit, jobErgebnis, urteil, jobsAusHistorie, messeJob, ursachen, varianten, KALIBRIERUNG, W_ZU_G_MAX } from '../scripts/whitebox-messung.mjs';

const el = (id: string, type: string, extra: object = {}) => ({ id, type, name: id, description: '', ...extra });
const ref = (extra: object = {}) => ({ file: 'tests/t.test.ts', tool: 'vitest', level: 'unit', result: 'passed', ranAt: '2026-12-01T00:00:00.000Z', ...extra });
const tr = (source: string, target: string, type: string) => ({ source, target, type });
const vorher = {
  elements: [
    el('CR-x', 'CR', { status: 'open' }), el('CR-fremd', 'CR', { status: 'open' }), el('MS-1', 'MS'),
    el('FUNC-a', 'FUNC'), el('FUNC-b', 'FUNC'), el('FUNC-n', 'FUNC'), el('REQ-r', 'REQ'), el('MOD-m', 'MOD'), el('REQ-anh', 'REQ'),
    el('TEST-stempel', 'TEST', { testRefs: [ref()] }), el('TEST-fall', 'TEST', { testRefs: [ref()] }), el('TEST-zahl', 'TEST', { testRefs: [ref()] }),
  ],
  traces: [
    tr('CR-x', 'FUNC-a', 'relation'), tr('CR-x', 'REQ-r', 'relation'), tr('CR-fremd', 'FUNC-b', 'relation'), tr('MS-1', 'FUNC-b', 'relation'),
    tr('FUNC-n', 'FUNC-b', 'io'), tr('FUNC-a', 'MOD-m', 'allocate'),
  ],
};
// Der Commit: FUNC-a bekommt eine Bindung (Inhalt), FUNC-b fällt (FUNC-n, CR-fremd und MS-1 verlieren die Kante),
// TEST-neu kommt und hängt sich an REQ-anh (nur neue Kante, Inhalt gleich), die Testspur schreibt Laufstempel,
// TEST-fall ändert einen Fall, TEST-zahl bekommt einen zweiten Eintrag. CR-x nennt seinen Umfang erst jetzt
// (FUNC-a, REQ-r, MOD-m).
const nachher = {
  elements: [
    el('CR-x', 'CR', { status: 'done' }), el('CR-fremd', 'CR', { status: 'open' }), el('MS-1', 'MS'),
    el('FUNC-a', 'FUNC', { realRef: { file: 'src/a.ts' } }), el('FUNC-n', 'FUNC'), el('REQ-r', 'REQ'), el('MOD-m', 'MOD'), el('REQ-anh', 'REQ'),
    el('TEST-neu', 'TEST'),
    el('TEST-stempel', 'TEST', { testRefs: [ref({ result: 'failed', ranAt: '2026-12-12T00:00:00.000Z' })] }),
    el('TEST-fall', 'TEST', { testRefs: [ref({ case: 'neuer Fall', ranAt: '2026-12-12T00:00:00.000Z' })] }),
    el('TEST-zahl', 'TEST', { testRefs: [ref(), ref({ file: 'tests/u.test.ts' })] }),
  ],
  traces: [
    tr('CR-x', 'FUNC-a', 'relation'), tr('CR-x', 'REQ-r', 'relation'), tr('CR-x', 'MOD-m', 'relation'),
    tr('FUNC-a', 'MOD-m', 'allocate'), tr('TEST-neu', 'REQ-anh', 'verify'),
  ],
};

describe('whitebox-messung: Job aus einem CR-Commit', () => {
  it('Punkt 1: ein Commit, der in testRefs nur ranAt oder result schreibt, ändert den Knoten nicht; jede andere testRefs-Änderung schon', () => {
    const d = aenderungen(vorher, nachher);
    expect(d.geaendert).not.toContain('TEST-stempel');
    expect(d.geaendert).toContain('TEST-fall');
    expect(d.geaendert).toContain('TEST-zahl');
    const stufe = { ...nachher, elements: nachher.elements.map((e) => (e.id === 'TEST-stempel' ? { ...e, testRefs: [ref({ level: 'integration' })] } : e)) };
    expect(aenderungen(vorher, stufe).geaendert).toContain('TEST-stempel');
  });

  it('Punkt 2: CR- und MS-Knoten sind nie geändert, und ihre Kanten machen keinen anderen Knoten zum Treffer', () => {
    const d = aenderungen(vorher, nachher);
    for (const id of ['CR-x', 'CR-fremd', 'MS-1']) for (const liste of [d.geaendert, d.entfernt, d.kanteVerloren, d.angehaengt]) expect(liste).not.toContain(id);
    // FUNC-b hing an CR-fremd und MS-1: ohne deren Kanten bleibt nur FUNC-n als Nachbar mit verlorener Kante
    expect(d.kanteVerloren).toEqual(['FUNC-n']);
    // MOD-m bekommt nur eine CR-Kante dazu: kein Anhängepunkt
    expect(d.angehaengt).toEqual(['REQ-anh']);
  });

  it('Punkt 6: ein bestehender Knoten mit gleichem Inhalt, der nur neue Kanten bekommt, ist ein Anhängepunkt und kein geänderter', () => {
    const d = aenderungen(vorher, nachher);
    expect(d.angehaengt).toEqual(['REQ-anh']);
    expect(d.geaendert).not.toContain('REQ-anh');
    expect(d.hinzu).toEqual(['TEST-neu']);
    expect(d.entfernt).toEqual(['FUNC-b']);
  });

  it('Punkte 2, 3, 5: Seeds sind der Umfang nach dem Commit plus die entfernten Knoten; geändert zählt Inhalt, entfernt und verlorene Kante', () => {
    const j = jobAusCommit('CR-x', vorher, nachher, 'abcdef0123456789');
    expect(j.seeds).toEqual(['FUNC-a', 'REQ-r', 'MOD-m', 'FUNC-b']);
    expect(j.geaendert).toEqual(['FUNC-a', 'TEST-fall', 'TEST-zahl', 'FUNC-b', 'FUNC-n']);
    expect(j.angehaengt).toEqual(['REQ-anh']);
    expect(j.hinzu).toBe(1);
    expect(j.fixture.graph).toBe(vorher);
    expect(j.titel).toBe('CR-x @ abcdef0');
  });

  const job = { name: 'J', seeds: ['FUNC-a'], geaendert: ['FUNC-a', 'FUNC-b', 'FUNC-c'], angehaengt: ['REQ-1', 'REQ-2'] };
  const vorhanden = new Set(['FUNC-a', 'FUNC-b', 'FUNC-c', 'REQ-1', 'REQ-2']);

  it('Punkt 4 und 5: die Whitebox ist die Menge aus graph_impact; graph_context und die Vereinigung stehen als Zahl daneben; der Umfang zählt nicht als Treffer', () => {
    const e = jobErgebnis(job, { G: 100, impact: new Set(['FUNC-a', 'FUNC-b', 'FUNC-c']), context: new Set(['FUNC-a', 'FUNC-b']), vorhanden });
    expect(e.geaendert).toMatchObject({ total: 3, umfang: 1, ausserhalb: 2, ausserhalbInW: 2, fehltInW: [], ausserhalbInC: 1, ausserhalbInV: 2 });
    expect([e.W, e.C, e.V, e.wZuG]).toEqual([3, 2, 3, 0.03]);
    expect(e.bestanden).toBe(true);
    // graph_context allein macht den Job nicht grün: das Urteil liest nur graph_impact
    const nurC = jobErgebnis(job, { G: 100, impact: new Set(['FUNC-a']), context: new Set(['FUNC-a', 'FUNC-b', 'FUNC-c']), vorhanden });
    expect(nurC.geaendert.fehltInW).toEqual(['FUNC-b', 'FUNC-c']);
    expect(nurC.bestanden).toBe(false);
    // ein Job ohne geänderten Knoten außerhalb des Umfangs besteht, wenn die Größe hält; über der Schwelle nicht
    const nurUmfang = { ...job, geaendert: ['FUNC-a'] };
    expect(jobErgebnis(nurUmfang, { G: 100, impact: new Set(['FUNC-a']), context: new Set(), vorhanden }).bestanden).toBe(true);
    expect(jobErgebnis(nurUmfang, { G: 10, impact: new Set(['FUNC-a']), context: new Set(), vorhanden }).bestanden).toBe(false);
    expect(W_ZU_G_MAX).toBe(0.05);
  });

  it('Punkt 6: die Zahl der Anhängepunkte steht je Job im Ergebnis, außerhalb der Whitebox getrennt, ohne Urteil; fehlende uids sind kein Grün', () => {
    const e = jobErgebnis(job, { G: 100, impact: new Set(['FUNC-a', 'REQ-1']), context: new Set(['FUNC-a']), vorhanden });
    expect(e.angehaengt).toEqual({ total: 2, ausserhalbW: 1 });
    expect(jobErgebnis({ ...job, geaendert: ['FUNC-a', 'FUNC-x'] }, { G: 100, impact: new Set(['FUNC-a', 'FUNC-x']), context: new Set(), vorhanden }).bestanden).toBe(false);
  });

  it('urteil: Größe und Anhängepunkte je CR in der Zeile; die Kalibrierung wird genannt, nicht beurteilt; ein fehlender Knoten macht alles nicht erhoben', () => {
    const ergebnis = (name: string, extra: object = {}) => ({
      job: name, kalibrierung: false, G: 100, seeds: 1, W: 3, C: 2, V: 4, wZuG: 0.03, fehlt: [], bestanden: true,
      geaendert: { total: 3, umfang: 1, ausserhalb: 2, ausserhalbInW: 2, fehltInW: [], ausserhalbInC: 1, ausserhalbInV: 2 },
      angehaengt: { total: 5, ausserhalbW: 4 }, ...extra,
    });
    const kal = ergebnis('J1', { kalibrierung: true });
    const ok = ergebnis('CR-1');
    const nein = ergebnis('CR-2', { bestanden: false });
    expect(urteil([kal]).urteil).toBe('nicht erhoben');
    const u = urteil([kal, ok]);
    expect(u.urteil).toBe('bestanden');
    expect(u.wert).toContain('1/1 Jobs: CR-1: Umfang 1, außerhalb 2/2 in W (graph_impact), 1/2 in C (graph_context), 2/2 in W+C');
    expect(u.wert).toContain('|W| 3 (0.03 des Modells), |C| 2, |W+C| 4; Anhängepunkte 5, davon 4 außerhalb W');
    expect(u.wert).toContain('Kalibrierung J1');
    expect(urteil([ok, nein]).urteil).toBe('nicht bestanden');
    expect(urteil([ok, { ...nein, fehlt: ['FUNC-x'] }]).urteil).toBe('nicht erhoben');
  });
});

/**
 * CR-GC-1269 — je verfehltem Knoten die Ursache: der kürzeste Weg vom Umfang mit Kantenart und Richtung.
 */
describe('whitebox-messung: Ursache je verfehltem Knoten', () => {
  const knoten = (uid: string, type: string) => ({ uid, type });
  const kante = (sourceId: string, edgeType: string, targetId: string) => ({ sourceId, targetId, edgeType });
  const graph = {
    nodes: [
      knoten('FUNC-s', 'FUNC'), knoten('FLOW-aus', 'FLOW'), knoten('SCHEMA-aus', 'SCHEMA'), knoten('FLOW-ein', 'FLOW'), knoten('SCHEMA-ein', 'SCHEMA'),
      knoten('FUNC-w', 'FUNC'), knoten('FLOW-w', 'FLOW'), knoten('REQ-fern', 'REQ'), knoten('CR-x', 'CR'), knoten('FUNC-ueber-cr', 'FUNC'),
    ],
    edges: [
      kante('FUNC-s', 'io', 'FLOW-aus'), kante('FLOW-aus', 'relation', 'SCHEMA-aus'),
      kante('FLOW-ein', 'io', 'FUNC-s'), kante('FLOW-ein', 'relation', 'SCHEMA-ein'),
      kante('FUNC-w', 'compose', 'FUNC-s'), kante('FUNC-w', 'io', 'FLOW-w'),
      kante('CR-x', 'relation', 'FUNC-s'), kante('CR-x', 'relation', 'FUNC-ueber-cr'),
    ],
  };

  it('Ursache: ausgehende Kante, Tiefe über 1, nach dem Schnitt neu angelegt oder kein Weg; CR-Knoten tragen keinen Weg', () => {
    const u = ursachen(graph, ['FUNC-s'], ['FLOW-aus', 'SCHEMA-aus', 'SCHEMA-ein', 'FUNC-neu', 'REQ-fern', 'FUNC-ueber-cr', 'FUNC-w']);
    expect(u.map((x: { uid: string; ursache: string }) => [x.uid, x.ursache])).toEqual([
      ['FLOW-aus', 'ausgehende Kante'], ['SCHEMA-aus', 'Tiefe über 1'], ['SCHEMA-ein', 'Tiefe über 1'],
      ['FUNC-neu', 'nach dem Schnitt neu angelegt'], ['REQ-fern', 'kein Weg'], ['FUNC-ueber-cr', 'kein Weg'], ['FUNC-w', 'in Reichweite'],
    ]);
    expect(u[0].muster).toBe('FUNC -io-> FLOW');
    expect(u[1].muster).toBe('FUNC -io-> FLOW -relation-> SCHEMA');
    expect(u[2].muster).toBe('FUNC <-io- FLOW -relation-> SCHEMA');
    expect(u[1].weg).toBe('FUNC-s -io-> FLOW-aus -relation-> SCHEMA-aus');
  });

  it('Varianten: die Ausgangsflüsse der Umfangsfunktionen mit ihren Schemas, nicht die der Nachbarn', () => {
    const v = varianten(graph, ['FUNC-s'], new Set(['FUNC-s', 'FLOW-ein', 'FUNC-w']));
    expect([...v.ausgang].sort()).toEqual(['FLOW-aus', 'SCHEMA-aus']);
    expect([...v.ausgangUndSchemas].sort()).toEqual(['FLOW-aus', 'SCHEMA-aus', 'SCHEMA-ein']);
    expect([...v.alleGeoeffneten].sort()).toEqual(['FLOW-aus', 'FLOW-w', 'SCHEMA-aus', 'SCHEMA-ein']);
    // Vertrag des Umfangs: Flüsse beider Richtungen mit Schema; bei einem Modul die zugeordneten Funktionen
    const mitModul = { nodes: [...graph.nodes, knoten('MOD-m', 'MOD')], edges: [...graph.edges, kante('FUNC-s', 'allocate', 'MOD-m')] };
    for (const umfang of ['FUNC-s', 'MOD-m']) {
      expect([...varianten(mitModul, [umfang], new Set([umfang])).vertragDesUmfangs].sort()).toEqual(['FLOW-aus', 'FLOW-ein', 'SCHEMA-aus', 'SCHEMA-ein']);
    }
    expect([...varianten(graph, ['FLOW-ein'], new Set()).vertragDesUmfangs]).toEqual(['SCHEMA-ein']);
  });
});

/**
 * Eine kleine Historie im Wegwerf-Repo statt der des Repos (CR-GC-1178): jede Zeile ist ein Commit an der SSOT.
 * `jobsAusHistorie` liest sie wie die echte. Vier Commits: ein Ausgangsstand, zwei CR-Commits (je ein geänderter Knoten,
 * den der CR als relation nennt), ein Commit, dessen Nachricht einen CR nennt, den das heutige Modell nicht kennt.
 */
function legeHistorieAn(): string {
  const repo = mkdtempSync(join(tmpdir(), 'gc-whitebox-hist-'));
  const git = (...a: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { cwd: repo, stdio: 'pipe' });
  const SSOT = 'docs/graph/graphcode.graph.json';
  const stand = (graph: object, nachricht: string) => {
    mkdirSync(join(repo, 'docs', 'graph'), { recursive: true });
    writeFileSync(join(repo, SSOT), JSON.stringify(graph));
    git('add', SSOT);
    git('commit', '-m', nachricht);
  };
  const a = (beschreibung: string) => el('FUNC-a', 'FUNC', { description: beschreibung });
  const b = (beschreibung: string) => el('FUNC-b', 'FUNC', { description: beschreibung });
  const cr1 = el('CR-GC-9001', 'CR'), cr2 = el('CR-GC-9002', 'CR');
  git('init', '-q');
  stand({ elements: [a('v0'), b('v0')], traces: [] }, 'init');
  stand({ elements: [a('v1'), b('v0'), cr1], traces: [tr('CR-GC-9001', 'FUNC-a', 'relation')] }, 'ändert a (CR-GC-9001)');
  stand({ elements: [a('v1'), b('v1'), cr1, cr2], traces: [tr('CR-GC-9001', 'FUNC-a', 'relation'), tr('CR-GC-9002', 'FUNC-b', 'relation')] }, 'ändert b (CR-GC-9002)');
  stand({ elements: [a('v2'), b('v1'), cr1, cr2], traces: [tr('CR-GC-9001', 'FUNC-a', 'relation'), tr('CR-GC-9002', 'FUNC-b', 'relation')] }, 'ändert a (CR-GC-9999)');
  return repo;
}

describe('whitebox-messung: an echten Eingängen', () => {
  it('die Historie liefert Jobs mit Seeds und Änderungen aus Commits, auf die ein CR zeigt', () => {
    const repo = legeHistorieAn();
    try {
      const jobs = jobsAusHistorie(repo, { n: 5 });
      // Neuester zuerst; der Commit zu CR-GC-9999 (kein CR des heutigen Modells) und `init` (kein CR) kommen nicht vor.
      expect(jobs.map((j) => j.name)).toEqual(['CR-GC-9002', 'CR-GC-9001']);
      expect(jobs.map((j) => j.seeds)).toEqual([['FUNC-b'], ['FUNC-a']]);
      expect(jobs.map((j) => j.geaendert)).toEqual([['FUNC-b'], ['FUNC-a']]);
      for (const j of jobs) {
        expect(j.name).toMatch(/^CR-GC-\d+$/);
        expect(j.commit).toMatch(/^[0-9a-f]{40}$/);
        // Die Fixture ist der Stand VOR dem Commit: der CR-Knoten des Commits steht noch nicht darin.
        expect(j.fixture.graph.elements.map((e: { id: string }) => e.id)).not.toContain(j.name);
        expect(j.fixture.graph.elements.length).toBeGreaterThan(0);
      }
      // `n` begrenzt die Jobs.
      expect(jobsAusHistorie(repo, { n: 1 }).map((j) => j.name)).toEqual(['CR-GC-9002']);
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  it('die Kalibrier-Fixture: der Seed liegt in seiner eigenen Whitebox, die Mechanik läuft im Wegwerf-Store', async () => {
    expect(existsSync(join(process.cwd(), KALIBRIERUNG.fixture.graph))).toBe(true);
    const e = await messeJob(KALIBRIERUNG, process.cwd());
    expect(e.kalibrierung).toBe(true);
    expect(e.G).toBe(13);
    expect(e.geaendert.umfang).toBe(1);
    expect(e.W).toBeGreaterThanOrEqual(1);
    expect(e.fehlt).toEqual([]);
  }, 60_000);
});
