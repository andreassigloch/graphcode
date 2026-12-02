# CR-GC-1052: graph_test_ingest meldet 'no TEST node carries a testRefs entry pointing at this file', obwohl der Knoten den Eintrag traegt - vermutlich still verworfen wegen ungueltigem result-Wert im Bestandseintrag

**Erstellt:** 2026-12-02
**Item:** bok/items/ITEM-2026-269.json (Lane: code)

---

## Root Cause

Zwei Antworten melden etwas anderes, als geschehen ist.

1. **ITEM-2026-269:** `testRefFiles` (`src/projections/verification-report.ts:107-110`) gibt bei einem ungültigen
   `testRefs`-Eintrag eine leere Liste zurück. `planIngest` sieht dann keinen Knoten zur Datei und meldet
   „no TEST node carries a testRefs entry pointing at this file“ (`OHNE_BINDUNG`, Zeile 134). Der Knoten trägt den Eintrag,
   nur ist er ungültig. `src/projections/report.ts:438` meldet denselben Fall richtig als `invalid testRefs: <Fehler>`.
2. **ITEM-2026-692, Teil 1:** Ein abgelehnter Zug antwortet in `src/kernel/gate.ts:199-203` mit
   `appliedCommands: commands.length` und `mutations: 0`. Das liest sich als angewandt. Alle anderen Ablehnungen
   melden `appliedCommands: 0` (`src/surface/write.ts:225`, `src/surface/tool-context.ts:532`).

## Solution

1. `planIngest` unterscheidet „kein Knoten bindet die Datei“ von „ein Knoten trägt ungültige `testRefs`“. Im zweiten
   Fall nennt die Meldung die uid des Knotens und den Fehler aus `readTestRefs`, im Wortlaut wie `report.ts:438`.
2. `gate.ts` meldet bei Ablehnung `appliedCommands: 0`, wie die anderen Ablehnungen. Der Vertrag `MutateResultSchema`
   (contracts) bleibt unverändert.

## Impact

Zwei Quelldateien und ihre Tests. Kein Feld kommt dazu, kein Vertrag ändert sich. Ein Leser, der bei Ablehnung
`appliedCommands > 0` erwartet, wird rot: vorher per grep in `src/` und `tests/` prüfen.

## Akzeptanz

1. Ein Test mit einem TEST-Knoten, dessen `testRefs` ungültig ist, erwartet die Meldung mit uid und Fehler. Er ist vor
   dem Fix rot, aus diesem Grund.
2. Ein Test mit einem abgelehnten Zug erwartet `appliedCommands: 0`. Er ist vor dem Fix rot.
3. Die Testspur aus `graph_tests({changeSet})` ist grün; danach volle Suite über `aise integrate`.

## Entscheidungen

keine

---

## Umfang laut `graph_impact`

Code: `src/projections/verification-report.ts`, `src/kernel/gate.ts`, ihre Tests. ITEM-2026-692 bleibt für die Teile 3
und 4 offen (Regeltexte in contracts, Freigabe des Autors).

## Umsetzung

- **Dateien:** `src/projections/verification-report.ts` (planIngest: ungültige `testRefs` melden `<uid>: invalid testRefs: <Fehler>`), `src/kernel/gate.ts` (Ablehnung: `appliedCommands: 0`), neuer Test `tests/testreport.ungueltige-testrefs.test.ts`, `scripts/model-test-set.json` (Messung des neuen Tests).
- **Leser geprüft:** grep `appliedCommands` in `src/` und `tests/`: kein Leser erwartet bei Ablehnung `commands.length`; die übrigen Treffer prüfen Erfolg oder `0`.
- **Rot-Beleg:** vor dem Fix beide neuen Tests rot: Ingest meldete „no TEST node carries …“ statt uid und Fehler; Ablehnung meldete `appliedCommands` 2 statt 0.
- **Läufe:** 13 Testdateien (Gate, Testreport, Schema-Guard, mvp-e2e, bootstrap, repository-style, neuer Test) grün; `verify-model.completeness` nach `verify:model:messen` grün.
- **Offen:** Testspur `graph_tests({changeSet})` und volle Suite über `aise integrate` laufen beim Koordinator.
