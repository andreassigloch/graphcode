# CR-GC-1051: REQ-open-point-asked hat keine Eltern (kein System, Anwendungsfall oder Risiko)

**Erstellt:** 2026-12-02
**Item:** bok/items/ITEM-2026-880.json (Lane: graph)

---

## Root Cause

REQ-open-point-asked hat keine compose-Kante von SYS, UC oder REQ. Sie hängt damit an keinem Bedarf.
Stand Modell v1703: Eingehend sind nur `FUNC-se-generate -satisfy->`, `TEST-deny-headless-question -verify->`
und `relation` von CR-GC-667 und -690.

Aussage der REQ: „Ein offener Punkt des Auftrags muss als Frage an den Auftraggeber gehen und bis zur Antwort als
Annahme mit offenem Wert im Modell stehen, nie als erfundener Wert.“

## Solution

Ein Modellzug, nur im Hauptordner, mit `skill: "se-bau"`:

1. `UC-intent-to-code -compose-> REQ-open-point-asked`. Begründung nach FAQ `req-elternteil`, Punkt 2: Der UC
   trägt den Weg „von der Absicht bis zum getesteten Code“; sein FCHAIN-skill-authoring enthält den Erfüller
   FUNC-se-generate (über FUNC-block-autorieren unter FUNC-goal-steerer).
2. Danach RD-07 lesen. Meldet sie den Sprung vom UC zum tiefen Erfüller, gilt FAQ `req-elternteil`, Punkt 6:
   Kind-REQ an der Grenze von FUNC-goal-steerer ableiten oder FUNC-goal-steerer erfüllen lassen. Die Wahl
   steht im Abschnitt Entscheidungen.

## Impact

Ein bis zwei Kanten im Selbstmodell. Kein Code, keine Testdatei.

## Akzeptanz

1. REQ-open-point-asked hat genau einen compose-Elternteil.
2. `rules_evaluate` meldet an REQ-open-point-asked keinen Befund zum fehlenden Elternteil und keinen neuen RD-07.

---

## Entscheidungen

keine

---

## Umfang laut `graph_impact`

Wurzel: REQ-open-point-asked. Kein Code-Umfang. Testspur: TEST-deny-headless-question bleibt grün.
