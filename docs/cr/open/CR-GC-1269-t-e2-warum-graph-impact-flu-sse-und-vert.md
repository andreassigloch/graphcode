# CR-GC-1269: T-E2: warum graph_impact Flüsse und Verträge des Umfangs verfehlt

**Erstellt:** 2027-01-02

---

## Befund

T-E2 verlangt, dass `graph_impact` (Tiefe 1) alle geänderten Knoten außerhalb des Auftragsumfangs enthält, bei höchstens 5 % des Modells (`docs/messung/testdefinitionen.md:90`). Gemessen am 2027-01-02 für CR-GC-1251 bis 1261: 0 von 10 Aufträgen, 91 von 204 Knoten getroffen. Von den 113 verfehlten sind 52 FLOW, 40 SCHEMA, 15 FUNC, 3 MOD, 2 REQ, 1 ACTOR. `impactSlice` (graph-api-core) folgt nur eingehenden Kanten; Ausgangsflüsse und ihre Schemas sind ausgehend. Ob das die 92 Flüsse und Schemas erklärt, ist Vermutung. `graph_context` trifft 112 von 204, beide zusammen 144: Die Richtung allein erklärt nicht alles.

## Ziel

Je verfehltem Knoten ist die Ursache bekannt. Danach steht fest, ob `graph_impact` Ausgangsflüsse und Schemas mitliefern muss.

## Umfang

- `scripts/whitebox-messung.mjs`: je verfehltem Knoten den kürzesten Weg vom Umfang mit Kantenart und Richtung ausgeben.
- Auswertung in diesem CR.

## Abnahme

- [ ] Jeder verfehlte Knoten der jüngsten zehn Aufträge hat eine Ursache: ausgehende Kante, Tiefe über 1, im CR neu angelegt oder kein Weg.
- [ ] Der Vorschlag nennt Gewinn (getroffene Knoten) und Preis (Anteil am Modell gegen die 5 %, die heute fünf Aufträge reißen).

## Nicht in diesem CR

- Eine Änderung an `impactSlice`: Folge-CR in sigloch-modules, falls die Auswertung sie trägt.
- Das Kriterium selbst und die Festlegung auf `graph_impact` (CR-GC-1126).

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
