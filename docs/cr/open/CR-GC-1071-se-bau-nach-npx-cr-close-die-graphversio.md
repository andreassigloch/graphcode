# CR-GC-1071: se-bau: nach npx cr close die graphVersion neu lesen (OCC)

**Erstellt:** 2026-12-03
**Item:** bok/items/ITEM-2026-1849.json (Lane: code)

---

## Root Cause

`.claude/commands/se-bau.md:27-28` lässt die Hauptsitzung `graph_mutate` und `npx cr close` abwechseln, sagt aber nicht,
dass `npx cr close` die `graphVersion` weiterzählt. Der nächste `graph_mutate` mit der alten `baseVersion` scheitert an OCC.
Im Gate-Protokoll von graphcode und energymanager hatten 19 von 24 OCC-Ablehnungen des Aufrufers `mcp-client` seit
2026-09-01 als Ursache nur Batches anderer Aufrufer (`cr-close`, `cr-new`, `aise-cr-close`, `aise-dispatch`, `verify-lane`).
`se-plan.md:67` sagt die Regel schon: „Every `cr` call that writes the CR node moves the `graphVersion` by one — re-read it
before your batch". se-bau fehlt der Satz.

## Solution

Schritt 3 von se-bau übernimmt den Satz aus se-plan: Nach `npx cr new` oder `npx cr close` liest die Hauptsitzung die
`graphVersion` neu, bevor sie `graph_mutate` ruft. Die Skill-Version steigt von 9 auf 10. Ein Test prüft den Satz.
Angleichung nach Leitsatz 2 der FAQ-Pflege (aise-bok `CLAUDE.md`): se-plan entscheidet, keine neue Festlegung; dieser CR ist Protokoll.
Fund: aise-bok `docs/pflege/konflikte-2026-12-03.md`, FAQ `gate-ergebnis-batch` Nr. 5.

## Impact

Ein Skill und zwei Tests (`tests/skill-bau.test.ts`, `tests/skill-wortlaut-angleich.test.ts`). Die Kopien in aise-bok,
sigloch-modules und bok folgen bei der nächsten Auslieferung.

## Akzeptanz

1. se-bau Schritt 3 nennt das neue Lesen der `graphVersion` nach `npx cr close`.
2. Die Tests der Skills sind grün.

---

## Entscheidungen

keine

---

## Umfang laut `graph_impact`

Kein Knoten im Modell bindet `.claude/commands/se-bau.md`: Im Export (graphVersion 1763) trägt keine uid und kein `realRef` den Namen.
Der CR ändert nur Skilltext und Tests; keine Kante, kein Knoten.
