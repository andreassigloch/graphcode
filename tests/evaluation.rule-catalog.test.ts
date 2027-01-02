/**
 * TEST-rule-catalog-gap (CR-GC-428) — die NICHT ausgewerteten Regeln werden benannt.
 *
 * Es laufen zwei Regelkataloge: der Gate-/Diagnosepfad registriert den Descriptor-
 * Katalog, der Steering-Pfad wertet den vollen contracts-Katalog aus (BQ + ND
 * zusätzlich). Die unterschiedliche Blockier-Semantik ist eine Entscheidung
 * (CR-GC-287: ND bleibt Steering, nie Gate-Blocker) und bleibt. Der Fehler war,
 * dass `rules_get_violations` (scope all) daneben `skipped: []` lieferte und damit eine
 * Vollständigkeit behauptete, die es nicht gibt — dieselbe Klasse wie CR-GC-398:
 * eine Compliance-Zahl ohne ihre Grundgesamtheit ist nicht interpretierbar.
 *
 * Der Kern dieser Suite ist NICHT die Zahl, sondern die ABLEITUNG: die Liste
 * entsteht aus `ALL_RULE_DEFS` minus dem geladenen Katalog. Eine gepflegte Tabelle
 * driftet (CR-SM-235: 18 von 71 Regeln fehlten in einer zweiten Tabelle, und kein
 * Test zwang den Nachzug). Deshalb nimmt der Drift-Wächter unten eine ECHTE Regel
 * aus dem geladenen Katalog und verlangt, dass sie von selbst in der Ausweisung
 * erscheint — ohne dass irgendwo etwas nachgetragen wird.
 *
 * Realer Disk-Kuzu-Store, echte Harness, echter Regel-Engine-Lauf — kein Mock.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { ALL_RULE_DEFS, STAGE_SETS } from '@sigloch/contracts/se';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import {
  evaluateAll,
  ruleCatalogs,
  unevaluatedRuleIds,
  LOCALLY_EVALUATED_RULE_IDS,
  SKIPPED_RULE_PREFIX,
  type EvaluationHarness,
} from '../src/kernel/evaluation.js';
import type { HarnessConfig } from '@sigloch/contracts/harness';

/**
 * Die AKZEPTIERTE Differenz der beiden Kataloge — die Regeln, die das GATE nicht
 * kennt (CR-GC-287). Kein Zahlen-Snapshot: wächst die Differenz, ist eine Regel
 * still aus dem Gate-Katalog gefallen, und genau das soll hier auffallen statt in
 * einer Kennzahl zu verschwinden.
 *
 * CR-SM-305 hat sie um sechs erweitert, und der Zuwachs ist der ERWÜNSCHTE Ausfall
 * dieses Wächters: die Kongruenz-Regeln RC-01…RC-06 stehen seit contracts 10.1 im
 * Katalog und werden dort NICHT ausgeführt — ihre Signatur ist `(graph, CodeFacts)`,
 * und `evaluateAllRules` hat keine CodeFacts. Vorher standen sie überhaupt nicht im
 * Katalog: ein Modell-Zug, der die Bindung an den Code bricht, ging lautlos durch.
 * Jetzt steht die Nicht-Auswertung als Aussage da, statt zu fehlen.
 * CR-SM-358: RC-08/RC-09 (Vertrag ist Zod, nur modellierte Stellen parsen ihn) aus demselben Grund.
 * CR-SM-344: RC-10 (MOD ohne path und ohne gebundene FUNC ist unaufloesbar) ebenso — Signatur `(graph, CodeFacts)`.
 * CR-SM-405/415: RC-11 (Code-Datei ohne Modul), RC-12/RC-13 (Fluss gegen Aufruf) ebenso (CR-GC-850).
 * CR-SM-430/433: BQ-03 (Singular) kommt dazu, BQ-06 entfaellt (CR-GC-915).
 * CR-SM-468: RC-14 (Testdatei ohne TEST) ebenso — Signatur `(graph, CodeFacts)` (CR-GC-1067).
 * CR-SM-483: MA-01..MA-04 (Modus-Automat) ebenso — Signatur `(graph, CodeFacts)`, Profil `conformance` (CR-GC-1089).
 * CR-SM-539: RC-15 (passed auf fehlender/todo-only-Testdatei) ebenso — Signatur `(graph, CodeFacts)` (CR-GC-1196).
 * CR-SM-543: die Importregel ist gestrichen, RC-13 prüft die Grenze an den Aufrufen (CR-GC-1226).
 */
const NOT_IN_GATE = [
  'BQ-01', 'BQ-02', 'BQ-03', 'BQ-04', 'BQ-07', 'MA-01', 'MA-02', 'MA-03', 'MA-04', 'ND-01', 'ND-02',
  'RC-01', 'RC-02', 'RC-03', 'RC-04', 'RC-06', 'RC-07', 'RC-08', 'RC-09', 'RC-10',
  'RC-11', 'RC-12', 'RC-13', 'RC-14', 'RC-15',
];

/**
 * Was davon wirklich NICHT AUSGEWERTET wird (CR-GC-442). ND-01/ND-02 sind seit
 * CR-GC-442 aus dieser Liste heraus: der Report-Pfad wertet sie lokal aus (der
 * Gate-Katalog trägt sie weiterhin nicht — die beiden Aussagen sind ab hier
 * getrennt).
 *
 * CR-GC-489: die RC-Regeln ebenso, aber BEDINGT — dieser Port hat eine lesbare
 * Repo-Wurzel, also läuft die Konformanz und wertet sie aus. Vorher standen sie hier
 * unbedingt drin, und damit behauptete DIESELBE Antwort „RC-04 nicht ausgewertet"
 * neben drei RC-04-Befunden. Übrig bleiben die BQ-Regeln, die nur der Steering-Pfad
 * fährt. Was passiert, wenn die Wurzel FEHLT, prüft der Test weiter unten.
 */
const SKIPPED_RULES = NOT_IN_GATE.filter(
  (id) => !LOCALLY_EVALUATED_RULE_IDS.includes(id) && !ALL_RULE_DEFS.some((r) => r.id === id && r.profile === 'conformance'),
);

/**
 * Die Kongruenz-Regeln, deren Nicht-Auswertung STRUKTURELL ist und nicht ein Ausfall.
 *
 * Sie sind der zweite Grund, aus dem eine `error`-Regel in der Lücke stehen darf — der
 * erste ist ND (lokal nachgeholt). Der Unterschied, auf den es ankommt: eine ND-Regel
 * KÖNNTE das Gate fahren und tut es woanders; eine RC-Regel kann es hier gar nicht, weil
 * die Eingabe fehlt. Beides ist erlaubt, **stillschweigend** ist keins von beidem — und
 * genau das prüft der Test unten.
 */
const CONFORMANCE_RULES = ALL_RULE_DEFS.filter((r) => r.profile === 'conformance').map((r) => r.id);

function makeConfig(repoRoot: string): HarnessConfig {
  return {
    repoRoot,
    scope: { workspaceId: 'catalog-ws', systemId: 'graphcode' },
    consumerType: 'system',
    preCommitTimeout: 5000,
  };
}

describe('TEST-rule-catalog-gap: die ungeladenen Regeln werden benannt (CR-GC-428)', () => {
  let tmp: string;
  let harness: GraphCodeHarness;
  let tools: ReturnType<typeof bindToolsToHarness>;
  /** Die Harness-Fläche einer Auswertung — Basis für die verengten Varianten unten. */
  let port: EvaluationHarness;

  beforeAll(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-catalog-'));
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') });
    harness = new GraphCodeHarness({ config: makeConfig(tmp), storage });
    await harness.initialize();
    // Ein MOD ohne allokierte FUNC verstößt real gegen eine Regel — damit die
    // Auswertung unten Findings hat und die Aussagen nicht am leeren Graphen hängen.
    await harness.importGraph({
      elements: [
        { id: 'SYS-x', type: 'SYS', name: 'x', description: 'Ein System.' },
        { id: 'MOD-neu', type: 'MOD', name: 'neu', description: 'Ein Modul ohne FUNC.' },
      ],
      traces: [],
    });
    tools = bindToolsToHarness({ harness });
    port = {
      evaluateRules: () => harness.evaluateRules(),
      getGraph: () => harness.getGraph(),
      getRepoRoot: () => harness.getRepoRoot(),
      getLoadedRuleIds: () => harness.getLoadedRuleIds(),
    };
  }, 120_000);

  afterAll(async () => {
    await harness?.close();
    if (tmp) rmSync(tmp, { recursive: true, force: true });
  });

  /** Die Regel-IDs aus `skipped`, ohne Präfix. */
  const ruleGapOf = (skipped: string[]): string[] =>
    skipped.filter((s) => s.startsWith(SKIPPED_RULE_PREFIX)).map((s) => s.slice(SKIPPED_RULE_PREFIX.length));

  it('die Auswertung führt jede contracts-Regel auf, die niemand auswertet', () => {
    const ev = evaluateAll(harness);

    // Nicht ausgewertet = nicht im Gate-Katalog UND nicht lokal nachgeholt (CR-GC-442)
    // UND nicht von der Konformanz gefahren (CR-GC-489 — hier lief sie, die Wurzel ist lesbar).
    expect(ruleGapOf(ev.skipped)).toEqual(
      unevaluatedRuleIds(harness.getLoadedRuleIds()).filter(
        (id) => !LOCALLY_EVALUATED_RULE_IDS.includes(id) && !CONFORMANCE_RULES.includes(id),
      ),
    );
    // Der Graph hat wirklich Verstöße — sonst wäre die Aussage am leeren Fall geprüft.
    expect(ev.findings.length).toBeGreaterThan(0);
    // Die QUELLEN-Ebene ist hier vollständig (repoRoot ist lesbar): was in `skipped`
    // steht, steht dort wegen der Regel-Ebene — und nicht mehr gar nicht.
    expect(ev.skipped.filter((s) => !s.startsWith(SKIPPED_RULE_PREFIX))).toEqual([]);
  });

  it('ausgewertet + ausgelassen = der ganze contracts-Katalog, und das Gate kennt keine fremde Regel', () => {
    const loaded = harness.getLoadedRuleIds();
    const covered = new Set([...loaded, ...unevaluatedRuleIds(loaded)]);

    expect(ALL_RULE_DEFS.filter((r) => !covered.has(r.id)).map((r) => r.id)).toEqual([]);
    // Die Gegenrichtung: es gibt keine Regel, die nur das Gate kennt — sonst wäre
    // contracts nicht mehr die Regelquelle (L2), sondern ein zweiter Katalog.
    const allIds = new Set(ALL_RULE_DEFS.map((r) => r.id));
    expect(loaded.filter((id) => !allIds.has(id))).toEqual([]);
  });

  it('Drift-Wächter: die Differenz der beiden Kataloge ist genau die akzeptierte', () => {
    // Wächst diese Menge, ist eine Regel aus dem Gate-Katalog gefallen — dann ist
    // zu entscheiden, nicht zu übernehmen.
    expect(unevaluatedRuleIds(harness.getLoadedRuleIds())).toEqual(NOT_IN_GATE);

    // CR-SM-353 / CR-GC-605: `error` heisst blockt — und blocken kann nur, was das Gate wertet.
    // Die Lücke trägt deshalb KEINEN error mehr (bis dahin ND-01/02 und RC-01..03, jeder mit
    // "genau einem von zwei erlaubten Gründen" — eine Ausnahmeliste als Definition). ND wird
    // weiter lokal nachgeholt (CR-GC-442), jetzt als warning.
    const errors = ALL_RULE_DEFS.filter((r) => NOT_IN_GATE.includes(r.id) && r.severity === 'error');
    // Einzige Ausnahme: Entscheidung des Auftraggebers vom 30.12.2026 (CR-GC-1226): RC-13 ist `error`, obwohl sie nie am Gate
    // läuft — sie blockt keinen Zug, hält aber die Marke Bau an.
    expect(errors.map((r) => r.id)).toEqual(['RC-13']);
    expect([...LOCALLY_EVALUATED_RULE_IDS]).toEqual(['ND-01', 'ND-02']);
    // CR-SM-305: kein error verschwindet still — jeder in der Lücke hat GENAU EINEN der zwei
    // erlaubten Gründe. ND wird lokal nachgeholt; RC kann hier strukturell nicht laufen und
    // sagt es (die Regel steht im Katalog und in `unevaluatedRuleIds`). Ein error OHNE einen
    // dieser beiden Gründe wäre der Zustand, gegen den dieser Test gebaut ist.
    const ohneGrund = errors
      .map((r) => r.id)
      .filter((id) => !LOCALLY_EVALUATED_RULE_IDS.includes(id) && !CONFORMANCE_RULES.includes(id));
    expect(ohneGrund).toEqual([]);
  });

  it('die Liste ist ABGELEITET: fällt eine Regel aus dem geladenen Katalog, erscheint sie von selbst', () => {
    const loaded = harness.getLoadedRuleIds();
    const victim = loaded[0]!; // eine ECHTE geladene Regel, kein erfundener Name
    const narrowed = evaluateAll({ ...port, getLoadedRuleIds: () => loaded.filter((id) => id !== victim) });

    // Niemand pflegt eine Tabelle nach — genau das ist der Nachweis gegen CR-SM-235.
    expect(narrowed.skipped).toContain(`${SKIPPED_RULE_PREFIX}${victim}`);
    expect(ruleGapOf(narrowed.skipped)).toEqual([...SKIPPED_RULES, victim].sort());
  });

  it('`skipped: []` heißt beweisbar „nichts ausgelassen" — auf BEIDEN Ebenen', () => {
    const everyRule = (): string[] => ALL_RULE_DEFS.map((r) => r.id);

    // Voller Katalog + lesbarer Quellbaum: erst dann ist die Liste leer.
    expect(evaluateAll({ ...port, getLoadedRuleIds: everyRule }).skipped).toEqual([]);

    // Fällt die QUELLE aus, steht sie in DERSELBEN Liste — eine Frage, eine Antwort.
    const degraded = evaluateAll({
      ...port,
      getRepoRoot: () => join(tmp, 'gibt-es-nicht'),
      getLoadedRuleIds: everyRule,
    });
    // CR-GC-489: die ausgefallene Konformanz nennt ihre Regeln beim NAMEN statt sich hinter
    // dem groben Token `'conformance'` zu verstecken — RC-01/02/03 sind `error`.
    expect(degraded.skipped).toEqual(CONFORMANCE_RULES.map((id) => `${SKIPPED_RULE_PREFIX}${id}`).sort());
  });

  it('alle drei Lese-Flächen weisen dieselbe Auslassung aus', async () => {
    const evaluate = await tools.rules_get_violations.handler({ scope: 'all' });
    const flat = await tools.rules_get_violations.handler({});
    const readiness = await tools.graph_readiness.handler({ detail: false });

    expect(evaluate.skipped).toEqual(flat.skipped);
    expect(readiness.skipped).toEqual(flat.skipped);
    expect(ruleGapOf(flat.skipped)).toEqual(SKIPPED_RULES);
    // CR-GC-519: und dieselbe zweite Lage. „Nicht im Gate" stand bisher nur an
    // graph_readiness (`catalogs.notInGate`); die rules_*-Flaechen gaben `skipped` allein.
    expect(evaluate.notInGate).toEqual(NOT_IN_GATE);
    expect(flat.notInGate).toEqual(NOT_IN_GATE);
    expect(readiness.catalogs.notInGate).toEqual(NOT_IN_GATE);
    // Ausgelassen ist eine Teilmenge von nicht-im-Gate — nie umgekehrt.
    for (const id of ruleGapOf(flat.skipped)) expect(NOT_IN_GATE).toContain(id);
  });

  it('graph_readiness trägt die Katalog-Herkunft je Zahlenblock am ERGEBNIS', async () => {
    const readiness = await tools.graph_readiness.handler({ detail: false });
    const { gate, steering, notInGate } = readiness.catalogs;

    expect(gate.ruleCount).toBe(harness.getLoadedRuleIds().length);
    expect(steering.ruleCount).toBe(ALL_RULE_DEFS.length);
    expect(gate.ruleCount).toBeLessThan(steering.ruleCount);
    // Welche Zahl aus welchem Katalog kommt — die Frage, die vorher nur der
    // Beschreibungstext beantwortete.
    // CR-GC-758: die Stufen des Berichts zaehlen im Gate-Katalog (dieselben Befunde wie die Marken);
    // aus dem Steuerkatalog kommt nur noch der Steuerraum.
    expect(gate.fields).toEqual(['violations', 'violationsByRule', 'marks', 'stages']);
    expect(steering.fields).toEqual(['steer']);
    // Jedes genannte Feld steht wirklich am Ergebnis — eine Stufe je Menge des Katalogs plus `immer`, gezaehlt, keine Prozentzahl (CR-GC-757).
    for (const feld of [...gate.fields, ...steering.fields]) expect(readiness, feld).toHaveProperty(feld);
    expect(readiness.stages.map((s: { name: string }) => s.name)).toEqual([...STAGE_SETS, 'immer']);
    // Die Stufen des Katalogs sind belegt: jede Regel traegt eine Stufe aus dem Katalog, und jede Stufe hat eine Regel.
    // Faellt eine Stufe aus `STAGE_SETS`, zeigt die Stufe ihrer Regeln ins Leere.
    const stufen = new Set(ALL_RULE_DEFS.map((r) => r.stage));
    for (const r of ALL_RULE_DEFS) {
      expect(r.stage === 'immer' || (Number.isInteger(r.stage) && r.stage >= 1 && r.stage <= STAGE_SETS.length), r.id).toBe(true);
    }
    for (let i = 1; i <= STAGE_SETS.length; i += 1) expect(stufen.has(i as never), STAGE_SETS[i - 1]).toBe(true);
    expect(notInGate).toEqual(NOT_IN_GATE);
    // Dieselbe Ableitung wie die Auswertung, kein zweiter Rechenweg.
    expect(notInGate).toEqual(ruleCatalogs(harness).notInGate);
  });

  it('die Beschreibungen behaupten keine Vollstaendigkeit, die sie nicht haben (CR-GC-428/519, gekuerzt CR-GC-612)', () => {
    /*
     * CR-GC-612: die alte Fassung pruefte die Beschreibung des zusammengelegten Werkzeugs WORTGLEICH — sie
     * trug 2.500 Zeichen Regelsemantik (welcher Block aus welchem Katalog, welche Praefixe in
     * `skipped` stehen), und diese Semantik steht jetzt in `graph_help`, wo sie auf Abruf geholt
     * wird statt in jeder Executor-Runde mitzureisen.
     *
     * Was eine Beschreibung weiterhin schuldet, ist die WARNUNG vor der Fehllesung, nicht deren
     * Herleitung: dass das Ergebnis ohne `skipped` eine Teilzahl ist. Genau das wird hier geprueft;
     * die Herleitung prueft `graph_help` (tests/vorspann.test.ts).
     */
    const description = tools.rules_get_violations.description;
    expect(description).toMatch(/skipped/);
    expect(description).toMatch(/partial figure as a complete one/i);
    expect(description).toMatch(/notInGate/);

    // CR-GC-519: keine „two-level"-Quellenliste mehr, und beide Lagen sind benannt.
    const flat = tools.rules_get_violations.description;
    expect(flat).not.toContain('two-level');
    expect(flat).toMatch(/skipped/);
  });
});
