# CR-GC-1129: Testauswahl: acht verfehlte rote Tests am Modell und an der Auswahl schließen

**Erstellt:** 2026-12-12

---

Entscheidung des Auftraggebers am 2026-12-12: Die roten Tests, die der Graph-Anteil der Testauswahl hätte treffen müssen und verfehlt hat, werden geschlossen. Zuerst kommt die Messzeile, damit der Verlauf sichtbar ist.

---

## Befund

Auswertung von `docs/messung/testauswahl.jsonl` am 2026-12-12, Spur CODE, ohne die Umgebungstests `distribution` und `lockfile-sync`: 74 rote Tests, 8 im Graph-Anteil, 66 außerhalb. Von den 66:

| Ursache | Fälle |
|---|---|
| Änderung des CR in git nicht auffindbar | 22 |
| Test liest nur geänderte Nicht-Quelldateien (Skill-Text, Modell, Doku) | 21 |
| Test liest keine geänderte Datei | 10 |
| schon im Lauf davor rot | 2 |
| der CR ändert die Testdatei selbst | 1 |
| **Graph hätte treffen müssen** | **8** |
| Spike-Test mit eingetragener Ausnahme, ohne TEST-Knoten | 2 |

Die acht Fälle, mit dem Modell vom 2026-12-12 nachgerechnet:

| Nr. | CR | Roter Test | TEST verifiziert | Geänderte Datei, die der Test lädt | Lücke |
|---|---|---|---|---|---|
| 1 | CR-GC-722 | `mutate.formate-ops` | `REQ-formatE-parity` (erfüllt von `MOD-projections`) | `src/projections/report.ts` | Auswahl: Von einer geänderten FUNC geht `impactedTests` nicht zu den REQ, die ihr MOD erfüllt. |
| 2, 3 | CR-GC-934, CR-GC-964 | `mcp.agent-agnostic` | `REQ-agent-agnostic` (erfüllt von `MOD-surface`), `REQ-mcp-liste-ohne-service-operationen` | `src/loop/generate.ts`, `src/loop/suggest.ts`, `src/projections/report.ts`, `src/projections/testreport.ts`, `src/kernel/measure/test-selection.ts` | Modell: Die Werkzeugliste entsteht aus Werkzeugen von vier Modulen; die REQ hängt nur an `MOD-surface`. |
| 4 | CR-GC-896 | `conformance` | `REQ-graph-code-conformance` | `src/loop/se-plan.ts`, `src/projections/graphcode.ts` | Modell: Der Test prüft jede Quelldatei gegen das Modell; kein Weg von der Datei zur REQ. |
| 5 | CR-GC-1006 | `import-doc-tool` | `REQ-import-doc-skelett` | `src/kernel/conformance.ts`, `src/kernel/evaluation.ts`, `src/kernel/measure/readiness.ts` | Modell: Kein Fluss von `FUNC-graph-import-doc-structure` zu den geladenen Kernfunktionen. |
| 6 | CR-GC-897 | `vorspann` | `REQ-vorspann-ein-ort-je-frage` | `src/surface/scaffold-docs.ts` | Modell: Datei ohne eigenen Knoten. |
| 7, 8 | CR-GC-1048, CR-GC-1006 | `verify-model.completeness` | `REQ-model-lane-fixed-set` | `scripts/model-test-set.trace.cjs`, `scripts/model-test-set.mjs` | Modell: Dateien ohne eigenen Knoten. |

Dazu: `REQ-testspur-passt-zum-diff` hat keinen Erfüller.

`tests/arch.optimization-dry-run.spike.test.ts` (zwei weitere Fälle) steht mit Begründung in `tests/testdateien-ausnahmen.json` und hat deshalb keinen TEST-Knoten. Das ist kein Modellfehler. Die Datei ist der Aufbau von T-O5 in der Leitlinie, lädt 96 Quelldateien und vergleicht gegen feste Zahlen; sie war in zehn CRs rot.

Warum keine Regel die acht Fälle meldet: R-02, R-01, R-19, RC-14 und RC-11 prüfen je ein Glied der Kette Datei, FUNC, REQ, TEST. Keine Regel prüft, ob vom geänderten Code ein Weg zu dem Test führt, der ihn lädt. Die Zahl dazu rechnet `recall` in `src/projections/test-selection-audit.ts`; sie steht in keinem Messstand.

Gegenprobe am ganzen Modell: Der Graph-Anteil trifft 38 % der Tests, die eine Quelldatei direkt importieren (280 von 738). 44 von 129 Quelldateien haben keinen eigenen Knoten; für sie wählt der Graph die Tests des ganzen Moduls.

## Auftrag

0. **Messzeile zuerst (gebaut, Zeile G13).** `npm run messung` schreibt eine Zeile ohne Schwelle nach `docs/messung/stand.json`: Anteil der direkt importierenden Tests, den der Graph-Anteil trifft (`recall`), und Anteil der vom Graphen gewählten Tests, die die geänderte Datei laden. `docs/messung/kennzahlen.md` bekommt die Definition. Stand 2026-12-12: 280 von 738 und 2028 von 5176.
1. **Auswahl messen, dann ändern (Fall 1).** Messen, wie groß die Auswahl je Quelldatei wird, wenn `impactedTests` von einer geänderten FUNC auch zu den REQ ihres MOD geht. Obergrenze nach heutigem Modell: 24 Testdateien mehr (`MOD-kernel`). Ergebnis im CR nennen und dem Auftraggeber vorlegen: Median der Auswahl je Datei vorher und nachher, getroffene direkt importierende Tests vorher und nachher. Nach seiner Freigabe den Weg in `impactedTests` aufnehmen, mit Testfall für Fall 1.
2. **Eigenschaft über mehrere Module (Fälle 2 bis 5).** Die Regeln melden diese Lücken nicht (siehe Befund). Je Fall den Code-Beleg nennen (Datei und Zeile), über den die geänderte Datei den Test erreicht, und den Modellzug danach wählen: fehlender Fluss, fehlende `satisfy`-Kante, oder REQ an den Träger hängen, dessen Teile sie alle betreffen (FAQ `keine-kette-fuer-eigenschaft`, `req-mod-verbindung`). Keine Kante nur für die Zahl.
3. **Dateien ohne eigenen Knoten (Fälle 6 bis 8).** Je Datei nach FAQ `was-ins-modell-code` entscheiden: Knoten anlegen oder begründet ohne Knoten lassen. Betroffen: `src/surface/scaffold-docs.ts`, `scripts/model-test-set.trace.cjs`, `scripts/model-test-set.mjs`.
4. **Spike-Test.** Entscheidung des Auftraggebers: als Messzeile T-O5, 2026-12-12. `tests/arch.optimization-dry-run.spike.test.ts` ist aus der Suite genommen und läuft als `scripts/umbau-messung.mjs` in `npm run messung` (Zeile T-O5). Gebaut.
5. **`REQ-testspur-passt-zum-diff`.** Erfüller eintragen.
6. **Nachmessen.** Die acht Fälle mit dem neuen Stand nachrechnen und im CR nennen, welche der Graph-Anteil jetzt trifft.

## Ergebnis Punkt 1 (gemessen 2026-12-13, Modellstand 1933)

Variante: Von jeder geänderten FUNC geht die Auswahl zusätzlich zu ihrem MOD und von dort zu den REQ, die das MOD erfüllt, und deren TEST. Die anderen FUNC des MOD nimmt sie nicht mit. Gerechnet über die 129 Quelldateien mit Knoten.

| Größe | heute | Variante |
|---|---|---|
| Median der gewählten Testdateien je Quelldatei (Graph-Anteil) | 13 | 28 |
| Summe der gewählten Testdateien | 5176 | 6011 |
| getroffene direkt importierende Tests | 280 von 734 (38 %) | 309 von 734 (42 %) |
| gewählte Tests, die die geänderte Datei laden | 2028 von 5176 (39 %) | 2430 von 6011 (40 %) |
| Fall 1 (`mutate.formate-ops` bei Änderung an `src/projections/report.ts`) | nicht getroffen | getroffen |

64 der 129 Dateien bekommen eine größere Auswahl. Die Variante verdoppelt den Median und trifft 29 Tests mehr. `verify:code` wählt den Test aus Fall 1 heute schon über die Messung (`laedt`, CR-GC-1040). Dem Auftraggeber vorgelegt; `impactedTests` bleibt bis zu seiner Entscheidung unverändert.

## Ergebnis Punkte 2, 3 und 5 (2026-12-13)

Alle acht roten Tests wählt `verify:code` heute über die Messung (`laedt` in `scripts/model-test-set.json` nennt je Test die geänderte Datei). Die Lücke betrifft nur den Graph-Anteil.

| Fall | Code-Beleg | Urteil | Zug |
|---|---|---|---|
| 2, 3 `mcp.agent-agnostic` gegen `report.ts`, `suggest.ts`, `testreport.ts` | `src/surface/mcp-tools.ts:185-193` setzt die Werkzeugliste aus `bindReportTools`, `bindSuggestTools`, `bindTestReportTools` zusammen; der Test prüft Namen, Eingabeschema und Größe der Liste. | Modellfehler: `FLOW-mcp-tool` hat nur `FUNC-graph-suggest` als Erzeuger; fünf weitere Werkzeug-FUNC reichen ihr Werkzeug ebenso an `FUNC-bind-tools`. | Offen, dem Auftraggeber vorgelegt: IO-02 verlangt je Erzeuger einen eigenen FLOW. Das wären fünf neue Flüsse über die Modulgrenze (mehr mit `export.ts` und `metrics.ts`), und der Test hinge dann nur mit einer zusätzlichen `verify`-Kante auf `SCHEMA-mcp-tool` am Weg. |
| 2, 3 gegen `generate.ts`, `test-selection.ts` | Nur über `suggest.ts:38` und `report.ts:43` geladen; keine Assertion liest ihr Ergebnis. | Kein Modellfehler. | keiner; die Messung trägt. |
| 4 `conformance` | `tests/conformance.test.ts:59-78` liest jede Datei, die ein `realRef` nennt. | Eigenschaft über allen gebundenen Code. | keiner (FAQ `ein-erfueller-je-anforderung`, `keine-kette-fuer-eigenschaft`); die Messung trägt. |
| 5 `import-doc-tool` | Die drei Kerndateien lädt der Test über `mcp-tools.ts:36` und `report.ts:28/36/39`; `import-doc-tool.ts` ruft keine davon. | Kein Aufruf, kein Fluss (FAQ `fluss-nur-mit-codebeleg`). | keiner; die Messung trägt. |
| 6 `vorspann` gegen `scaffold-docs.ts` | `tests/vorspann.test.ts:25` importiert `guardrailsContent`; `scaffold.ts:75` ruft es. | Offen, dem Auftraggeber vorgelegt: eigene FUNC für `guardrailsContent`, die fünf REQ von `FUNC-harness-cli` übernimmt, oder kein Knoten (Datei ist Teil der Realisierung von `FUNC-harness-cli`). | noch keiner |
| 7 `verify-model.completeness` gegen `model-test-set.mjs` | `tests/verify-model.completeness.test.ts:21` importiert acht Exporte der Datei. | Modellfehler: `MOD-dev-scripts` hatte kein `path` (FAQ `datei-zu-mod-zuordnung` Punkt 2). | `path: scripts` an `MOD-dev-scripts` gesetzt (Modellstand 1936). |
| 8 gegen `model-test-set.trace.cjs` | Der Test lädt die Datei nicht; er liest ihr Ergebnis `scripts/model-test-set.json`. | Messwerkzeug, erfüllt keine REQ. | derselbe Zug wie Fall 7 ordnet die Datei dem MOD zu. |

**Punkt 5 berichtigt.** `REQ-testspur-passt-zum-diff` ist eine geteilte REQ mit fünf Kindern; jedes Kind hat genau einen Erfüller. Eine geteilte REQ erfüllen nur ihre Teile (FAQ `req-elternteil`, `ein-erfueller-je-anforderung`). Ein Erfüller an der Eltern-REQ wäre falsch und entsteht nicht. Offen und dem Auftraggeber vorgelegt: Kein Kind deckt die Wahl „Spur MODELL oder nicht" im pre-commit-Hook (`scripts/githooks/pre-commit:91-134`); das wäre eine neue Kind-REQ mit FUNC für den Hook.

**Punkt 6, Nachrechnung am Modellstand 1936.** Der Graph-Anteil trifft jetzt Fall 7 und Fall 8 (Weg: Datei, `MOD-dev-scripts`, `FUNC-verify-lane-model`, `REQ-model-lane-fixed-set`, `TEST-verify-model-set`). Die Fälle 1 bis 6 trifft er weiter nicht. Folge des Zugs: Jede Änderung an einem Skript ohne eigenen Knoten wählt zusätzlich die 25 Testdateien des Moduls.

## Ergebnis nach den Entscheidungen vom 2026-12-13 (Modellstand 1938)

Entscheidungen des Auftraggebers: Werkzeugliste beheben; `scaffold-docs.ts` bekommt eine eigene FUNC; die Spurwahl im pre-commit-Hook bekommt eine Kind-REQ mit Test.

| Punkt | Zug | Nachrechnung |
|---|---|---|
| Fälle 2, 3 | Neun FLOW `FLOW-mcp-tool-…` von den Werkzeug-FUNC außerhalb von `MOD-surface` zu `FUNC-bind-tools`, je mit `relation` auf `SCHEMA-mcp-tool`: `rules_get_violations`, `graph_readiness`, `graph_tests`, `graph_help`, `graph_authoring_guide`, `graph_test_ingest`, `graph_generate`, `graph_export`, `graph_metrics`. Je Erzeuger ein FLOW (IO-02). Kein neuer Befund. | Eine Änderung an `report.ts`, `suggest.ts` oder `testreport.ts` wählt jetzt die drei Tests des Werkzeug-Vertrags (`tool-contract`, `SCHEMA-mcp-tool.vertrag`, `werkzeug-register-typ`). `mcp.agent-agnostic` wählt der Graph-Anteil weiter nicht: Der Test ist kein Vertragstest, eine `verify`-Kante auf `SCHEMA-mcp-tool` wäre eine Kante nur für die Zahl. Die Messung wählt ihn. |
| Fall 6 | `FUNC-guardrails-content` (`src/surface/scaffold-docs.ts`, `guardrailsContent`) mit Anfrage- und Antwort-FLOW zu `FUNC-harness-cli`; sie übernimmt fünf REQ von `FUNC-harness-cli`: `REQ-graphcode-md-einstieg`, `REQ-graphcode-md-testauswahl`, `REQ-graphcode-md-zuege`, `REQ-uid-schreibweise-in-startanweisungen`, `REQ-vorspann-ein-ort-je-frage`. Code unverändert: Das Symbol war schon eine eigene Datei mit eigenen Tests. | Getroffen. Eine Änderung an `scaffold-docs.ts` wählt 5 Testdateien, darunter `vorspann`, `sitzung-kpi`, `uid-schreibweise`. |
| Punkt 5 | `REQ-hook-nennt-spur` als sechstes Kind von `REQ-testspur-passt-zum-diff`, erfüllt von `FUNC-precommit-spurwahl` (`scripts/githooks/pre-commit`), verifiziert von `TEST-precommit-spurwahl` (`tests/hooks.pre-commit-spurwahl.test.ts`, vier Fälle am echten Hook im Wegwerf-Repo). Rot gesehen mit verfälschter Spurwahl (2 von 4), grün am unveränderten Hook. | Eine Änderung an einem Skript ohne eigenen Knoten wählt den Test über `MOD-dev-scripts`. |
| Punkt 1 | Entscheidung des Auftraggebers, 2026-12-13: bei 13 bleiben; `impactedTests` unverändert. Akzeptanz 2 (Testfall für Fall 1) entfällt damit. | Fall 1 trifft der Graph-Anteil nicht; die Messung wählt den Test. |

Stand der acht Fälle im Graph-Anteil: 6, 7 und 8 getroffen; 1, 2 und 3 nicht; 4 und 5 sind kein Fall für das Modell. `verify:code` wählt alle acht über die Messung.

Zeile G13 vorher: 280 von 734 (38 %), Summe der Auswahl 5176. Nachher: 281 von 734 (38 %), Summe der Auswahl 5085.

## Akzeptanz

1. Je Fall steht im CR: Code-Beleg, gewählter Zug, Ergebnis der Nachrechnung.
2. Fall 1 hat einen Testfall in der Suite der Testauswahl, der vorher rot war.
3. Die Zeile aus Punkt 0 steht in `stand.json` und `stand.md`; ihr Wert steht vorher und nachher im CR.
4. `rules_get_violations` mit `scope: "all"` meldet keinen neuen Fehler.

## Abgrenzung

- Eine Regel, die den Weg vom Code zum ladenden Test prüft, ist eine Änderung am Regelkatalog in sigloch-modules. Sie entsteht nicht hier; erst zeigt die Messzeile den Verlauf.
- Die 21 Fälle mit Skill-Texten, Modell und Doku bleiben bei der gemessenen Auswahl (CR-GC-1040).
- Die 22 nicht auffindbaren Änderungen untersucht dieser CR nicht.
- Die 44 Quelldateien ohne eigenen Knoten als Ganzes sind Arbeit an der Grenzmenge (T-V4), nicht dieser CR.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Geht die Testauswahl von einer geänderten FUNC zu den REQ ihres MOD? | Nein. Der Graph-Anteil bleibt beim Median von 13 Testdateien je Quelldatei. | Auftraggeber, 2026-12-13: Der Weg wählt 16 % mehr Testdateien und findet keinen roten Test, den die gemessene Auswahl nicht schon wählt. |
| Hat T-O5 eine Schwelle? | Nein. Die Zeile ist ein Messwert, der Züge beurteilen hilft. | Auftraggeber, 2026-12-13. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

Punkt 0 und Punkt 4:

- **Kennung G13.** Die Kennung folgt der Nummer der Größe in `kennzahlen.md` (G3 = Größe 3 … G9 = Größe 9). Die Größe ist die dreizehnte; G8 wäre die Kennung von Größe 8, die schon als T-V4 läuft. Das Dokument heißt jetzt „Die dreizehn Größen".
- **Zwei Zahlen in einer Zeile, nicht zwei Zeilen.** Der Auftrag nennt eine Zeile; beide Verhältnisse stehen im Wert. Eine Schwelle gibt es nicht (`ohne Schwelle`).
- **Funktion `loadedShare` neben `recall`** in `src/projections/test-selection-audit.ts`: dieselbe Schleife über die Quelldateien mit Knoten, dazu die Lade-Karte aus `ctx.loadedByTest`. Ein Test ohne Messung zählt als gewählt, nicht als ladend. Die Datei hat dadurch mehr als 500 Zeilen (vorher 547, jetzt 570); ich habe sie nicht umgebaut, weil der Auftrag nur die neue Funktion nennt. Schnitt der Datei: eigener Punkt.
- **T-O5 steht in `WEITERE`, nicht in `S1`.** Die S1-Zeile der Leitlinie §9.4 nennt T-O5 nicht; `tests/messung.test.ts` hält S1 gleich dieser Zeile. Wie T-O1.
- **Modularität Q = Q des deklarierten Schnitts** (`qDeklariert`, wie der Spike es als erste Zahl druckte); die CNM-Referenz steht nicht im Wert. Innenanteil = Blatt-Verbindungen innerhalb eines MOD ÷ alle Blatt-Verbindungen, wie im Spike.
- **Urteil.** Keins. Entscheidung des Auftraggebers, 2026-12-13: T-O5 läuft ohne Schwelle; der Wert (Züge, Q, Innenanteil vorher und nachher) hilft, Züge zu beurteilen. Die Funktion heißt `wertT_O5`.
- **Messbasis bleibt die eingefrorene Kopie** `tests/fixtures/arch-dry-run.graph.json` (FAQ `test-kein-live-zustand`), damit der Verlauf der Zeile Änderungen an Regeln und Vorschlägen zeigt und nicht Modellwachstum. Die Zeile misst deshalb nicht das lebende Modell.
- **Nur Lauf A.** Der Spike kannte nur diesen einen Lauf (Lauf B ist seit CR-GC-446 zurückgebaut). Nicht übernommen: Befund-Bilanz vor/nach, Projektion auf das Zielprofil und die Reißleinen auf bekannte Vorschlagsklassen. Sie waren feste Erwartungen oder Ausgabe ohne Urteil.
- **Invarianten als Test** `tests/umbau-messung.test.ts`: Hash der Kopie vorher gleich nachher, Wegwerf-Store gelöscht, Store des Repos unberührt (Verzeichnisliste mit Änderungszeit), Kette endet vor der Obergrenze. Eingetragen in `tests/testdateien-ausnahmen.json` als Messung.
- **`scripts/model-test-set.json`** über `npm run verify:model:messen` neu gemessen. Sechs andere Tests führen die gelöschte Spike-Datei noch unter `laedt`, weil sie das Verzeichnis `tests/` lesen und ihre Datei sich nicht änderte; die Einträge sind nach dem Löschen wirkungslos.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
