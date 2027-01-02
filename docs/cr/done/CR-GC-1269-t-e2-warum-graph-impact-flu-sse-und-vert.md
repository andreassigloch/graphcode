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

- [x] Jeder verfehlte Knoten der jüngsten zehn Aufträge hat eine Ursache: ausgehende Kante, Tiefe über 1, im CR neu angelegt oder kein Weg.
- [x] Der Vorschlag nennt Gewinn (getroffene Knoten) und Preis (Anteil am Modell gegen die 5 %, die heute fünf Aufträge reißen).

## Nicht in diesem CR

- Eine Änderung an `impactSlice`: Folge-CR in sigloch-modules, falls die Auswertung sie trägt.
- Das Kriterium selbst und die Festlegung auf `graph_impact` (CR-GC-1126).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- „Jüngste zehn“ sind die zehn Aufträge des Befunds (Stand vor CR-GC-1257, `--bis=d3e45cd5`), weil der CR ihre Zahlen nennt. CR-GC-1257 ist getrennt ausgewertet.
- Gewinn und Preis stehen am Stand vor dem Commit (wie T-E2), die Ursachen am Schnittstand (Commit, der die CR-Datei angelegt hat).
- Der Umfang bleibt der der Messung (`relation`-Ziele nach dem Commit), nicht die Wurzeln aus `cr new`: Das Kriterium bleibt unverändert.
- Gibt es mehrere kürzeste Wege, gewinnt der mit eingehender Kante. Ein Weg mit einer ausgehenden Kante heißt nur dann so, wenn kein eingehender gleicher Länge da ist.
- Kein Modellzug: Der CR bringt keine Anforderung mit, das Messskript trägt keinen TEST-Knoten.

## Auswertung

Aufruf: `node scripts/whitebox-messung.mjs --bis=d3e45cd5 --wege` (je verfehltem Knoten Ursache und Weg, an beiden Ständen).

Die Zahlen des Befunds sind reproduziert: `graph_impact` 91/204, `graph_context` 112, beide 144, fünf Aufträge über 5 %. Ein Aufruf ohne `--bis` nimmt heute CR-GC-1257 statt CR-GC-1251 und ergibt 68/235.

W ist mehr als Tiefe 1: Die Messung zählt den Blackbox-Rand bei Tiefe 2 mit (nur Identitätszeilen in der Antwort).

### Ursachen am Schnittstand (113 verfehlte Knoten)

| Ursache | FLOW | SCHEMA | FUNC | MOD | REQ | ACTOR | Summe |
|---|---|---|---|---|---|---|---|
| ausgehende Kante (ein Schritt) | 17 | 5 | 3 | 3 | 2 | 0 | 30 |
| Tiefe über 1 | 33 | 35 | 12 | 0 | 0 | 1 | 81 |
| nach dem Schnitt neu angelegt | 2 | 0 | 0 | 0 | 0 | 0 | 2 |
| kein Weg | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

- Jeder der 111 Wege hat mindestens eine ausgehende Kante. Keiner scheitert allein an der Tiefe in eingehender Richtung.
- Weglängen: 30 mit einem Schritt, 37 mit zwei, 36 mit drei, 8 mit vier.
- Die zwei neuen Knoten (`FLOW-gate-auftrag`, `FLOW-service-verb-antwort`) legte ein früherer CR desselben Schnitts an. Vom eigenen CR neu angelegte Knoten zählt die Messung nicht.
- Am Stand vor dem Commit laufen 41 der 113 kürzesten Wege über eine Wirkkette (`FUNC <-compose- FCHAIN -compose-> FUNC …`): Nachbarn in der Kette, die keine Kante am Umfang erreicht.

Die Vermutung des Befunds erklärt also nur einen Teil: Die Richtung fehlt in jedem Fall, in einem Schritt reicht sie bei 30 von 113.

CR-GC-1257 (0/69, am Schnittstand): 54 Tiefe über 1, 12 erst nach dem Schnitt angelegt, 3 ausgehende Kante (alle drei `FUNC -satisfy-> REQ`). 56 der 69 Knoten sind Anforderungen; sie liefert keine gerechnete Variante (je 0/69).

### Gewinn und Preis (Stand vor dem Commit, zehn Aufträge)

| Variante | getroffen von 204 | \|W\|/\|G\| Median | Aufträge über 5 % | bestanden |
|---|---|---|---|---|
| heute | 91 | 0,053 | 5 | 0 |
| Ausgangsflüsse der Umfangsfunktionen und ihre Schemas | 128 | 0,068 | 9 | 0 |
| dazu die Schemas aller Flüsse in W | 140 | 0,086 | 9 | 0 |
| Flüsse beider Richtungen samt Schemas am Umfang (bei MOD: zugeordnete Funktionen) | 141 | 0,091 | 9 | 0 |
| Ausgangsflüsse jeder Funktion in W, Schemas aller Flüsse | 162 | 0,134 | 10 | 0 |
| heute ohne Blackbox-Rand | 64 | 0,022 | 0 | 0 |
| ohne Rand, mit Ausgangsflüssen und Schemas | 110 | 0,046 | 3 | 0 |
| ohne Rand, mit Flüssen und Schemas am Umfang | 129 | 0,073 | 6 | 0 |

Je Auftrag (getroffen/geändert außerhalb @ Anteil am Modell):

| Auftrag | heute | Ausgänge und Schemas aller Flüsse | ohne Rand, mit Ausgängen und Schemas |
|---|---|---|---|
| CR-GC-1261 | 19/24 @ 0,094 | 24/24 @ 0,135 | 9/24 @ 0,018 |
| CR-GC-1260 | 1/2 @ 0,070 | 2/2 @ 0,099 | 0/2 @ 0,015 |
| CR-GC-1259 | 1/2 @ 0,091 | 1/2 @ 0,119 | 0/2 @ 0,019 |
| CR-GC-1258 | 10/17 @ 0,033 | 13/17 @ 0,057 | 10/17 @ 0,047 |
| CR-GC-1256 | 0/4 @ 0,057 | 2/4 @ 0,109 | 2/4 @ 0,089 |
| CR-GC-1255 | 4/16 @ 0,065 | 15/16 @ 0,132 | 14/16 @ 0,111 |
| CR-GC-1254 | 14/51 @ 0,035 | 21/51 @ 0,060 | 20/51 @ 0,047 |
| CR-GC-1253 | 15/41 @ 0,033 | 26/41 @ 0,057 | 26/41 @ 0,045 |
| CR-GC-1252 | 4/9 @ 0,025 | 8/9 @ 0,039 | 8/9 @ 0,029 |
| CR-GC-1251 | 23/38 @ 0,049 | 28/38 @ 0,073 | 21/38 @ 0,056 |

### Ergebnis

Ohne Ausgangsflüsse und Schemas ist T-E2 nicht erreichbar. Mit ihnen ist es auch nicht erreicht: Keine gerechnete Variante besteht einen Auftrag. Ob `graph_impact` sie liefert, ist eine Wahl zwischen Treffern und Größe, die dieser CR nicht trifft.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
