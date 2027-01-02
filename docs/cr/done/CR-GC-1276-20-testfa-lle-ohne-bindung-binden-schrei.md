# CR-GC-1276: 20 Testfälle ohne Bindung: binden, schreiben oder als offen ausweisen

**Erstellt:** 2027-01-02

---

## Befund

Von 736 Testfällen im Modell haben 20 keine Bindung an einen Test (`testRefs`). 27 Anforderungen haben nur einen solchen Testfall, also keinen Nachweis. Die Box ist damit nicht vollständig (ITEM-2026-2130, D2).

Die 20, alle mit Vorsilbe `TEST-`: abstraction, agent-loop-executes-skill, cache, capture, code-quality, docs-taxonomy, gate-survives-rule-failure, interface-change-names-dependents, interface-escalation, loop-convergence-monitor, loop-round-log, measurement-vector-contract, responsiveness, skill-moves-are-legal, stage-names-enumerated, steering-delta-in-answer, steering-promise-one-owner, target-state, token-efficiency, tool-list-change-announced.

## Ziel

Jede Anforderung, deren Funktion gebaut ist, hat einen gebundenen Testfall. Was noch nicht gebaut ist, steht als offen da und nicht als geprüft.

## Umfang

Je Testfall genau einer dieser Wege, in dieser Reihenfolge:

1. Ein vorhandener Test prüft die Aussage schon: binden. Der Test wird vorher einmal für den richtigen Grund rot gesehen.
2. Die anderen Testfälle der Anforderung decken sie ab: den Testfall ohne Bindung entfernen, vorher `graph_impact` und `graph_tests`.
3. Die Funktion ist gebaut, der Test fehlt: schreiben.
4. Nur ein Mensch kann es abnehmen (Kandidaten: abstraction, target-state): als manuelle Abnahme binden. Das Ergebnis trägt erst der Auftraggeber bei.
5. Die Funktion ist nicht gebaut: Die Anforderung bleibt offen und steht namentlich in der Liste des CR.

Die Zuordnung der 20 steht als Tabelle im CR, bevor das Modell geändert wird.

## Abnahme

- Die Tabelle nennt für alle 20 den Weg und den Beleg.
- Die Zahl der Testfälle ohne Bindung ist gleich der Zahl der Fälle aus Weg 5.
- Keine Anforderung einer gebauten Funktion ist ohne gebundenen Testfall.
- `rules_get_violations`: nicht mehr Fehler als auf dem Hauptzweig.

## Nicht in diesem CR

- Fehlende Funktionen bauen (Weg 5): je eigener Auftrag.
- Anforderungen streichen, die ein Use Case verlangt: entscheidet der Auftraggeber.

---

## Zuordnung der 20 Testfälle

Alle Namen mit Vorsilbe `TEST-`. „Weg“ nach der Liste unter Umfang.

| Nr. | Testfall | Weg | Beleg |
|---|---|---|---|
| 1 | abstraction | 4 | Ob jede Ebene verständlich ist, urteilt ein Mensch. Prüfbeschreibung `tests/manuell/abstraction.md`, ohne Ergebnis. |
| 2 | agent-loop-executes-skill | 4 | Braucht einen Lauf mit laufendem Sprachmodell; die Ablaufsteuerung ist extern. TEST-skills-mcp prüft nur die Skilltexte, nicht die Ausführung. Prüfbeschreibung `tests/manuell/agent-loop-executes-skill.md`, ohne Ergebnis. |
| 3 | cache | 5 | Kein Bestandteil des laufenden Systems hält eine Antwort oder Ontologie und Regeln für einen Prompt vor. Die Klasse `ResponseCache` ist exportiert, aber nirgends benutzt. |
| 4 | capture | 3 | REQ-post-capture hat nur diesen Testfall: neuer Test über das Werkzeug graph_mutate. REQ-interactive-capture-suggest und REQ-no-extraction haben andere gebundene Testfälle; diese beiden verify-Kanten entfallen. |
| 5 | code-quality | 3 | REQ-code-quality hat nur diesen Testfall: derselbe regelverletzende Zug als Werkzeugaufruf des Agenten und als direkter Zug wird gleich abgelehnt. Die vier anderen Anforderungen haben eigene gebundene Testfälle; ihre verify-Kanten entfallen. |
| 6 | docs-taxonomy | 5 | TEST-sichten-nicht-in-git deckt nur den Teil „Sichten sind erzeugt“. Der Teil „Records sind dauerhaft im Ziel-Layout“ ist nicht hergestellt: `docs/records/` ist nicht versioniert, `docs/project/` besteht noch. Deshalb kein Entfernen (Weg 2); die in CR-GC-719 benannte Lücke bleibt sichtbar. |
| 7 | gate-survives-rule-failure | 3 | Das Gate ist gebaut: eine werfende Regel in der echten Regel-Engine, Store unverändert, nächster Zug geht durch. |
| 8 | interface-change-names-dependents | 5 | Die Antwort auf eine Änderung an FLOW oder SCHEMA nennt weder abhängige Funktionen noch Tests. |
| 9 | interface-escalation | 5 | Keine Funktion führt die Eskalation aus; eine direkte Änderung am FLOW wird nicht abgelehnt. |
| 10 | loop-convergence-monitor | 5 | Keine Auswertung über Runden und Sitzungen vorhanden. |
| 11 | loop-round-log | 5 | Kein dauerhaftes Rundenprotokoll; das Gedächtnis gegen Pendeln lebt nur im Prozess. |
| 12 | measurement-vector-contract | 3 | Messung und Vertrag sind gebaut (SCHEMA-steering-snapshot). Der erzeugte Vertragstest prüft das Schema an Beispieldaten, nicht die Ausgabe der Messung: neuer Test. |
| 13 | responsiveness | 5 | Gemessen am Selbstmodell (rund 3500 Knoten): Probezug am Gate rund 1,1 s, über das Werkzeug rund 2,5 s. Geprüft wird der ganze Graph, nicht der betroffene Ausschnitt. |
| 14 | skill-moves-are-legal | 3 | Neuer Test liest alle Skilltexte und prüft jede Zeile, die eine Kante anlegt, gegen die Grammatik. Anweisungen in Fließtext erfasst er nicht. |
| 15 | stage-names-enumerated | 5 | Der Stufenname im Vertrag ist freier Text; ein unbekannter Name wird nicht abgewiesen. |
| 16 | steering-delta-in-answer | 5 | Nur der Probezug trägt das Delta; der angenommene Zug nicht (Festlegung CR-GC-289). |
| 17 | steering-promise-one-owner | 5 | REQ-steering-from-metrics hat keinen Erfüller; die verlangte Zuordnung auf genau eine Funktion ist nicht hergestellt. |
| 18 | target-state | 4 | Abnahme durch den Auftraggeber an zwei weiteren Repos. Prüfbeschreibung `tests/manuell/target-state.md`, ohne Ergebnis. |
| 19 | token-efficiency | 5 | Der Vergleichsaufbau aus REQ-benchmark-harness liegt nicht in diesem Repo. REQ-precise-context und REQ-token-efficiency haben andere gebundene Testfälle; diese verify-Kanten entfallen. |
| 20 | tool-list-change-announced | 5 | Der Host meldet keine Änderung seiner Werkzeugliste (bewusst ohne Gegenmaßnahme). |

Ergebnis: Weg 1: 0. Weg 2: 0. Weg 3: 5. Weg 4: 3. Weg 5: 12. Weg 1 entfällt, weil kein vorhandener Test ohne Testfall eine der Aussagen prüft und eine Testdatei nur einen Testfall trägt.

### Offene Anforderungen (Weg 5)

| Anforderung | Testfall ohne Bindung |
|---|---|
| REQ-cache-layering, REQ-versioned-cache | TEST-cache |
| REQ-docs-taxonomy (Teil Records; Teil Sichten ist geprüft) | TEST-docs-taxonomy |
| REQ-interface-change-names-dependents | TEST-interface-change-names-dependents |
| REQ-interface-change-escalation, REQ-risk-interface-change-unescalated | TEST-interface-escalation |
| REQ-loop-convergence-monitor, REQ-risk-loop-degradation | TEST-loop-convergence-monitor |
| REQ-loop-round-log, REQ-risk-loop-oscillation | TEST-loop-round-log |
| REQ-responsiveness | TEST-responsiveness |
| REQ-stage-names-enumerated, REQ-risk-stage-name-free-text | TEST-stage-names-enumerated |
| REQ-steering-delta-in-answer-tested, REQ-risk-steering-delta-missing | TEST-steering-delta-in-answer |
| REQ-steering-promise-one-owner, REQ-risk-shared-steering-promise | TEST-steering-promise-one-owner |
| REQ-benchmark-harness | TEST-token-efficiency |
| REQ-risk-client-holds-stale-tool-list | TEST-tool-list-change-announced |

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| keine | | |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- „Funktion nicht gebaut“ (Weg 5) heißt hier: das verlangte Verhalten fehlt, auch wenn die genannte Funktion existiert. Betrifft responsiveness, stage-names-enumerated, steering-delta-in-answer, steering-promise-one-owner. Ein Test dafür wäre rot oder prüfte etwas anderes.
- „Ablehnung mit benanntem Grund“ bei einer werfenden Regel heißt: der Aufruf scheitert mit der Meldung der Regel. Es entsteht kein Urteil und kein Audit-Eintrag. Das ist das Verhalten des Bestands.
- Der Teil „oder hängt“ aus REQ-risk-gate-rule-eval-fails ist nicht geprüft; REQ-gate-survives-rule-failure verlangt nur das Werfen.
- REQ-agent-loop-executes-skill als Abnahme von Hand (Weg 4): braucht ein laufendes Sprachmodell.
- Anforderungen mit anderen gebundenen Testfällen verlieren die verify-Kante zum neu geschriebenen Testfall, wo er sie nicht prüft.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
