/**
 * TEST-evaluation-reconciliation (CR-GC-398) — die drei Lese-Flächen sind
 * PROJEKTIONEN EINER Liste, nicht drei Erhebungen.
 *
 * Vorher lieferte dieselbe Frage an denselben Graphen zwei Summen: 128 aus
 * `rules_get_violations`, 137 aus `graph_readiness.violationsByRule`, Differenz
 * exakt die 9 Konformanz-Findings (RC-04 und das gestrichene Import-Pendant), weil nur die Readiness den
 * Dateisystem-Pfad lief. Ohne Zwang driftet das zurück — deshalb hält dieser
 * Test die Summen zusammen, statt die Regel als Prosa zu notieren.
 *
 * Der Test läuft gegen das ECHTE Repo als repoRoot (sonst ist die
 * Konformanz-Quelle leer und die Versöhnung trivial) und gegen einen realen
 * Disk-Kuzu-Store, nie :memory:.
 *
 * @author andreas@siglochconsulting
 */
import { getRuleDefsForProfile } from '@sigloch/contracts/se';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { GraphCodeHarness } from '../src/kernel/harness.js';
import { openMeasured, type Measured } from '../src/surface/measured.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import { evaluateAll } from '../src/kernel/evaluation.js';
import type { HarnessConfig } from '@sigloch/contracts/harness';
import { groupViolations, type ViolationGroup } from '@sigloch/graphcode-client';
import { nurBefunde, nurGruppen } from './helpers/antwort.js';
import { MODELL_KOPIE } from './helpers/modell-kopie.js';

const REPO_ROOT = process.cwd();

function makeConfig(repoRoot: string): HarnessConfig {
  return {
    repoRoot,
    scope: { workspaceId: 'reconcile-ws', systemId: 'graphcode' },
    consumerType: 'system',
    preCommitTimeout: 5000,
  };
}

const sum = (byRule: Record<string, number>): number =>
  Object.values(byRule).reduce((a, b) => a + b, 0);

describe('TEST-evaluation-reconciliation: eine Auswertungsfläche (CR-GC-398)', () => {
  let measured: Measured;
  let harness: GraphCodeHarness;
  let tools: ReturnType<typeof bindToolsToHarness>;

  beforeAll(async () => {
    // CR-GC-492: Wurzel ECHT (Config + realRef-Aufloesung), Store im Wegwerf-Verzeichnis
    // (CR-GC-218). Der Handaufbau davor fiel still auf DEFAULT_CONFIG statt auf
    // graphcode.config.jsonc — heute zahlengleich, invertierend sobald ein Budget wandert.
    measured = await openMeasured({
      graph: MODELL_KOPIE,
      repoRoot: REPO_ROOT,
      systemId: 'graphcode',
      workspaceId: 'test-ws',
    });
    harness = measured.harness;
    tools = bindToolsToHarness({ harness });
  }, 120_000);

  afterAll(async () => {
    await harness?.close();
    await measured.close();
  });

  it('CR-GC-492: geurteilt wird mit der Config des Repos, nicht mit Startwerten', () => {
    // Die Wurzel ist das echte Repo, der Store ein Wegwerf-Verzeichnis. Faellt die
    // Config-Aufloesung aus, urteilt der Test still gegen DEFAULT_CONFIG.
    expect(measured.provenance.policy.source).toBe('file');
  });

  it('die Konformanz-Quelle ist hier wirklich aktiv — sonst prüft der Test nichts', async () => {
    const ev = evaluateAll(harness);
    // Keine QUELLE ausgelassen. Die Regel-Ebene (`rule:*`, CR-GC-428) steht in
    // derselben Liste und gehört nicht hierher — sie ist Gegenstand von
    // tests/evaluation.rule-catalog.test.ts.
    expect(ev.skipped.filter((s) => !s.startsWith('rule:'))).toEqual([]);
    // Wäre diese Zahl 0, wäre die Versöhnung unten trivial erfüllt und blind.
    expect(ev.findings.filter((f) => f.source === 'conformance').length).toBeGreaterThan(0);
  });

  it('Σ rules_get_violations (ungefiltert) === Σ graph_readiness.violationsByRule', async () => {
    const flat = await tools.rules_get_violations.handler({});
    const readiness = await tools.graph_readiness.handler({ detail: false });

    expect(sum(readiness.violationsByRule)).toBe(flat.total);
    // Beide Flächen deklarieren dieselbe (leere) Menge übersprungener Quellen —
    // ohne diese Zusicherung könnten sie mit gleicher Summe verschiedene Fragen
    // beantwortet haben.
    expect(readiness.skipped).toEqual(flat.skipped);
  });

  it('rules_get_violations scope all ist dieselbe Grundgesamtheit wie scope session', async () => {
    const evaluate = await tools.rules_get_violations.handler({ scope: 'all', detail: 'full' });
    const flat = await tools.rules_get_violations.handler({});
    expect(evaluate.violations.length).toBe(flat.total);
  });

  it('jedes Finding trägt seine Herkunft, und RC-Findings sind über ALLE Flächen sichtbar', async () => {
    const evaluiert = await tools.rules_get_violations.handler({ scope: 'all', detail: 'full' });
    const { skipped } = evaluiert;
    const violations = nurBefunde(evaluiert.violations);
    expect(skipped.filter((s) => !s.startsWith('rule:'))).toEqual([]);
    expect(violations.every((v) => v.source === 'rules' || v.source === 'conformance')).toBe(true);

    // Die konkrete Lücke aus dem CR: RC-Regeln waren in rules_* unsichtbar (stumm 0),
    // obwohl graph_readiness sie meldete.
    const rcInFlat = violations.filter((v) => v.ruleId.startsWith('RC-')).map((v) => v.ruleId);
    const readiness = await tools.graph_readiness.handler({ detail: false });
    const rcInReadiness = Object.keys(readiness.violationsByRule).filter((r) => r.startsWith('RC-'));
    expect([...new Set(rcInFlat)].sort()).toEqual(rcInReadiness.sort());
  });

  it('fällt eine Quelle aus, sagen es BEIDE Flächen — statt still zu schrumpfen', async () => {
    // Unlesbarer repoRoot = die Konformanz-Quelle ist nicht beschaffbar. Vorher
    // hätte das eine Fläche stumm um die RC-Findings verkleinert; jetzt ist die
    // Abwesenheit deklariert und in beiden Projektionen identisch.
    const full = evaluateAll(harness);
    const degraded = evaluateAll({
      evaluateRules: () => harness.evaluateRules(),
      getGraph: () => harness.getGraph(),
      getRepoRoot: () => join(measured.storeRoot, 'does-not-exist'),
      getLoadedRuleIds: () => harness.getLoadedRuleIds(),
    });

    // Die ausgefallene Quelle steht in DERSELBEN Liste wie die nicht geladenen Regeln
    // (CR-GC-428) — dazugekommen ist genau sie, sonst nichts. Seit CR-GC-489 nennt sie sich
    // beim NAMEN: statt des groben Tokens `'conformance'` erscheinen die sechs RC-Regeln
    // einzeln, damit RC-01/02/03 (severity `error`) sich nicht hinter einem Wort verstecken.
    // Konkatenation traegt hier nicht mehr — die Eintraege sortieren sich alphabetisch ein.
    const dazu = degraded.skipped.filter((x) => !full.skipped.includes(x));
    const weg = full.skipped.filter((x) => !degraded.skipped.includes(x));
    // CR-GC-1089: das Profil ist nicht sortiert (MA-01..04 stehen hinter RC-13), `skipped` schon.
    expect(dazu).toEqual(getRuleDefsForProfile('conformance').map((r) => `rule:${r.id}`).sort());
    expect(weg).toEqual([]);
    expect(degraded.findings.every((f) => f.source === 'rules')).toBe(true);
    expect(degraded.findings.length).toBeLessThan(full.findings.length);
  });

  it('detail:"summary" kürzt nur die Projektion, nie die Grundgesamtheit', async () => {
    const full = await tools.rules_get_violations.handler({ detail: 'full' });
    const summary = await tools.rules_get_violations.handler({ detail: 'summary' });

    expect(summary.total).toBe(full.total);
    expect(nurBefunde(summary.violations).every((v) => v.context === undefined)).toBe(true);
    expect(nurBefunde(full.violations).some((v) => v.context !== undefined)).toBe(true);
  });

  it('detail:"grouped" zählt über die UNGEKAPPTE Grundgesamtheit, `total` bleibt die Verstoßzahl', async () => {
    const full = await tools.rules_get_violations.handler({ detail: 'full' });
    const grouped = await tools.rules_get_violations.handler({ detail: 'grouped' });
    const groups = nurGruppen(grouped.violations);

    // `total` ist die Zahl der VERSTÖSSE, nicht der Gruppen (CR-GC-411).
    expect(grouped.total).toBe(full.total);
    expect(groups.length).toBeLessThan(grouped.total);
    expect(groups.reduce((a, g) => a + g.count, 0)).toBe(grouped.total);

    // Jede Regel genau einmal.
    expect(new Set(groups.map((g) => g.ruleId)).size).toBe(groups.length);

    // Erst gruppieren, dann kappen: die Kappung ist benannt, nie still.
    for (const g of groups) {
      expect(g.elementIds.length).toBeLessThanOrEqual(10);
      expect(g.elementIds.length + g.elementIdsOmitted).toBeLessThanOrEqual(g.count);
    }

    // KEINE zweite Aggregation im Tool-Layer: die Antwort ist Zeichen für Zeichen
    // die SSOT-Funktion aus @sigloch/graphcode-client auf DERSELBEN Grundgesamtheit.
    // Ein lokaler Nachbau (und damit auch ein cap-then-count) würde hier abweichen;
    // das Verhalten über der Kappgrenze deckt die Unit-Suite des Pakets ab.
    // CR-GC-750: dazu traegt jede Gruppe die Stufe ihrer Regel, und die Reihenfolge ist die Arbeitsreihenfolge
    // (naechster Fall) — verglichen wird deshalb ohne `stage` und ohne Reihenfolge.
    const nachRegel = <T extends { ruleId: string }>(xs: T[]): T[] => [...xs].sort((a, b) => a.ruleId.localeCompare(b.ruleId));
    expect(nachRegel(groups.map(({ stage: _stage, ...g }) => g))).toEqual(nachRegel(groupViolations(evaluateAll(harness).findings)));

    // Dieselbe Grundgesamtheit auch über scope all.
    const evaluated = await tools.rules_get_violations.handler({ scope: 'all', detail: 'grouped' });
    expect(nurGruppen(evaluated.violations).map((g) => g.ruleId)).toEqual(
      groups.map((g) => g.ruleId),
    );
  });

  it('importCoverage reist neben `skipped` — getrennt, nie zusammengelegt (CR-GC-429 §2)', async () => {
    // `skipped` = „Quelle gar nicht ausgewertet"; `importCoverage` = „ausgewertet,
    // und ein Teil fällt trotzdem durch". Zwei Zustände, zwei Felder (CR-SM-268).
    const { importCoverage, skipped } = await tools.rules_get_violations.handler({ scope: 'all', detail: 'summary' });
    expect(skipped.filter((s) => !s.startsWith('rule:'))).toEqual([]); // Quelle lief
    expect(importCoverage).not.toBeNull();
    expect(importCoverage!.endpoints).toBeGreaterThan(0);
    expect(importCoverage!.assigned + importCoverage!.unassigned.length).toBe(
      importCoverage!.endpoints,
    );
    // Die Lücke ist BENANNT, nicht gezählt — sonst ist sie nicht schließbar.
    expect(Array.isArray(importCoverage!.unassigned)).toBe(true);
  });

  it('fällt die Konformanz-Quelle aus, ist importCoverage null — nie eine stille 0', async () => {
    const degraded = evaluateAll({
      evaluateRules: () => harness.evaluateRules(),
      getGraph: () => harness.getGraph(),
      getRepoRoot: () => join(measured.storeRoot, 'does-not-exist'),
      getLoadedRuleIds: () => harness.getLoadedRuleIds(),
    });
    // CR-GC-489: die Quelle sagt sich regelfein an, nicht als Sammelbegriff.
    expect(degraded.skipped).toContain('rule:RC-01');
    expect(degraded.importCoverage).toBeNull();
  });

  // CR-GC-750: `se:close-violations` arbeitet die Gruppen in der Reihenfolge ab, in der sie kommen. Die
  // Reihenfolge stand dort als Prosa („upstream before downstream"); jetzt liefert sie das Werkzeug, aus der
  // Stufe der Regel am Katalog.
  it('detail:"grouped" traegt je Gruppe die Stufe der Regel und kommt in Arbeitsreihenfolge: Fehler zuerst, dann nach Stufe, dann die haeufigste', async () => {
    const { ALL_RULE_DEFS } = await import('@sigloch/contracts/se');
    const def = new Map(ALL_RULE_DEFS.map((r) => [r.id, r]));
    const groups = nurGruppen((await tools.rules_get_violations.handler({ scope: 'all', detail: 'grouped' })).violations);
    expect(groups.length).toBeGreaterThan(3);
    for (const g of groups) expect(g.stage, g.ruleId).toBe(def.get(g.ruleId)?.stage);
    const schwere = (g: ViolationGroup): number => (g.severity === 'error' ? 0 : g.severity === 'warning' ? 1 : 2);
    const rang = (g: { stage?: number | 'immer' }): number => (g.stage === undefined ? 99 : g.stage === 'immer' ? 0 : g.stage);
    for (let i = 1; i < groups.length; i++) {
      const [a, b] = [groups[i - 1]!, groups[i]!];
      const ordnung = schwere(a) - schwere(b) || rang(a) - rang(b) || b.count - a.count;
      expect(ordnung, `${a.ruleId} (${a.severity}, Stufe ${a.stage}, ${a.count}×) vor ${b.ruleId} (${b.severity}, Stufe ${b.stage}, ${b.count}×)`).toBeLessThanOrEqual(0);
    }
    // Nicht leer geprueft: der Graph traegt Gruppen an mindestens drei verschiedenen Stufen.
    expect(new Set(groups.map((g) => g.stage)).size).toBeGreaterThanOrEqual(3);
    // Die anderen Detailstufen bleiben, wie sie sind — keine Stufe am einzelnen Befund.
    const voll = (await tools.rules_get_violations.handler({ scope: 'all', detail: 'summary' })).violations as Array<Record<string, unknown>>;
    expect(voll.every((v) => !('stage' in v))).toBe(true);
  });

  it('Antwortgröße auf dem REALEN Graphen: grouped ≪ summary ≪ full', async () => {
    const bytes = async (detail: 'full' | 'summary' | 'grouped'): Promise<number> =>
      Buffer.byteLength(JSON.stringify(await tools.rules_get_violations.handler({ scope: 'all', detail })), 'utf8');

    const [fullBytes, summaryBytes, groupedBytes] = [
      await bytes('full'),
      await bytes('summary'),
      await bytes('grouped'),
    ];

    // Das offene Akzeptanzkriterium aus CR-GC-411. Gemessen am 688-Element-Graphen
    // dieses Repos (30 Verstöße): full 33 971 · summary 7 406 · grouped 4 469 Bytes.
    // Der Faktor gegen `full` wächst mit der Zahl der Verstöße (context dominiert);
    // die Schranke hier ist bewusst die konservative, damit sie auf einem roteren
    // Graphen nicht kippt.
    // eslint-disable-next-line no-console
    console.log(`CR-GC-411 Antwortgröße: full=${fullBytes} summary=${summaryBytes} grouped=${groupedBytes}`);
    expect(groupedBytes).toBeLessThan(summaryBytes);
    expect(summaryBytes).toBeLessThan(fullBytes);
    expect(groupedBytes * 4).toBeLessThan(fullBytes);
  });
});
