# CR-GC-1255: Typbindung: Antwortverträge der Werkzeuge, Klasse „nicht prüfbar“ abschaffen

**Erstellt:** 2026-12-31
CR-GC-1245 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2026-12-31 nach CR-GC-1245. Fünf CR bringen die 50 Funktionen, die die Typbindung heute nicht prüfen kann, auf null, je einer für eine Ursache. Reihenfolge: Lesewege, indirekte Aufrufe, mehrere Operationen, Methoden, Werkzeuge. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12. Dieser CR kommt zuletzt, weil er die Klasse „nicht prüfbar“ abschafft.

## Befund

Gemessen am 2026-12-31 auf `10ec2547`: `node dist/cli.js typbindung` meldet 16 Werkzeuge als „nicht prüfbar“ mit dem Grund „MCPTool<…> bindet den Typ“. Das trifft nur halb zu. `MCPTool` bindet Eingabe und Antwort des Codes aneinander, vergleicht sie aber nicht mit dem Vertrag im Modell.

Vergleich der Typen im Code mit den Verträgen der 16 Werkzeuge: Die Anfrage nennt bei allen dasselbe Schema. Bei der Antwort (Zuweisung im Typprüfer) passen elf, fünf nicht oder nur scheinbar:

| Funktion | Vertrag im Modell | Antwort im Code |
|---|---|---|
| FUNC-graph-reseed-tool | die ganze Modelldatei (SCHEMA-ontology-json) | `{ reseeded, nodes, edges }` — Typfehler |
| FUNC-rules-tool | ein einzelner Regelbefund (SCHEMA-rule-violation) | Liste mit Zählern, Umfang und Abdeckung — Typfehler |
| FUNC-authoring-guide | SCHEMA-steering-channel, ohne Zod-Vertrag | Liste erlaubter Kanten, Typ nur im Code |
| FUNC-graph-readiness | SCHEMA-readiness-report | 12 weitere Felder, die der Vertrag nicht nennt |
| FUNC-graph-merge-tool | SCHEMA-branch-merge-report | ein weiteres Feld (`graphVersion`) |

Zwei weitere Funktionen haben dieselbe Ursache, einen fehlenden oder falschen Antwortvertrag:

- FUNC-read-tools: sechs Werkzeuge in `src/surface/read.ts`; das Modell kennt als Antwort nur den Format-E-Text und die Antwort von `graph_get_node`.
- FUNC-guardrails-content: gibt den Text der `GRAPHCODE.md` zurück; das Modell nennt SCHEMA-steering-channel. Der ist nach Entscheidung vom 2026-11-23 bewusst ohne Zod-Vertrag, aber nur für Hinweise, die in einer anderen Antwort mitreisen.

## Ziel

- Jedes Werkzeug antwortet nach einem Vertrag, der im Modell steht und alle Felder nennt.
- Die Typbindung vergleicht Eingabe und Antwort jedes Werkzeugs mit dem Modell.
- „Nicht prüfbar“ gibt es nicht mehr: Kann der Generator eine Funktion nicht prüfen, ist das ein Fehler.

## Umfang

- Antwortverträge als Zod-Schema für die fünf Werkzeuge der Tabelle und für die Lese-Werkzeuge ohne Vertrag; der Handler parst seine Antwort. Typen, die nur im Code stehen, entfallen.
- FUNC-graph-readiness: Die Zusatzfelder des Hosts stehen in einem eigenen Vertrag, der den Bericht aus `@sigloch/graphcode-client` erweitert.
- FUNC-guardrails-content: Vertrag für Markdown-Text; geprüft wird zuerst, ob SCHEMA-markdown-text passt.
- Generator `src/projections/typbindung.ts`: Für ein Werkzeug schreibt er eine Zeile für das Eingabe-Schema und eine für die Antwort des Handlers. Flüsse mit SCHEMA-steering-channel zählen nicht als Antwort, wenn das Werkzeug daneben eine gebundene Antwort hat.
- Die Antwort wird auf unbekannte Felder geprüft, nicht nur auf fehlende; sonst bleiben Fälle wie `graph_readiness` unsichtbar.
- Die Klasse „nicht prüfbar“ entfällt aus dem Vertrag der Befunde. Ein nicht prüfbarer Fall beendet `graphcode typbindung` mit Exit-Code ungleich null und nennt Funktion und Grund.

## Abnahme

- `node dist/cli.js typbindung`: alle Blatt-Funktionen gebunden, 0 nicht prüfbar, Exit-Code 0.
- Rot-Proben: ein Feld der Antwort umbenannt, ein Feld zusätzlich geliefert, ein Fluss ohne Partner angelegt; jede wird rot.
- Vertragstest je neuem Schema unter `tests/vertrag/`, vorher rot gesehen.
- Die Antworten der Werkzeuge sind für denselben Modellstand vorher und nachher gleich (Vergleich der JSON-Ausgabe), außer wo „Im Bau entschieden“ eine Änderung nennt.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler, RC-08, RC-09, RC-12 und RC-13 ohne Befund.
- `npm run type-check` grün, ohne neues `@ts-expect-error` und ohne neues `as any`.
- `npm run verify:code` grün.

## Übernommen aus CR-GC-1254 (2027-01-01)

- **Anfrage-Flüsse der Schreibkette:** `graph_mutate` und `graph_test_ingest` nutzen `serializeToolWrite` und `recordAudit`, im Modell stehen dazu nur die Flüsse der anderen Rufer. Die fehlenden Flüsse sind mit Codebeleg ergänzt.

## Nicht in diesem CR

- Eigene Verträge für die Hinweiskanäle: Entscheidung des Autors vom 2026-11-23 bleibt.
- Antworten kürzen oder Felder streichen: betrifft Clients außerhalb dieses Repos und braucht einen eigenen CR.
- CR-GC-1123 (Nutzung je Werkzeug messen): Messung, nicht Vertrag.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wie wird ein Werkzeug deklariert? | `{ … } satisfies MCPTool<Eingabe, Antwort>`, nicht als annotierter Typ. | Nur so sieht der Generator, was der Handler wirklich liefert. Ein annotiertes Werkzeug ist ein Fehler der Typbindung. |
| Was tut die Typbindung mit einem Fall, den sie nicht prüfen kann? | Sie bricht ab und nennt Funktion und Grund. | Eine dritte Klasse neben grün und rot sammelt ungeprüfte Fälle. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Antworten unverändert:** Der Handler parst und gibt das Original zurück. Verglichen wurden 88 Aufrufe auf demselben Modellstand; Unterschiede nur in Zeitstempeln, Audit-Kennungen, Messdauer und Temp-Pfaden.
- **Abdeckung im Readiness-Bericht:** Der Vertrag nutzt `ImportCoverageSchema` und `CallCoverageSchema` aus der Messung. Die Feldprüfung hatte gezeigt, dass eine eigene Nachbildung drei Felder nicht nannte.
- **Nicht kompatible Exporte:** `TypbindungBefundSchema` entfällt. `TypbindungErgebnisSchema` trägt `gebunden` statt `befunde`. Neu ist die Fehlerklasse `TypbindungNichtPruefbar`. `AttributeHint` ist aus dem Schema abgeleitet.
- **Anfrage-Verträge für `graph_merge` und `graph_sicht`:** Im Modell steht jetzt das Eingabe-Schema des Werkzeugs (SCHEMA-graph-merge-anfrage, SCHEMA-graph-sicht-anfrage).
- **Entfernt, weil ohne Fluss:** SCHEMA-format-e, SCHEMA-branch-log, SCHEMA-sicht-anfrage mit ihren Vertragstests; FLOW-formatE-artifact-read-tools ist durch die Antwort-Flüsse je Lese-Werkzeug ersetzt.
- **Anfrage-Flüsse der Schreibkette:** Über die im Abschnitt „Übernommen“ genannten hinaus hat auch `graph_merge` den Fluss zu `serializeToolWrite`; der Codebeleg ist derselbe.
- **Zugabe im Handler:** `graph_authoring_guide` baut seine Antwort in einem Ausdruck, damit der abgeleitete Typ beide Formen trägt.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2557, Tiefe 1, Wurzeln: `FUNC-audit-stats`, `FUNC-authoring-guide`, `FUNC-deduce-tests`, `FUNC-graph-export-snapshot`, `FUNC-graph-generate-tool`, `FUNC-graph-help`, `FUNC-graph-import-doc-structure`, `FUNC-graph-merge-tool`, `FUNC-graph-metrics`, `FUNC-graph-readiness`, `FUNC-graph-reseed-tool`, `FUNC-graph-suggest`, `FUNC-rules-tool`, `FUNC-sicht-werkzeug`, `FUNC-test-ingest`, `FUNC-test-report`, `FUNC-read-tools`, `FUNC-guardrails-content`._

Reichweite: 106 Elemente (FLOW 82, FUNC 24); Blackbox-Rand 57, nicht geoeffnet.

Dateien (realRef, 21):
- src/kernel/harness.ts
- src/kernel/hooks.ts
- src/loop/suggest.ts
- src/projections/export.ts
- src/projections/incose.ts
- src/projections/metrics.ts
- src/projections/report-help.ts
- src/projections/report.ts
- src/projections/sicht-ablage.ts
- src/projections/sicht-werkzeug.ts
- src/projections/testreport.ts
- src/surface/audit.ts
- src/surface/host-shim.ts
- src/surface/import-code-verb.ts
- src/surface/import-doc-tool.ts
- src/surface/mcp-tools.ts
- src/surface/read.ts
- src/surface/scaffold-docs.ts
- src/surface/sysml-verbs.ts
- src/surface/tool-context.ts
- src/surface/write.ts

Tests (`graph_tests`, 172):
- tests/answer-contracts-help-get-node.test.ts
- tests/audit.rules-passed.test.ts
- tests/audit.skill-und-feuerbild.test.ts
- tests/audit.stats.test.ts
- tests/commit-ruecknahme.test.ts
- tests/contracts.kernel.test.ts
- tests/contracts.surface.test.ts
- tests/evaluation.rule-catalog.test.ts
- tests/export-graph-guard.test.ts
- tests/exporter.test.ts
- tests/flow-vertraege.test.ts
- tests/gate.urteilt-und-speichert.test.ts
- tests/graphcode-md-kontextgrenze.test.ts
- tests/harness-handle.test.ts
- tests/harness.import-rejected-traces.test.ts
- tests/import-doc-grenzen.test.ts
- tests/import-doc-tool.test.ts
- tests/mcp.authoring-guide.test.ts
- tests/mcp.export-guard.test.ts
- tests/mcp.help.test.ts
- tests/mcp.impact.test.ts
- tests/mcp.merge.test.ts
- tests/mcp.mutate-input.test.ts
- tests/mcp.reseed.test.ts
- tests/mcp.suggest.test.ts
- tests/mcp.tests-deduction.test.ts
- tests/metrics.test.ts
- tests/mutate.schema-guard.test.ts
- tests/mvp-e2e.test.ts
- tests/rc04.erzeuger-parst-loop-projections.test.ts
- tests/rc04.kern-erzeuger-parst.test.ts
- tests/rc04.surface-erzeuger-parst.test.ts
- tests/readiness-conformance-skip.test.ts
- tests/readiness.erzeuger-parst.test.ts
- tests/rules-abgenommen-getrennt.test.ts
- tests/rules-scope.test.ts
- tests/schema-parse-at-interface.test.ts
- tests/sicht-werkzeug-schritte.test.ts
- tests/sitzung-kpi.test.ts
- tests/skill-nennt-parameter.test.ts
- tests/steering.steer-causality.test.ts
- tests/steuerwert.gleich-nach-r6-entfernung.test.ts
- tests/suggest.add-node.test.ts
- tests/suggest.gleiche-vorschlaege.test.ts
- tests/suggest.merge.test.ts
- tests/suggest.ranks-the-delivered-edit.test.ts
- tests/suggest.rehang.test.ts
- tests/target-profile.test.ts
- tests/test-auswahl.graph-tests-fehlende-datei.test.ts
- tests/test-selection.audit.test.ts
- tests/test-von-hand.test.ts
- tests/testreport.ingest-datei-und-faelle.test.ts
- tests/testreport.kopf-bindung.test.ts
- tests/testreport.ruecknahme.test.ts
- tests/testreport.test.ts
- tests/testreport.touched-uids.test.ts
- tests/testreport.ungueltige-testrefs.test.ts
- tests/tool-context.test.ts
- tests/tool-contract.test.ts
- tests/uid-schreibweise.test.ts
- tests/umbau-ausloeser.test.ts
- tests/verlauf.test.ts
- tests/vertrag/SCHEMA-audit-record.vertrag.test.ts
- tests/vertrag/SCHEMA-audit-stats-input.vertrag.test.ts
- tests/vertrag/SCHEMA-audit-stats.vertrag.test.ts
- tests/vertrag/SCHEMA-authoring-guide-input.vertrag.test.ts
- tests/vertrag/SCHEMA-batch-for-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-batch-for-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-befund-einordnen-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-befund-einordnung.vertrag.test.ts
- tests/vertrag/SCHEMA-bericht-fehlt.vertrag.test.ts
- tests/vertrag/SCHEMA-branch-log.vertrag.test.ts
- tests/vertrag/SCHEMA-branch-merge-report.vertrag.test.ts
- tests/vertrag/SCHEMA-chain-metrics.vertrag.test.ts
- tests/vertrag/SCHEMA-context-input.vertrag.test.ts
- tests/vertrag/SCHEMA-elements-input.vertrag.test.ts
- tests/vertrag/SCHEMA-evaluate-all-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-evaluation.vertrag.test.ts
- tests/vertrag/SCHEMA-expand-input.vertrag.test.ts
- tests/vertrag/SCHEMA-export-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-export-graph-json-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-graph-json-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-export-input.vertrag.test.ts
- tests/vertrag/SCHEMA-export-markdown-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-marke.vertrag.test.ts
- tests/vertrag/SCHEMA-format-e.vertrag.test.ts
- tests/vertrag/SCHEMA-function-criticality.vertrag.test.ts
- tests/vertrag/SCHEMA-geladenes-zielprofil.vertrag.test.ts
- tests/vertrag/SCHEMA-generate-input.vertrag.test.ts
- tests/vertrag/SCHEMA-generation-request.vertrag.test.ts
- tests/vertrag/SCHEMA-generation-step.vertrag.test.ts
- tests/vertrag/SCHEMA-get-edges-input.vertrag.test.ts
- tests/vertrag/SCHEMA-get-node-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-get-node-input.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-held-back-traces-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-help-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-help-input.vertrag.test.ts
- tests/vertrag/SCHEMA-hinweis-aus-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-hinweis-aus-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-impact-input.vertrag.test.ts
- tests/vertrag/SCHEMA-impact-slice.vertrag.test.ts
- tests/vertrag/SCHEMA-impacted-tests.vertrag.test.ts
- tests/vertrag/SCHEMA-import-doc-limits.vertrag.test.ts
- tests/vertrag/SCHEMA-import-doc-structure-input.vertrag.test.ts
- tests/vertrag/SCHEMA-import-doc-structure-result.vertrag.test.ts
- tests/vertrag/SCHEMA-intent-coverage-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-intent-coverage-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-kanten-ohne-muster.vertrag.test.ts
- tests/vertrag/SCHEMA-kontextgrenze.vertrag.test.ts
- tests/vertrag/SCHEMA-live-test-cases-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-live-test-cases.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-text.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-view.vertrag.test.ts
- tests/vertrag/SCHEMA-mcp-tool.vertrag.test.ts
- tests/vertrag/SCHEMA-metrics-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-metrics-input.vertrag.test.ts
- tests/vertrag/SCHEMA-mit-getragenen-req-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-of-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-of-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-module-metrics.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-command.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-result.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-paketstand.vertrag.test.ts
- tests/vertrag/SCHEMA-readiness-input.vertrag.test.ts
- tests/vertrag/SCHEMA-readiness-report.vertrag.test.ts
- tests/vertrag/SCHEMA-regelbefunde.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-reseed-input.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-catalogs-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-catalogs.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-violation.vertrag.test.ts
- tests/vertrag/SCHEMA-rules-get-violations-input.vertrag.test.ts
- tests/vertrag/SCHEMA-schnitt-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-schnitt-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-ablage-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-aufgeloest.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-ausschnitt.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-befund.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-bild.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-rueckmeldung.vertrag.test.ts
- tests/vertrag/SCHEMA-sitzungsgedaechtnis.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-steering-snapshot.vertrag.test.ts
- tests/vertrag/SCHEMA-store-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-violation-context-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-suggest-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-suggest-input.vertrag.test.ts
- tests/vertrag/SCHEMA-take-steering-snapshot-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-test-ingest-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-test-ingest-input.vertrag.test.ts
- tests/vertrag/SCHEMA-test-report-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-test-report-input.vertrag.test.ts
- tests/vertrag/SCHEMA-test-selection.vertrag.test.ts
- tests/vertrag/SCHEMA-testergebnis-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-testergebnis.vertrag.test.ts
- tests/vertrag/SCHEMA-tests-input.vertrag.test.ts
- tests/vertrag/SCHEMA-tool-context.vertrag.test.ts
- tests/vertrag/SCHEMA-verlauf-request.vertrag.test.ts
- tests/vertrag/SCHEMA-verlauf.vertrag.test.ts
- tests/vertrag/SCHEMA-vitest-bericht-text.vertrag.test.ts
- tests/vertrag/SCHEMA-vitest-dateien.vertrag.test.ts
- tests/vertrag/SCHEMA-work-set.vertrag.test.ts
- tests/vertrag/SCHEMA-write-snapshot-stamp-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-bericht.vertrag.test.ts
- tests/vorspann.test.ts
- tests/werkzeug-register-typ.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
