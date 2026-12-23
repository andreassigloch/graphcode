# CR-GC-1154: Review: erster operativer Loop — die Ursache fand der Auftraggeber (Proxy statt Semantik)

**Erstellt:** 2026-12-18
**Item:** bok/items/ITEM-2026-040.json

---

## Befund

- Muster „Proxy statt Semantik“ (Review 2026-09-11): Strukturbefunde wurden gezählt statt am Code gelesen. Die Ursache fand der Auftraggeber, nicht der Agent.
- Die Interventionen I1 bis I3 (Code je Produzent lesen, Widerlegung nur mit Positivkontrolle, Laufzeitfrage im View-Check) gelten seit 2026-09-11.
- I4 (Code-Beleg am Befund IO-02) wurde zurückgestellt, bis gemessen ist, ob I1 bis I3 reichen. Ein Ergebnis dieser Messung steht nicht im Item.
- Der damalige Hinderungsgrund „keine Aufrufkanten“ ist überholt: `src/kernel/call-edges.ts` liefert sie, CR-GC-1148 nutzt sie.

## Zielbild

- Es ist belegt entschieden, ob I1 bis I3 reichen oder I4 gebaut wird.
- Wird I4 gebaut, nennt ein Befund IO-02 je Produzent den Code-Beleg: ob er einen anderen Produzenten desselben FLOW aufruft (Weiterreicher) und ob die Rückgabe beim Aufrufer liegt.

## Umfang

- Schritt 1, Messung: Strukturbefunde seit 2026-09-11 aus den CRs auswerten. Je Befund festhalten, wer die Ursache im Code zuerst nannte (Agent oder Auftraggeber) und nach wie vielen Arbeitsschritten.
- Schritt 2, Entscheidung durch den Auftraggeber: nennt der Agent die Ursache überwiegend selbst, entfällt I4 und der CR schließt mit diesem Ergebnis.
- Schritt 3, nur nach dieser Entscheidung: I4 auf den vorhandenen Aufrufkanten bauen, ohne neuen Extraktor. Überschneidung mit CR-GC-1148 vorher klären.
- Den veralteten Verweis auf CR-GC-256 in FUNC-check-code-conformance richtigstellen, falls er noch besteht.

## Akzeptanz

- Die Auswertung liegt als Tabelle im CR, mit Verweis auf den CR je Befund. Nicht belegbare Fälle sind als ungeprüft gekennzeichnet.
- Die Entscheidung zu I4 steht mit Begründung im CR.
- Falls gebaut: Ein Test erkennt einen bekannten Weiterreicher (Positivkontrolle), ein zweiter meldet einen echten Produzenten nicht als Weiterreicher.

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
