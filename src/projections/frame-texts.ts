/**
 * projections/frame-texts.ts — die EINE Stelle der Rahmentexte generierter Dokumente
 * (CR-GC-1081). Jeder Text steht einmal je Sprache; die Sichten lesen ihn über
 * `frameTexts(config.frameTextLanguage)`. Technische Titel und Normtitel, die in beiden
 * Sprachen gleich lauten, sind keine Rahmentexte und stehen in den Sichten.
 *
 * @author andreas@siglochconsulting
 */
import type { FrameTextLanguage } from '../kernel/config.js';

const de = {
  // ── exporter.ts ──
  archTitle: 'Architektur',
  archSubtitle: 'SYS / MOD / FUNC mit allocate-Zuordnung. Deterministisch generiert.',
  archStructural: '## Strukturknoten',
  archAllocation: '## Allokation (FUNC -allocate-> MOD)',
  archNotAllocated: '⚠ nicht alloziert (R-22)',
  archNoFunc: '| — | keine FUNC im Graph |',
  refsSubtitle: 'Alle Traces (source -type-> target), deterministisch sortiert.',

  // ── graphcode.ts: changelog, implplan ──
  changelogSubtitle: (crs: number): string => `${crs} CR, gruppiert nach Milestone. Deterministisch generiert. Nie hand-maintained.`,
  implPlanSubtitle: 'MS/CR-Slices + depends-on, leaf ▲ root. Deterministisch generiert.',
  implPlanCycle: 'Zyklus',
  implPlanGroupNote: '> Gruppe: offene CRs derselben Gruppe laufen gleichzeitig (kein depends-on, keine gemeinsame Datei).',

  // ── graphcode.ts: fmea ──
  fmeaSubtitle: (risks: number, high: number, verified: number, withoutFunc: number): string =>
    `Render-Form von REQ role=risk. ${risks} Risiken, ${high} mit hoher Priorität, ${verified} verifiziert, ` +
    `${withoutFunc} ${withoutFunc === 1 ? 'Gegenmaßnahme' : 'Gegenmaßnahmen'} ohne Funktion. Deterministisch generiert.`,
  fmeaFunctions: (n: number): string => `${n} Funktionen`,
  fmeaNone: '— keine REQ role=risk im Graph (FMEA noch nicht durchgeführt)',
  fmeaOverview: '## Übersicht (nach Priorität)',
  fmeaOverviewHeader: '| # | Risiko | Kette | S | O | D | RPN | AP | Träger | verifiziert |',
  fmeaRating: 'Bewertung',
  fmeaChain: 'Kette',
  fmeaAlsoAt: 'außerdem an',
  fmeaUseCase: 'Anwendungsfall',
  fmeaCarriers: 'Träger',
  fmeaFinding: 'Befund',
  fmeaAnalysis: 'Analyse',
  fmeaMitigationHeader: '| Gegenmaßnahme | Wortlaut | Erfüller |',
  fmeaFunctionMissing: '**Funktion fehlt**',
  fmeaNoMitigation: '| — keine Gegenmaßnahme (FM-02) | — | — |',
  fmeaEvidenceHeader: '| Nachweis | Datei | Ergebnis | gelaufen am |',
  fmeaUnbound: 'ungebunden',
  fmeaNoResult: 'kein Ergebnis',
  fmeaNoTest: '| — kein Test (R-01) | — | — | — |',
  fmeaFooter: (method: string): string[] => [
    '> RENDER der risk/mitigation-REQ, die `se-fmea` durchs Gate geschrieben hat. Bewertung aus',
    '> `severity`/`occurrence`/`detection` (FM-01), Gegenmaßnahme über `compose` (FM-02), RPN = S·O·D,',
    `> AP aus \`actionPriority()\` (Verfahren: ${method}, Schwelle des Katalogs),`,
    '> Träger aus `riskCarriers()`. „Verifiziert" heißt: ein Test, dessen `testRefs` alle `passed` tragen (FM-03).',
    '> Die Sicht zeigt die Risiken, die als Anforderung im Modell stehen. Fehlerarten, die die Analyse bewertet und nicht als Anforderung geschrieben hat,',
    '> stehen mit Bewertung und Begründung im Analyse-CR.',
  ],

  // ── graphcode.ts: conops ──
  conopsSubtitle: (actors: number, ucs: number, reqs: number): string =>
    `OpsCon nach ISO/IEC/IEEE 29148 §5.2.4, projiziert aus dem Graphen: ${actors} ACTOR, ` +
    `${ucs} UC, ${reqs} operationale REQ. Deterministisch generiert.`,
  conopsNoSys: '— kein SYS im Graph —',
  conopsConstraintHeader: '| Constraint | Aussage | status |',
  conopsNoConstraint: '| — keine system-/actor-gebundene REQ kind=non-functional im Graph | — | — |',
  conopsConstraintNote: [
    '> Systemweit bindende non-functional REQ (am SYS-Anker oder an einem ACTOR).',
    '> Eine REQ, die nur an einem FUNC/MOD haengt, ist Design und steht hier nicht.',
  ],
  conopsNoActor: '— keine ACTOR im Graph —',
  conopsActorTrigger: 'triggert',
  conopsActorMiddle: 'beteiligt an',
  conopsActorSink: 'empfaengt aus',
  conopsActorSupplier: 'liefert zu',
  conopsNoUcLink: ' — keine UC-Kopplung im Graph',
  conopsNoUc: '— keine UC im Graph —',
  conopsRoleTrigger: 'Ausgeloest von',
  conopsRoleMiddle: 'Beteiligt',
  conopsRoleSink: 'Empfaenger',
  conopsRoleSupplier: 'Liefert zu',
  conopsNoFlow: '— kein Betriebsablauf beschrieben (keine FCHAIN) —',
  conopsNoFuncInChain: '— keine FUNC in der Kette —',
  conopsModesGap: [
    '— **Lücke, bewusst offen.** 29148 zählt Betriebsmodi (normal / degraded /',
    'maintenance / recovery) zum ConOps-Kern. Die SE-Ontologie hat **keinen',
    'MODE-Elementtyp**; heute reist ein Modus als REQ mit. Ein neuer ElementType ist',
    'Familie-Review + contracts-Bump (Drift-Lock L1/L2), kein lokaler View-Fix — die',
    'Lücke steht deshalb hier, statt verschwiegen zu werden. —',
  ],
  conopsChangesHeader: '| CR | status | Änderung | Betroffene Elemente |',
  conopsNoChange: '| — kein CR mit relation auf UC/REQ/FUNC/MOD im Graph | — | — | — |',
  conopsChangesNote: [
    '> Jeder CR buendelt, was er erzeugt/veraendert hat — nicht immer ein neuer Use Case,',
    '> oft nur eine Funktion oder ein Requirement. Reine Milestone-Zuordnungen',
    '> (`CR relation MS`) sind Planung und stehen im Changelog-View, nicht hier.',
  ],

  // ── srs.ts ──
  srsEmpty: '— keine Anforderung dieser Art im Modell —',
  srsSubtitle: (reqs: number): string =>
    `Gliederung nach ISO/IEC/IEEE 29148:2018 Kl. 9 (BRS, StRS, SyRS): compose=Hierarchie, io=Reihenfolge, REQ unter ihrem satisfy-Element. ${reqs} REQ. Deterministisch generiert.`,
  srsAlsoUnder: 'auch unter',
  srsAlsoIn: 'auch in',
  srsNoSys: '— kein SYS-Element im Graph —',
  srsUseCases: 'Anwendungsfälle',
  srsActors: 'Akteure',
  srsModules: 'Module',
  srsChainsWithoutUc: 'Funktionsketten ohne UC',
  srsFuncsWithoutChain: 'Funktionen ohne FCHAIN',
  srsReqsWithoutFunc: 'Anforderungen ohne Funktion',
  srsDataFlows: 'Datenflüsse',
  srsDataFormats: 'Datenformate',

  // ── incose.ts ──
  nfrSubtitle: (n: number): string => `REQ mit kinds ∋ "non-functional". ${n} NFR. Deterministisch generiert.`,
  nfrNone: '| — | keine non-functional REQ im Graph | — |',
  icdSubtitle: (schemas: number, flows: number): string => `${schemas} SCHEMA · ${flows} FLOW. Deterministisch generiert.`,
  icdExternal: 'extern definiert (kein realRef)',
  icdNotBound: 'noch nicht gebunden (Entwurf)',
  icdNoRealRef: '⚠ kein realRef (R-26)',
  rtmSubtitle: (n: number): string => `${n} REQ rows, nach Herkunft gruppiert, innerhalb sortiert nach uid. Deterministisch generiert.`,
  rtmUnassigned: 'ohne Herkunft',
  rtmHeadCols: '| Anforderungsebene | Träger im Modell | UC | REQ | mit TEST | bestanden | Prüfung |',
  rtmHeadNoOrigin: 'kein compose von SYS, UC oder REQ',
  rtmHeadSum: 'Summe',
  rtmHeadNote: (stakeholder: string): string =>
    `Die Ebene folgt nur aus compose; eine REQ unter SYS steht unter ${stakeholder}, auch wenn sie eine Lösung beschreibt.`,
  rtmCols: '| REQ | erfüllt von | verify (TEST) | allocate (MOD) |',
  rtmLage: (typ: 'FUNC' | 'MOD' | 'FCHAIN' | 'SYS', k: number): string =>
    typ === 'FUNC' ? `Funktionsbaum Ebene ${k}` : typ === 'MOD' ? `Modulbaum Ebene ${k}` : typ === 'FCHAIN' ? 'Wirkkette' : 'System',
  rtmFooter: (gaps: number): string =>
    `> Coverage gap = ${gaps} REQ without verify (R-01). Die Ebene folgt nur aus compose ` +
    `(SYS, UC, REQ unter REQ); satisfy steht in der Spalte „erfüllt von“ und bestimmt die Ebene nicht. ` +
    `Jede REQ steht in genau einem Abschnitt.`,
  testConceptSubtitle: (n: number): string =>
    `${n} TEST — Verifikationsstufen nach der Lage der geprüften Anforderung, benannt nach Automotive SPICE. Deterministisch generiert.`,
  testMatrixSubtitle: (n: number): string => `REQ × TEST Coverage, ${n} REQ rows. Deterministisch generiert.`,
  testMatrixNeverRun: '⚠ nie gelaufen',
  testMatrixHeader: '| REQ | verify-Kante | Lauf-Ergebnis | verifying TEST(s) |',
  testMatrixCoverage: (verified: number, total: number, pct: number): string =>
    `Coverage: ${verified}/${total} REQ mit verify-Kante (${pct}%) · ${total - verified} offen (R-01).`,
  testMatrixProven: (passed: number, total: number, pct: number): string =>
    `Belegt: ${passed}/${total} REQ bestanden (${pct}%) — eine Kante ist kein Nachweis; ` +
    'ein REQ zählt hier erst, wenn JEDER verifizierende TEST ein `testResult: passed` trägt ' +
    '(Rückweg: `graph_test_ingest`, CR-GC-327).',
  testMatrixIntegration: '## Integrationsabdeckung (rolled-up)',
  testMatrixNoConnection: '_Keine FUNC↔FUNC-Verbindung in einer FCHAIN deklariert._',
  testMatrixConnHeader: '| Verbindung | via FLOW | FCHAIN | deckende TEST(s) | level | Ergebnis |',
  testMatrixNoCover: '⚠ keine Abdeckung',
  testMatrixConnFooter: (covered: number, total: number, uncovered: number): string =>
    `> ${covered}/${total} deklarierte FUNC↔FUNC-Verbindungen ` +
    `sind über die Kette TEST→REQ←FCHAIN→FUNC abgedeckt · ${uncovered} offen. ` +
    'Nur Paare mit gemeinsamer FCHAIN — Ko-Adjazenz an einer geteilten FLOW ist keine ' +
    'deklarierte Schnittstelle (CR-GC-315). Leeres level/Ergebnis = am TEST nicht gepflegt.',
  intPlanSubtitle: (n: number): string => `${n} MS · Impl-Gates, depends-on Tier-Order. Deterministisch generiert.`,
};

export type FrameTexts = {
  [K in keyof typeof de]: (typeof de)[K] extends string ? string : (typeof de)[K] extends string[] ? string[] : (typeof de)[K];
};

const en: FrameTexts = {
  archTitle: 'Architecture',
  archSubtitle: 'SYS / MOD / FUNC with allocate assignment. Generated deterministically.',
  archStructural: '## Structural nodes',
  archAllocation: '## Allocation (FUNC -allocate-> MOD)',
  archNotAllocated: '⚠ not allocated (R-22)',
  archNoFunc: '| — | no FUNC in the graph |',
  refsSubtitle: 'All traces (source -type-> target), sorted deterministically.',

  changelogSubtitle: (crs) => `${crs} CR, grouped by milestone. Generated deterministically. Never hand-maintained.`,
  implPlanSubtitle: 'MS/CR slices + depends-on, leaf ▲ root. Generated deterministically.',
  implPlanCycle: 'cycle',
  implPlanGroupNote: '> Group: open CRs of the same group run in parallel (no depends-on, no shared file).',

  fmeaSubtitle: (risks, high, verified, withoutFunc) =>
    `Render form of REQ role=risk. ${risks} risks, ${high} with high priority, ${verified} verified, ` +
    `${withoutFunc} ${withoutFunc === 1 ? 'mitigation' : 'mitigations'} without a function. Generated deterministically.`,
  fmeaFunctions: (n) => `${n} functions`,
  fmeaNone: '— no REQ role=risk in the graph (FMEA not yet performed)',
  fmeaOverview: '## Overview (by priority)',
  fmeaOverviewHeader: '| # | Risk | Chain | S | O | D | RPN | AP | Carrier | verified |',
  fmeaRating: 'Rating',
  fmeaChain: 'Chain',
  fmeaAlsoAt: 'also at',
  fmeaUseCase: 'Use case',
  fmeaCarriers: 'Carrier',
  fmeaFinding: 'Finding',
  fmeaAnalysis: 'Analysis',
  fmeaMitigationHeader: '| Mitigation | Wording | Satisfier |',
  fmeaFunctionMissing: '**function missing**',
  fmeaNoMitigation: '| — no mitigation (FM-02) | — | — |',
  fmeaEvidenceHeader: '| Evidence | File | Result | ran on |',
  fmeaUnbound: 'unbound',
  fmeaNoResult: 'no result',
  fmeaNoTest: '| — no test (R-01) | — | — | — |',
  fmeaFooter: (method) => [
    '> RENDER of the risk/mitigation REQ that `se-fmea` wrote through the gate. Rating from',
    '> `severity`/`occurrence`/`detection` (FM-01), mitigation via `compose` (FM-02), RPN = S·O·D,',
    `> AP from \`actionPriority()\` (method: ${method}, catalog threshold),`,
    '> carrier from `riskCarriers()`. "Verified" means: a test whose `testRefs` all carry `passed` (FM-03).',
    '> The view shows the risks that stand as requirements in the model. Failure modes the analysis rated but did not write as a requirement',
    '> stand with rating and rationale in the analysis CR.',
  ],

  conopsSubtitle: (actors, ucs, reqs) =>
    `OpsCon per ISO/IEC/IEEE 29148 §5.2.4, projected from the graph: ${actors} ACTOR, ` +
    `${ucs} UC, ${reqs} operational REQ. Generated deterministically.`,
  conopsNoSys: '— no SYS in the graph —',
  conopsConstraintHeader: '| Constraint | Statement | status |',
  conopsNoConstraint: '| — no system-/actor-bound REQ kind=non-functional in the graph | — | — |',
  conopsConstraintNote: [
    '> System-wide binding non-functional REQ (at the SYS anchor or at an ACTOR).',
    '> A REQ that hangs only at a FUNC/MOD is design and does not appear here.',
  ],
  conopsNoActor: '— no ACTOR in the graph —',
  conopsActorTrigger: 'triggers',
  conopsActorMiddle: 'takes part in',
  conopsActorSink: 'receives from',
  conopsActorSupplier: 'supplies',
  conopsNoUcLink: ' — no UC link in the graph',
  conopsNoUc: '— no UC in the graph —',
  conopsRoleTrigger: 'Triggered by',
  conopsRoleMiddle: 'Takes part',
  conopsRoleSink: 'Receiver',
  conopsRoleSupplier: 'Supplies',
  conopsNoFlow: '— no operational flow described (no FCHAIN) —',
  conopsNoFuncInChain: '— no FUNC in the chain —',
  conopsModesGap: [
    '— **Gap, deliberately open.** 29148 counts modes of operation (normal / degraded /',
    'maintenance / recovery) as ConOps core. The SE ontology has **no',
    'MODE element type**; today a mode travels along as a REQ. A new ElementType needs',
    'family review + contracts bump (drift lock L1/L2), not a local view fix — the',
    'gap stands here instead of being concealed. —',
  ],
  conopsChangesHeader: '| CR | status | Change | Affected elements |',
  conopsNoChange: '| — no CR with relation to UC/REQ/FUNC/MOD in the graph | — | — | — |',
  conopsChangesNote: [
    '> Each CR bundles what it created/changed — not always a new use case,',
    '> often only a function or a requirement. Pure milestone assignments',
    '> (`CR relation MS`) are planning and appear in the changelog view, not here.',
  ],

  srsEmpty: '— no requirement of this kind in the model —',
  srsSubtitle: (reqs) =>
    `Outline per ISO/IEC/IEEE 29148:2018 cl. 9 (BRS, StRS, SyRS): compose=hierarchy, io=order, REQ under its satisfy element. ${reqs} REQ. Generated deterministically.`,
  srsAlsoUnder: 'also under',
  srsAlsoIn: 'also in',
  srsNoSys: '— no SYS element in the graph —',
  srsUseCases: 'Use cases',
  srsActors: 'Actors',
  srsModules: 'Modules',
  srsChainsWithoutUc: 'Function chains without UC',
  srsFuncsWithoutChain: 'Functions without FCHAIN',
  srsReqsWithoutFunc: 'Requirements without function',
  srsDataFlows: 'Data flows',
  srsDataFormats: 'Data formats',

  nfrSubtitle: (n) => `REQ with kinds ∋ "non-functional". ${n} NFR. Generated deterministically.`,
  nfrNone: '| — | no non-functional REQ in the graph | — |',
  icdSubtitle: (schemas, flows) => `${schemas} SCHEMA · ${flows} FLOW. Generated deterministically.`,
  icdExternal: 'defined externally (no realRef)',
  icdNotBound: 'not yet bound (draft)',
  icdNoRealRef: '⚠ no realRef (R-26)',
  rtmSubtitle: (n) => `${n} REQ rows, grouped by origin, sorted by uid within a group. Generated deterministically.`,
  rtmUnassigned: 'without origin',
  rtmHeadCols: '| Requirement level | Carrier in the model | UC | REQ | with TEST | passed | Verification |',
  rtmHeadNoOrigin: 'no compose from SYS, UC or REQ',
  rtmHeadSum: 'Total',
  rtmHeadNote: (stakeholder) =>
    `The level follows from compose only; a REQ under SYS sits under ${stakeholder} even when it describes a solution.`,
  rtmCols: '| REQ | satisfied by | verify (TEST) | allocate (MOD) |',
  rtmLage: (typ, k) =>
    typ === 'FUNC' ? `function tree level ${k}` : typ === 'MOD' ? `module tree level ${k}` : typ === 'FCHAIN' ? 'function chain' : 'system',
  rtmFooter: (gaps) =>
    `> Coverage gap = ${gaps} REQ without verify (R-01). The level follows from compose only ` +
    `(SYS, UC, REQ under REQ); satisfy appears in the column "satisfied by" and does not set the level. ` +
    `Every REQ appears in exactly one section.`,
  testConceptSubtitle: (n) =>
    `${n} TEST — verification levels by the position of the verified requirement, named after Automotive SPICE. Generated deterministically.`,
  testMatrixSubtitle: (n) => `REQ × TEST coverage, ${n} REQ rows. Generated deterministically.`,
  testMatrixNeverRun: '⚠ never run',
  testMatrixHeader: '| REQ | verify edge | run result | verifying TEST(s) |',
  testMatrixCoverage: (verified, total, pct) =>
    `Coverage: ${verified}/${total} REQ with verify edge (${pct}%) · ${total - verified} open (R-01).`,
  testMatrixProven: (passed, total, pct) =>
    `Proven: ${passed}/${total} REQ passed (${pct}%) — an edge is no evidence; ` +
    'a REQ counts here only when EVERY verifying TEST carries `testResult: passed` ' +
    '(return path: `graph_test_ingest`, CR-GC-327).',
  testMatrixIntegration: '## Integration coverage (rolled-up)',
  testMatrixNoConnection: '_No FUNC↔FUNC connection declared in an FCHAIN._',
  testMatrixConnHeader: '| Connection | via FLOW | FCHAIN | covering TEST(s) | level | Result |',
  testMatrixNoCover: '⚠ no coverage',
  testMatrixConnFooter: (covered, total, uncovered) =>
    `> ${covered}/${total} declared FUNC↔FUNC connections ` +
    `are covered via the chain TEST→REQ←FCHAIN→FUNC · ${uncovered} open. ` +
    'Only pairs with a shared FCHAIN — co-adjacency at a shared FLOW is not a ' +
    'declared interface (CR-GC-315). Empty level/result = not maintained on the TEST.',
  intPlanSubtitle: (n) => `${n} MS · impl gates, depends-on tier order. Generated deterministically.`,
};

const TABLE: Record<FrameTextLanguage, FrameTexts> = { de, en };

/** Die Rahmentexte der Sprache aus `config.frameTextLanguage`. */
export function frameTexts(language: FrameTextLanguage): FrameTexts {
  return TABLE[language];
}
