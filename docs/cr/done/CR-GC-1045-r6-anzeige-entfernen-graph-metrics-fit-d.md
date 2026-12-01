# CR-GC-1045: R6-Anzeige entfernen: graph_metrics.fit, delta in graph_suggest, FitAdvisory und known-answer-set; Steuerwert bleibt

**Erstellt:** 2026-12-01
**Item:** bok/items/ITEM-2026-1771.json (Lane: code)

---

Entscheidung des Autors 01.12.2026: Der Steuerwert (STEER_RULES) bleibt Steuergröße; die Anzeige der sechs Architekturwerte (R6) wird entfernt. R6 ist seit CR-GC-781, -804 und -853 keine Steuergröße mehr, nichts entscheidet danach.

Umfang laut Analyse vom 01.12. (grep über graphcode, graph-view-edit, sigloch-modules):
- graphcode src/kernel/measure/fit-advisory.ts: FitAdvisory, computeFitAdvisory, archMetrics, regressions (regressions ohne Leser). zug-bericht.ts:120 rechnet es bei jedem Probelauf umsonst mit; write.ts:190 löscht es vor der Ausgabe.
- graphcode src/loop/suggest.ts:128,292,315: Feld delta und verdict.fitDelta in graph_suggest (einziger Ausgang von computeFitAdvisory); tool-help.ts:149,178.
- graphcode src/projections/metrics.ts:114,143,169: graph_metrics.fit (kein Skill liest es); Antwortvertrag aus CR-GC-821 anpassen.
- graphcode scripts/known-answer-set.mjs (T-O4, Ergebnis No-Go) und Leitlinie Zeile 388; docs/messung/kennzahlen.md Größe Architecture Fitness.
- Tests: harness.fit-advisory.test.ts, mcp.silent-advisories.test.ts, generate.test.ts u. a.; Spike-Tests, die Δ·w drucken.
- Skill-Texte und Hilfetexte, die delta oder R6 nennen (graphcode .claude/commands, graph-view-edit .claude/commands/se/*).
- graph-view-edit src/behavior-flow.mjs:141: Kommentar nennt computeFitAdvisory.
Nicht anfassen: STEER_RULES, steerScore, steerTerms, takeSteeringSnapshot, steerAdvisory, steeringDelta, lokalesOptimum, SteerSpace.
Folge in sigloch-modules: se-engine metrics(), METRIC_DIMENSIONS, toArray, eigenes Item.

## Akzeptanz

- [x] Vor dem Löschzug: Kanten je Knoten über `graph_get_edges` (Koordinator, Stand 1676); Testliste im Abschnitt „Umfang“.
- [x] grep findet die Namen nur noch in CR-/Archiv-Prosa, in eingefrorenen Fixtures `tests/fixtures/*.graph.json` und in graph-view-edit `docs/mockups/17-wirkketten-vorschlag.html` sowie `docs/project/vorschlag-wirkketten-darstellung.md` (historische Entwürfe, nicht geändert). Kommentar `src/behavior-flow.mjs` in graph-view-edit nachgezogen (7de1784). Steuerwert unverändert: `tests/steuerwert.gleich-nach-r6-entfernung.test.ts`, Festwert vor dem Umbau gemessen, Sabotage-Probe rot.
- [x] Antwortverträge von `graph_metrics` und `graph_suggest` ohne die entfernten Felder; Vertragstests neu erzeugt und grün (Volllauf 01.12., 355 Dateien).
- [x] Leitlinie (T-O4) und `docs/messung/kennzahlen.md` nachgezogen.
- [x] Modellzug (Stand 1678): gelöscht FUNC-fit-advisory, FUNC-arch-fitness, vier FLOW, SCHEMA-fit-advisory, SCHEMA-metric-vector, REQ-advisory-vor-nach, REQ-fitness-sechs-dimensionen, TEST-fit-advisory, TEST-vertrag-fit-advisory, TEST-vertrag-metric-vector; Texte von MOD-kernel-measure, FLOW-gate-verdict, SCHEMA-metrics-answer, TEST-schema-parse-at-interface nachgezogen. Skill se:top-level nennt „steer advisory“.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Bleibt der Steuerwert (STEER_RULES) Steuergröße? | Ja | Autor 01.12.: Leitlinie §3 gilt weiter |
| Bleibt die Anzeige der sechs Architekturwerte (R6)? | Nein, sie wird entfernt | Autor 01.12.: seit CR-GC-781, -804, -853 keine Steuergröße, nichts entscheidet danach |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben. Der Umfang kommt aus grep über Aufrufer und Tests (Stand 2026-12-01, Worktree ITEM-2026-1771).

Entfernt (Code):
- `src/kernel/measure/fit-advisory.ts`: `FitAdvisory`, `archMetrics`, `measure`, `computeFitAdvisory`. Bleibt: `SteerAdvisory`, `steerAdvisoryIsSilent`, `SteerDavor`, `measureSteer`, `computeSteerAdvisory`, `steerAdvisoryFrom`. Der Dateiname bleibt, weil das Modell ihn bindet.
- `src/kernel/measure/zug-bericht.ts`: Feld `fitAdvisory`, `Davor.fit`; Option `fit` heißt jetzt `probe` (steuert nur noch `metricsAfter`). Aufrufer: `src/surface/write.ts:351`, `src/loop/suggest.ts:288`, Tests.
- `src/surface/write.ts`: `dropSilentAdvisories` löscht `fitAdvisory` nicht mehr; `src/surface/mutate-answer.ts`: `ZugBericht.omit({ fitAdvisory })` entfällt.
- `src/loop/suggest.ts`: `verdict.fitDelta`, Feld `delta` je Suggestion (se-engine liefert es weiter; wird verworfen), Eingabe `layer`, Ausgabe `layer`, `advisoryLayer`, `layerMismatch` (alle drei beschrieben nur das Δm). Die Sonde in se-engine misst fest auf `arch` (`SONDEN_EBENE`).
- `src/projections/metrics.ts`: `graph_metrics.fit`; `src/projections/tool-help.ts`: Texte zu `delta` und ℝ⁶.
- `scripts/known-answer-set.mjs` (gelöscht); `scripts/model-test-set.json` neu gemessen.

Tests:
- gelöscht: `harness.fit-advisory.test.ts`, `steering.divergence-two-profiles.test.ts` (Fahrer rankt nach `fitDelta`), `vertrag/SCHEMA-fit-advisory.vertrag.test.ts`.
- umgestellt: `gate.urteilt-und-speichert`, `mcp.suggest`, `metrics`, `schema-parse-at-interface`, `skill-optimize-vorlage`, `steering.convergence-witness.spike`, `suggest.add-node`, `suggest.gleiche-vorschlaege`, `suggest.ranks-the-delivered-edit` (zweite Prüfung, Fahrer gegen ℝ⁶, entfällt), `target-profile`, `work-order`.
- neu erzeugt (`graphcode vertragstest`): `SCHEMA-zug-bericht`, `SCHEMA-suggest-answer`, `SCHEMA-suggest-input`, `SCHEMA-metrics-answer`; `graphcode typbindung`.
- neu: `steuerwert.gleich-nach-r6-entfernung.test.ts` (Festwert `steerAdvisory` je Vorschlag am Selbstmodell `tests/fixtures/perf-basis.graph.json`, vor dem Umbau gemessen).

Nicht angefasst: `METRIC_HELP` (graph_help-Texte zu den sechs Dimensionen), `tests/helpers/witness.ts` und `arch.optimization-dry-run.spike.test.ts` (messen ℝ⁶ selbst über se-engine).
