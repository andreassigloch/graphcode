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

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
