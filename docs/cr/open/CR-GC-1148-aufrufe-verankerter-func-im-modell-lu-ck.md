# CR-GC-1148: Aufrufe verankerter FUNC im Modell: Lücke zählen, Aufrufer ohne FUNC entscheiden

**Erstellt:** 2026-12-14

---

## Befund

Bei 3 von 5 geprüften Symbolen mit eigenem FUNC-Knoten (Modell Version 2051) fehlen echte Aufrufer in `graph_impact`. Ursache ist in den drei Fällen verschieden.

| Symbol (FUNC) | Aufrufer im Code | Aufrufer verankert? | Modell-Lage |
|---|---|---|---|
| `toOntologyGraph` (FUNC-to-ontology-graph) | `measureSteer` (src/kernel/measure/fit-advisory.ts:75, :86), `renderIcd` (src/projections/incose.ts:91) | nein: kein FUNC mit `realRef` auf diese Dateien | kein FLOW; RC-13 prüft den Aufruf nicht |
| `bindToolsToHarness` (FUNC-bind-tools) | `openMeasured` (src/surface/measured.ts:206) | nein: kein FUNC mit `realRef` auf src/surface/measured.ts | kein FLOW; RC-13 prüft den Aufruf nicht |
| `generationStep` (FUNC-generation-step) | `vorschlagNachAnwendung` (src/loop/next-step.ts:135, im Rückruf `rechne`) = FUNC-vorschlag | ja | FLOW vorhanden: FUNC-generation-step -io-> FLOW-generation-step-vorschlag -io-> FUNC-vorschlag. `graph_impact` folgt nur eingehenden Kanten, der FLOW läuft aber von generationStep zum Aufrufer (Antwortrichtung) |

Diagnose, warum RC-13 schweigt:

1. Fälle 1 und 2: Die Hypothese stimmt. RC-13 sucht einen Aufrufweg von einer verankerten FUNC zu einer anderen (`graph_help RC-13`: „from one anchored FUNC … to another"). `measureSteer`, `renderIcd` und `openMeasured` stehen in keiner verankerten FUNC (geprüft an allen 163 FUNC mit `graph_elements`, Stand 2051). Die Regel sieht diese Aufrufe darum nicht.
2. Fall 3: Das ist keine Lücke im Modell. Der FLOW existiert. Die Lücke liegt in der Richtung: Der Aufrufer hängt am Antwort-FLOW, nicht an einem Anfrage-FLOW (FAQ aufruf-modellieren: der Anfrage-FLOW trägt die Eingaben). `graph_impact` zeigt Aufrufer deshalb nicht.
3. `rules_get_violations({scope:"all"})` kann „kein RC-13-Befund" nicht von „nicht ausgewertet" trennen: RC-12 und RC-13 stehen dort unter `notInGate`, und die Antwort enthält keinen Befund dieser Regeln. Die Auswertung von RC-12/RC-13 läuft in `conformanceEvaluation` (src/kernel/conformance.ts) und im pre-commit-Skript scripts/commit-pruefung.mjs, dort nur für gestagte Dateien. Der Lauf von `conformanceEvaluation` über das ganze Modell wurde in der Diagnose nicht ausgeführt (ungeprüft).
4. Gegenhypothese „Aufrufkanten sehen den Aufruf nicht": ungeprüft. `call-edges.ts` löst Rückrufe und Methoden auf (Kopfkommentar); ob der Aufruf in `rechne` (Fall 3) als Kante vorliegt, wurde nicht gelesen.

Größe der Lücke: nicht gemessen. Anhaltspunkt aus `rules_get_violations({scope:"all"}).callCoverage`: checked 311, unbound 117, outOfScope 20, async 29, anchored 107. Die Bedeutung dieser Zähler ist ungeprüft (kein `graph_help`-Eintrag); sie belegen die Zahl der Aufrufstellen ohne verankerte FUNC nicht. Die Zählung ist deshalb Abnahme 1.

## Zählung (Abnahme 1, Stand 2026-12-14, Modell Version aus `docs/graph/graphcode.graph.json`, Code HEAD 483f8e2c + ungestagte Änderungen)

**Verfahren.** Wegwerf-Store über `openMeasured` (graphcode `dist`, `repoRoot` = dieses Repo, nur gelesen). Daraus `extractCodeFacts` (liefert `callEdges` und `callScope` aus `extractCallFacts`) und die Regeln aus `@sigloch/contracts/se`. Kontrolle: `callCoverage` aus diesem Lauf = `{checked 311, unbound 117, outOfScope 20, async 29, syncUnknown 0, anchored 107}`, gleich dem Wert aus `rules_get_violations({scope:"all"})`. RC-12 = 0 Befunde, RC-13 = 0 Befunde, `funcCalls` = 180 Paare (Weg bis 3 Kanten). Kein neuer Extraktor; nur die Einordnung je Kante ist neu (Skript im Scratchpad, nicht im Repo). Je Kante: Ziel-FUNC = innerste FUNC, deren `realRef.symbol` ein Glied des Ziel-Pfads ist (dieselbe Regel wie `funcCalls`); Aufrufer-FUNC ebenso; Kanten, bei denen beide dieselbe FUNC sind, zählen nicht (71).

**Einheit.** Eine Kante in `callEdges` = ein Paar (aufrufendes Symbol, aufgerufenes Symbol), nicht eine Aufrufstelle. Sie trägt keine Zeile und kein Kennzeichen für async oder außerhalb des Umfangs. Gezählt sind direkte Kanten (ein Aufruf). Die Zeile in der Liste ist eine Suche nach dem Namen des Aufgerufenen im Rumpf des Aufrufers: Näherung, nicht aus den Kanten, ungeprüft außer bei den drei Fällen der Befund-Tabelle (:75, :91, :206 stimmen).

| Gruppe | Kanten | verschiedene Aufrufer-Symbole |
|---|---|---|
| 1 Aufrufer verankert, FLOW zwischen beiden FUNC (125 mit sync-FLOW, 1 nur async-FLOW) | 126 | 53 |
| 2 Aufrufer verankert, kein FLOW | 0 | 0 |
| 3 Aufrufer ohne verankerte FUNC | 63 (62 verschiedene Paare Aufrufer/Ziel-FUNC) | 45 in 24 Dateien |
| 4 außerhalb `callScope` | 0 | 0 |
| Nicht gezählt: Aufrufer und Ziel dieselbe FUNC | 71 | |
| Nicht gezählt: Ziel ohne verankerte FUNC | 1063 | |
| Summe aller Kanten | 1323 | |

Gruppe 2 ist leer: übereinstimmend mit RC-13 = 0. Gruppe 4 ist leer, weil `callEdges` nur Aufrufer aus `callScope` enthalten; async ist in den Kanten nicht gekennzeichnet, nur am FLOW (`sync: async`). Der eine async-FLOW steht in Gruppe 1.

**Was `callCoverage` zählt.** Die Einheit ist das Paar (Erzeuger-FUNC, Abnehmer-FUNC) eines FLOW, nicht der Aufruf (Quelle: `callCoverage` und `flowPairs` in `@sigloch/contracts/se`, `call-rules.js`). `checked` 311: synchrone Paare, beide FUNC verankert und beide Dateien in `callScope`; nur diese beurteilt RC-12. `unbound` 117: synchrone Paare, bei denen mindestens eine FUNC kein `realRef` mit Symbol hat. `outOfScope` 20: beide verankert, aber eine Datei liegt nicht in `callScope`. `async` 29: Paare an FLOW mit `sync: async`; RC-12 prüft sie nicht. `anchored` 107: FUNC mit `realRef`-Symbol in `callScope`. Keiner der Zähler zählt Aufrufe ohne FLOW; die Lücke dieses CR (Gruppe 3) taucht in `callCoverage` nicht auf, weil RC-13 und der Zähler nur FLOW-Paare bzw. Aufrufe zwischen zwei verankerten FUNC kennen.

**Gruppe 3: Lücke (Aufrufer ohne verankerte FUNC).** Dateien mit den meisten Kanten: src/kernel/harness.ts 15, src/surface/mcp-tools.ts 5, dann gleichauf mit 4 src/projections/verlauf.ts, src/surface/host.ts, src/surface/mcp-server.ts; danach 3 in src/projections/graphcode.ts und src/projections/test-selection-audit.ts. Die drei Fälle der Befund-Tabelle (`measureSteer`, `renderIcd`, `openMeasured`) stehen darin. Fall 3 (`vorschlagNachAnwendung` -> `generationStep`) steht in Gruppe 1.

| Ziel-FUNC | aufrufendes Symbol | Datei:Zeile (Näherung) |
|---|---|---|
| FUNC-extract-mode-machines | collectFacts | src/kernel/conformance.ts:284 |
| FUNC-to-ontology-graph | nearDuplicateFindings | src/kernel/evaluation.ts:169 |
| FUNC-evaluate-rules | Gate.basis | src/kernel/gate.ts:75 |
| FUNC-graph-store | Gate.basis | src/kernel/gate.ts:74 |
| FUNC-claim-store-lock | GraphCodeHarness | src/kernel/harness.ts:133 |
| FUNC-graph-store | GraphCodeHarness | src/kernel/harness.ts:131 |
| FUNC-graph-store | GraphCodeHarness.close | src/kernel/harness.ts:418 |
| FUNC-evaluate-rules | GraphCodeHarness.evaluateRules | src/kernel/harness.ts:378 |
| FUNC-graph-store | GraphCodeHarness.evaluateRules | src/kernel/harness.ts:378 |
| FUNC-graph-store | GraphCodeHarness.getGraph | src/kernel/harness.ts:225 |
| FUNC-graph-store | GraphCodeHarness.importGraph | src/kernel/harness.ts:391 |
| FUNC-import | GraphCodeHarness.importGraph | src/kernel/harness.ts:391 |
| FUNC-open-store | GraphCodeHarness.initialize | src/kernel/harness.ts:215 |
| FUNC-list-elements | GraphCodeHarness.listElements | src/kernel/harness.ts:309 |
| FUNC-graph-store | GraphCodeHarness.loadGraph | src/kernel/harness.ts:220 |
| FUNC-mutate | GraphCodeHarness.mutateWithStates | src/kernel/harness.ts:356 |
| FUNC-mutate | GraphCodeHarness.probeMany | src/kernel/harness.ts:368 |
| FUNC-graph-store | GraphCodeHarness.seedFromJson | src/kernel/harness.ts:391 |
| FUNC-seed-from-json | GraphCodeHarness.seedFromJson | src/kernel/harness.ts:399 |
| FUNC-to-ontology-graph | measureSteer | src/kernel/measure/fit-advisory.ts:75 |
| FUNC-to-ontology-graph | steerAdvisoryFrom | src/kernel/measure/fit-advisory.ts:86 |
| FUNC-to-ontology-graph | computeMetricsAfter | src/kernel/measure/zug-bericht.ts:69 |
| FUNC-zug-bericht | mitBericht | src/kernel/measure/zug-bericht.ts:178 |
| FUNC-fokusmenge-bilden | stepCore | src/loop/generate-step-core.ts:82 |
| FUNC-intent-abdeckung | stepCore | src/loop/generate-step-core.ts:183 |
| FUNC-graph-json-serialisieren | isCanonicalSnapshot | src/projections/exporter.ts:127 |
| FUNC-to-ontology-graph | renderConOps | src/projections/graphcode.ts:312 |
| FUNC-to-ontology-graph | renderFmea | src/projections/graphcode.ts:122 |
| FUNC-cr-groups | renderImplPlan | src/projections/graphcode.ts:488 |
| FUNC-to-ontology-graph | renderIcd | src/projections/incose.ts:91 |
| FUNC-to-ontology-graph | bindReportTools.trenne | src/projections/report.ts:169 |
| FUNC-select-tests | loadedShare | src/projections/test-selection-audit.ts:470 |
| FUNC-select-tests | recall | src/projections/test-selection-audit.ts:443 |
| FUNC-select-tests | selectForChange | src/projections/test-selection-audit.ts:268 |
| FUNC-resolve-tests-from-code | bindTestReportTools.planeRuecknahme | src/projections/testreport.ts:122 |
| FUNC-stand-verlauf | verlaufAmRepo | src/projections/verlauf-repo.ts:33 |
| FUNC-load-config | verlaufFuerRepo | src/projections/verlauf-repo.ts:51 |
| FUNC-compute-readiness | messeStand | src/projections/verlauf.ts:162 |
| FUNC-evaluate-all | messeStand | src/projections/verlauf.ts:161 |
| FUNC-take-steering-snapshot | messeStand | src/projections/verlauf.ts:163 |
| FUNC-to-ontology-graph | messeStand | src/projections/verlauf.ts:172 |
| FUNC-audit-trail | bindAuditTools.audit_trail.handler | src/surface/audit.ts:214 |
| FUNC-emit-update-event | registerEmitters | src/surface/emit.ts:152 |
| FUNC-gve-sessions | stopViewerIfLastSession | src/surface/gve.ts:276 |
| FUNC-graph-expand | HostBridge.route | src/surface/host.ts:261 |
| FUNC-health-endpoint | HostBridge.route | src/surface/host.ts:205 |
| FUNC-broadcast-diff | HostBridge.start | src/surface/host.ts:121 |
| FUNC-own-kuzu-host | HostBridge.start | src/surface/host.ts:116 |
| FUNC-auto-export | bootHost | src/surface/mcp-server.ts:154 |
| FUNC-bind-tools | bootHost | src/surface/mcp-server.ts:150 |
| FUNC-host-socket | bootHost | src/surface/mcp-server.ts:157 |
| FUNC-bind-tools | buildMcpServer | src/surface/mcp-server.ts:102 |
| FUNC-read-tools | bindToolsWithContext | src/surface/mcp-tools.ts:185 |
| FUNC-tool-context | bindToolsWithContext | src/surface/mcp-tools.ts:173 |
| FUNC-tool-context | withConsultationTracking.handler | src/surface/mcp-tools.ts:86 |
| FUNC-tool-context | withConsultationTracking.handler | src/surface/mcp-tools.ts:91 |
| FUNC-vorschlag-als-batch | withConsultationTracking.handler | src/surface/mcp-tools.ts:92 |
| FUNC-bind-tools | openMeasured | src/surface/measured.ts:206 |
| FUNC-create-harness | openMeasured | src/surface/measured.ts:179 |
| FUNC-erzeuge-typbindung | erzeugeTypbindung | src/surface/typbindung-verb.ts:75 |
| FUNC-to-ontology-graph | erzeugeTypbindung | src/surface/typbindung-verb.ts:55 |
| FUNC-graph-mutate-tool | bindWriteTools | src/surface/write.ts:413 |
| FUNC-group-violations | summarizeViolations | src/surface/write.ts:157 |

**Gruppe 2:** leer.

## Ziel

- Jeder Aufruf einer verankerten FUNC ist im Modell als FUNC io FLOW io FUNC sichtbar, oder der CR begründet, warum nicht.
- Die Lücke ist gezählt und gelistet, getrennt nach drei Ursachen: Aufrufer nicht verankert, FLOW in Antwortrichtung, kein Aufrufweg in `callEdges`.
- `graph_impact` nennt für die drei Fälle die Aufrufer, oder der CR hält fest, dass es sie bewusst nicht nennt.

## Entscheidung des Autors (offen, der CR entscheidet sie nicht)

Ist ein Aufrufer ohne verankerte FUNC (Fälle 1 und 2)
- (a) eine FUNC, die verankert werden muss (`~ FUNC @realRef`, dann verlangt RC-13 den FLOW), oder
- (b) Code, den RC-13 mit prüfen soll (Regeländerung in contracts, Familie-Sache), oder
- (c) bewusst ohne Modell (z. B. Anzeige, Messskript), dann mit Begründung je Fall?

Zweite Frage: Soll `graph_impact` Aufrufer am Antwort-FLOW (Fall 3) mit nennen? Das wäre eine Änderung am Werkzeug in graphcode, kein Modellzug.

## Umfang

In graphcode (dieser Repo):
- Zählung der Aufrufstellen ohne verankerte FUNC aus den vorhandenen Aufrufkanten (`extractCallFacts`, `callEdges`, CR-GC-846); kein neuer Extraktor.
- Liste der Lücken mit Aufrufer, Aufgerufenem, Datei:Zeile und Ursache.
- Nach der Entscheidung des Autors: Modellzug über `graph_mutate` (FUNC verankern, FLOW mit SCHEMA nach FAQ aufruf-modellieren: FUNC io FLOW io FUNC, ein SCHEMA je FLOW, Aufrufe mit gleicher Übergabe auf einen FLOW gebündelt).
- Modell: Kanten `relation` vom CR zu den berührten FUNC, MOD und REQ.

In sigloch-modules (contracts), nicht in diesem CR umgesetzt:
- Antwort (b) wäre eine Regeländerung an RC-13 (Aufrufer ohne Anker). Das ist Familie-Sache: Review und Versionsprung (L1/L2), Umsetzung durch Smeagol. Dieser CR stellt dazu nur die Zählung und die Frage.

## Abnahme

1. Die Zählung und die Liste der Lücken liegen im CR. Beleg: Lauf von `conformanceEvaluation` über das ganze Modell oder gleichwertig mit den vorhandenen `callEdges`; Zahl je Ursache.
2. Der Autor hat die Frage aus „Entscheidung des Autors" beantwortet; die Antwort steht unter „Entscheidungen".
3. Jede Lücke, die der Autor als Lücke wertet, hat einen FLOW nach FAQ aufruf-modellieren, oder der CR begründet je Fall, warum keiner nötig ist. Beleg: `rules_get_violations({scope:"all"})` und `graph_context` auf die berührten FUNC.
4. Nachmessung: `graph_impact` für FUNC-to-ontology-graph, FUNC-bind-tools und FUNC-generation-step nennt die Aufrufer aus der Tabelle (`measureSteer`, `renderIcd`, `openMeasured`, `vorschlagNachAnwendung`) oder der CR nennt den Grund, warum nicht. Vorher-/Nachher-Zahl je Fall im CR.
5. Erfordert die Antwort (b) eine Regeländerung, ist der Folge-CR in sigloch-modules benannt; dieser CR ändert keine Regel.

## Nicht in diesem CR

- Änderung von RC-13 oder einer anderen Regel: contracts, Familie-Sache, nur auf Entscheidung des Autors.
- Änderung von `graph_impact` (Richtung der Kanten): nur wenn der Autor die zweite Frage bejaht, dann eigener CR.
- Umbau des Codes: der CR verschiebt keine Aufrufstelle.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Aufrufer ohne verankerte FUNC (Fälle 1 und 2): (a), (b) oder (c)? | **Entschieden vom Autor am 2026-12-14: Variante (b).** RC-13 meldet auch Aufrufe aus Code ohne verankerte FUNC in eine verankerte FUNC. | Die 63 gezählten Kanten (45 Symbole, 24 Dateien, Gruppe 3) werden damit Befunde. Je Befund entscheidet der Autor zwischen (a), FUNC verankern, und (c), bewusst ohne Modell mit Begründung. Die Regeländerung liegt in contracts (Familie-Sache) und steht im Folge-CR in sigloch-modules, nicht hier. |
| Wo wird die Auswertung von RC-12 und RC-13 in `rules_get_violations` geführt? | RC-12 und RC-13 werden dort bereits ausgewertet; sie stehen unter `notInGate`, weil der Gate-Katalog sie nicht lädt, nicht weil niemand sie fährt. Die Auswertung liegt in graphcode (Code-Fakten und Lauf), die Regeln liegen in contracts. | Beleg: `evaluateAll` (src/kernel/evaluation.ts:295-316) ruft `conformanceEvaluation` und nimmt dessen Regeln aus `skipped`, sobald die Erhebung lief. Die Antwort von `rules_get_violations({scope:"all"})` vom 2026-12-14 führt RC-04, RC-07 und RC-11 als Befunde, `callCoverage` ist nicht null, und `skipped` nennt nur BQ-01 bis BQ-04 und BQ-07, kein RC. Die Regeln RC-12 und RC-13 stehen in contracts: `CODE_CONFORMANCE_RULES`, conformance-rules.ts:898-899, Bewertung in call-rules.ts (`syncFlowNeedsCall`, `callNeedsFlow`). Die Kanten liefert graphcode: src/kernel/call-edges.ts. „0 Befunde" für RC-13 heißt also „ausgewertet, nichts gefunden", nicht „nicht gefahren". Eine Umstellung von `notInGate` ist dafür nicht nötig. Der Befund-Punkt 3 oben (nicht trennbar) trennt sich über `skipped`; ungeprüft bleibt, ob ein Leser `notInGate` so liest. |
| `src/kernel/harness.ts` (15 Kanten): Knoten anlegen? | Erst am Code prüfen, wer die Klasse wirklich ruft; danach, und nur danach, bekommt sie Knoten. | Eine Klasse mit 15 Kanten ist ein Knoten für viele Aufrufer. Ob jede Kante einen Aufrufer trägt oder eine Methode die andere ruft, zeigt erst der Code (Entscheidung des Autors am 2026-12-14). |
| `graph_impact`: Aufrufer am Antwort-FLOW (Fall 3) mit nennen? | **Offen.** Der Autor hat sie nicht entschieden. | Änderung am Werkzeug in graphcode, kein Modellzug; sie entscheidet der Autor, dann eigener CR. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
