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

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
