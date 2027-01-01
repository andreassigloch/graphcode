# CR-GC-1251: Typbindung: Überholte Lesewege aus dem Modell nehmen, Lesen nur über die Harness

**Erstellt:** 2026-12-31
CR-GC-1245 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2026-12-31 nach CR-GC-1245. Fünf CR bringen die 50 Funktionen, die die Typbindung heute nicht prüfen kann, auf null, je einer für eine Ursache. Reihenfolge: Lesewege, indirekte Aufrufe, mehrere Operationen, Methoden, Werkzeuge. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12. Dieser CR kommt zuerst, weil die überholten Kanten auch die Funktionen der späteren CR betreffen.

## Befund

Gemessen am 2026-12-31 auf `10ec2547`: `node dist/cli.js typbindung` meldet 104 gebunden, 50 nicht prüfbar. Bei zehn davon steht „Richtung offen“, weil das Modell einen Datenfluss zeigt, dem im Code kein Aufruf entspricht. Gezählt mit `funcCalls` aus `@sigloch/contracts/se`:

| Fluss | Erzeuger | Leser im Modell | Leser mit Aufruf | Lage im Code |
|---|---|---|---|---|
| FLOW-graph-state | FUNC-graph-store | 20 | 2 (FUNC-harness, FUNC-mutate) | 17 der übrigen 18 lesen über FLOW-harness; FUNC-check-code-conformance bekommt den Graphen in der eigenen Anfrage |
| FLOW-graph-state-eval | FUNC-graph-store | 1 | 0 | `gateViolations` bekommt den Graphen vom Aufrufer |
| FLOW-store-query | FUNC-graph-store | 4 | 0 | Methoden der Harness (`src/kernel/harness.ts`) lesen den Speicher und rufen die Auswertung |
| FLOW-imported-graph | FUNC-import | 1 | 0 | `src/kernel/harness.ts:362`: Die Harness reicht den Import-Zugang des Speichers an `importOntologyGraph` |
| FLOW-audit-record | FUNC-tool-context | 3 | 1 | FUNC-merge-nodes liest das Branch-Log (FLOW-branch-entries), nicht das Audit-Log |
| FLOW-conformance-findings | FUNC-check-code-conformance | 4 | 1 (FUNC-evaluate-all) | Die übrigen bekommen die Befunde aus der Gesamtauswertung |
| FLOW-gate-verdict | FUNC-mutate | 7 | 1 (FUNC-harness) | Werkzeuge rufen die Harness; FUNC-auto-export und FUNC-emit-update-event werden als Hook gerufen |

Betroffen: FUNC-merge-nodes, FUNC-tool-context, FUNC-check-code-conformance, FUNC-mutate, FUNC-import-sysml-verb, FUNC-render-sysml-verb, FUNC-graph-store, FUNC-evaluate-rules, FUNC-import, FUNC-list-elements.

Seit CR-GC-1238 ist FUNC-harness der eine Zugang zum Modell. Die Kanten aus der Zeit davor stehen noch daneben: zwei beschriebene Lesewege für einen im Code. RC-12 meldet das nicht, weil je Fluss ein Aufruf genügt.

## Ziel

- Das Modell zeigt je Lesezugriff den einen Weg, den der Code geht.
- Speicher, Gate und Konformanzprüfung haben im Modell nur Leser, die sie wirklich rufen oder von ihnen gerufen werden.
- Die zehn Funktionen sind geprüft.

## Umfang

- Je Zeile der Tabelle und je Leser ohne Aufruf: am Code belegen, wer die Daten übergibt. Ist der Weg über die Harness schon im Modell, entfällt die alte Kante. Fehlt er, kommt er mit Vertrag dazu, bevor die alte Kante entfällt.
- Flüsse ohne verbleibenden Leser entfallen samt ihrer Einträge in Wirkketten.
- FUNC-auto-export und FUNC-emit-update-event bekommen das Ergebnis des Gates als eigenen Hook-Aufruf von der Funktion, die die Hooks laufen lässt (FUNC-hook-system).
- Zeigt die Prüfung danach eine echte Abweichung der Signatur, wird sie nach dem Muster von CR-GC-1242 gerichtet: eine Anfrage als ein Objekt, Vertrag und Code gleich.
- Code: nur dort, wo eine Signatur abweicht. Generator `src/projections/typbindung.ts` bleibt unverändert.

## Abnahme

- `node dist/cli.js typbindung` meldet keine der zehn Funktionen mehr als „nicht prüfbar“; keine andere Funktion kommt neu hinzu.
- Die Zählung der Tabelle, wiederholt: Jeder Leser jedes verbliebenen Flusses hat einen Aufruf im Code, in einer der beiden Richtungen.
- Die Antwortwege in `graph_metrics` sind vorher und nachher genannt; jede Änderung ist mit einer entfallenen Kante erklärt.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler, RC-08, RC-09, RC-12 und RC-13 ohne Befund.
- `npm run type-check` grün, ohne neues `@ts-expect-error` und ohne neues `as any`.
- `npm run verify:code` grün.

## Nicht in diesem CR

- Funktionen zwischen Funktionsblöcken umlagern: eigener Schritt in ITEM-2026-2130.
- Eine Regel, die je Leser statt je Fluss prüft: Regelkatalog der Familie, nicht dieses Repo. Der Befund geht mit den Zahlen vorher und nachher in den Bericht des CR.
- CR-GC-1148 (Aufrufer ohne verankerte Funktion): zählt die umgekehrte Lücke, Aufruf im Code ohne Fluss im Modell.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Abnahme nur zum Teil erreicht.** Sechs der zehn Funktionen sind neu geprüft (104 auf 109 gebunden). FUNC-import bleibt offen. FUNC-mutate bleibt offen („Richtung offen“ am Gate-Ergebnis), FUNC-graph-store und FUNC-tool-context bieten mehrere Operationen an und brauchen CR-GC-1253. FUNC-session-shutdown ist neu nicht prüfbar: Seiner Kette Sitzungsende fehlt seit dem Wegfall des Export-Lesewegs ein Auslöser.
- **Der Fluss „Importierter Graph“ bleibt** (abweichend von der Tabelle): Der Import schreibt den Speicher wirklich, über den ihm gereichten Zugang (`target.replace`); die Zählung sieht diesen Aufruf nicht. Ohne den Fluss zeigte das Modell den Schreibweg nicht mehr, den der Constraint „Ein Schreibweg“ bewacht. Folge: FUNC-import bleibt nicht prüfbar. Ihn zu entfernen verlangt, den Eintrag in der Erlaubnisliste des Constraints zu streichen.
- **Rest geht an CR-GC-1253** (Abschnitt „Übernommen“): die vier offenen Funktionen, FUNC-session-shutdown und der Anstieg der Ketten ohne Auslöser. Ursache ist dieselbe: mehrere Operationen an einer Funktion.
- **Nachspielen eines Zweigs** nennt in `NachspielZiel` die zwei Aufrufe, die es von der Harness braucht. Mit dem bloßen Vertragstyp wäre der Aufruf im Modell nicht belegbar gewesen (RC-12).
- **Log des Zweigs** ist ein eigener asynchroner Fluss von FUNC-tool-context (schreibt das Protokoll) zu FUNC-merge-nodes (liest die Datei), weil er später gelesen als geschrieben wird.
- **Hooks abweichend vom Umfang:** kein eigener Hook-Fluss von FUNC-hook-system. Der Aufruf läuft über einen Rückruf, den die Prüfung nicht nachweisen kann (RC-12). Die Kanten des Gate-Ergebnisses zu FUNC-auto-export und FUNC-emit-update-event bleiben.
- **Neue Kette Commit-Prüfung:** Die Prüfung beim Commit hat einen eigenen Auslöser; ohne die Kette gingen vier Typbindungen verloren.
- **Warnung „kein Auslöser“** steigt von 5 auf 12 Ketten: Anfragen in die Harness werden nicht modelliert, weil das ihre Typbindung aufhöbe. RC-04 steigt von 93 auf 103 (die neuen Verträge werden nirgends geparst, wie die übrigen der Typbindung).
- **Schnittstellen:** Interne Funktionen nehmen ihre Anfrage als ein Objekt (`listElements`, `gateViolations`, `importOntologyGraph`, `replayBranchLog`, `conformanceEvaluation`, `Gate.apply`). Die öffentlichen Methoden der Harness sind unverändert.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2553, Tiefe 1, Wurzeln: `FUNC-merge-nodes`, `FUNC-tool-context`, `FUNC-check-code-conformance`, `FUNC-mutate`, `FUNC-import-sysml-verb`, `FUNC-render-sysml-verb`, `FUNC-graph-store`, `FUNC-evaluate-rules`, `FUNC-import`, `FUNC-list-elements`._

Reichweite: 68 Elemente (FLOW 52, FUNC 16); Blackbox-Rand 32, nicht geoeffnet.

Dateien (realRef, 12):
- src/kernel/conformance.ts
- src/kernel/element-slice.ts
- src/kernel/gate.ts
- src/kernel/graph-store.ts
- src/kernel/harness-import.ts
- src/kernel/harness.ts
- src/kernel/hooks.ts
- src/kernel/merge.ts
- src/projections/sicht-ablage.ts
- src/surface/create-harness.ts
- src/surface/sysml-verbs.ts
- src/surface/tool-context.ts

Tests (`graph_tests`, 93):
- tests/apply-commands.kinds.test.ts
- tests/audit.code-state.test.ts
- tests/call-edges.test.ts
- tests/cli-pipe-ausgabe.test.ts
- tests/config.test.ts
- tests/conformance.live-test-cases.test.ts
- tests/conformance.test.ts
- tests/conformance.wrapped-symbols.test.ts
- tests/contracts.kernel.test.ts
- tests/contracts.surface.test.ts
- tests/evaluation.near-duplicate.test.ts
- tests/evaluation.reconciliation.test.ts
- tests/flow-vertraege.test.ts
- tests/gate.io02-blocks.test.ts
- tests/gate.single-door.test.ts
- tests/gate.testref-fehlende-datei.test.ts
- tests/gate.urteilt-und-speichert.test.ts
- tests/graph-store.test.ts
- tests/graph-version.start-from-snapshot.test.ts
- tests/harness-handle.test.ts
- tests/harness.gate.test.ts
- tests/harness.import-invariant.test.ts
- tests/harness.import-rejected-traces.test.ts
- tests/host-shim.test.ts
- tests/import-code-verb.test.ts
- tests/import-modus.test.ts
- tests/import-sysml.test.ts
- tests/list-elements.search.test.ts
- tests/mcp.merge.test.ts
- tests/mcp.mutate-answer.test.ts
- tests/mcp.mutate-input.test.ts
- tests/mcp.occ.test.ts
- tests/mcp.violation-context.test.ts
- tests/mit-harness.test.ts
- tests/mode-machines.test.ts
- tests/mutate.schema-guard.test.ts
- tests/nd-similarity.test.ts
- tests/no-default-policy-when-judging.test.ts
- tests/occ-delta.test.ts
- tests/policy-herkunft.test.ts
- tests/readiness.steer.test.ts
- tests/render-sysml.test.ts
- tests/rig-measured.test.ts
- tests/snapshot-drift.test.ts
- tests/steering.measurement-path.test.ts
- tests/store-lock.test.ts
- tests/store-zwei-schreiber.test.ts
- tests/tool-context.test.ts
- tests/tool-contract.test.ts
- tests/vertrag/SCHEMA-arbeitsmenge-aus-audit-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-audit-record.vertrag.test.ts
- tests/vertrag/SCHEMA-branch-log.vertrag.test.ts
- tests/vertrag/SCHEMA-branch-merge-report.vertrag.test.ts
- tests/vertrag/SCHEMA-codestand.vertrag.test.ts
- tests/vertrag/SCHEMA-emit-trajectory-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-export-input.vertrag.test.ts
- tests/vertrag/SCHEMA-extract-mode-machines-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-fremdaufruf-schritt.vertrag.test.ts
- tests/vertrag/SCHEMA-fremdaufruf-tiefe.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-delta.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-result.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-system.vertrag.test.ts
- tests/vertrag/SCHEMA-import-access.vertrag.test.ts
- tests/vertrag/SCHEMA-import-sysml-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-import-sysml-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-kanten-ohne-muster-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-kanten-ohne-muster.vertrag.test.ts
- tests/vertrag/SCHEMA-live-test-cases-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-live-test-cases.vertrag.test.ts
- tests/vertrag/SCHEMA-lock-owner.vertrag.test.ts
- tests/vertrag/SCHEMA-metric-policy.vertrag.test.ts
- tests/vertrag/SCHEMA-mitgliedsname.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-extraction.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-command.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-result.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-precommit-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-render-sysml-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-render-sysml-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-violation.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-stamp.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-stand.vertrag.test.ts
- tests/vertrag/SCHEMA-store-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-tool-context.vertrag.test.ts
- tests/vertrag/SCHEMA-work-set.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-entwurf-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-entwurf.vertrag.test.ts

TEST ohne Bindung (keine testRefs, laeuft in keiner Auswahl): TEST-gate-survives-rule-failure

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
