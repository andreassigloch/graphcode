# CR-GC-1092: mcp.context.test: Diskriminator MS-1 haelt nicht mehr, seit impactSlice MS- und CR-Knoten auslaesst (Folge CR-SM-473)

**Erstellt:** 2026-12-04
**Item:** bok/items/ITEM-2026-1898.json (Lane: code)

---

## Befund

`tests/mcp.context.test.ts` „EXCLUDES the downstream container MS-1“ ist auf graphcode-master rot (0a6984cb, graph-api-core 6.1.2). Die Plausibilitaetszeile erwartet MS-1 in `graph_impact` (FN-1, Tiefe 1). CR-SM-473 nimmt MS- und CR-Knoten absichtlich aus `impactSlice`; der CHANGELOG von graph-api-core kuendigt dafuer einen Folge-CR in graphcode an.

## Erwartung

Der Test unterscheidet graph_context und graph_impact an einem Knoten, den graph_impact abwaerts noch zeigt und graph_context nicht. MS-1 bleibt als Pruefung, dass graph_context ihn auslaesst.

## Akzeptanz

- Der Test ist mit dem alten Erwartungswert rot gesehen und mit dem neuen Diskriminator gruen.
- grep ueber tests/: keine weitere Erwartung an graph_impact mit MS- oder CR-Knoten.

## Herkunft

Folge von CR-SM-473 (sigloch-modules). Beobachtet beim integrate von ITEM-2026-1897, 2026-12-04.

---

## Umsetzung

- Diskriminator ist die Eltern-FUNC FN-0 (`FN-0 -compose-> FN-1`): `graph_impact` zeigt sie, `graph_context` nicht. Gemessen am Fixture: context = FC-1, FLOW-1, FN-1, MOD-1, REQ-1, SCH-1, TST-1, UC-1; impact = FC-1, FLOW-1, FN-0, FN-1, UC-1.
- MS-1 bleibt als Prüfung, dass `graph_context` ihn auslässt; dazu prüft der Test, dass `graph_impact` ihn seit CR-SM-473 auch auslässt.
- Rot gesehen: alter Erwartungswert auf master 0a6984cb (1 von 8 rot). Gegenprobe: ohne die Kante FN-0 → FN-1 ist der neue Diskriminator rot.
- grep über `tests/`: keine weitere Erwartung an `graph_impact` mit MS- oder CR-Knoten (die Treffer in `messung.test.ts` sind Sitzungszeilen, keine Slices).

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Keine — der CR zieht einen Test nach CR-SM-473 nach. | keine | — |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
