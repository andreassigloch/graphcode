# CR-GC-1074: Fixtures nennen rules_get_violations statt rules_evaluate

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1857.json (Lane: code). Folge aus CR-GC-1065 (Akzeptanz 1).

## Root Cause

CR-GC-1065 hat `rules_evaluate` gelöscht. Zwei eingefrorene Modellschnappschüsse nennen den Namen noch:
`tests/fixtures/arch-dry-run.graph.json` (17 Stellen) und `tests/fixtures/perf-basis.graph.json` (3 Stellen). Sie sind die
Messbasis von `tests/arch.optimization-dry-run.spike.test.ts`, `tests/perf.advisory-roundtrip.spike.test.ts` und
`tests/steuerwert.gleich-nach-r6-entfernung.test.ts`.

Dieselbe Ursache trifft die Werkzeugzahl: Die Quelle nennt seit CR-GC-1065 22 MCP-Werkzeuge. `README.md:123`,
`docs/articles/03-graphcode-harness-goal-and-concept.md:34` und `docs/articles/05-the-advisory-roundtrip.md:156` sagen
noch 23, der Kanarienwert in `tests/claims.conformance.test.ts:216` steht auf `MCP tools=23`.

## Solution

1. In beiden Fixtures wird `rules_evaluate` durch `rules_get_violations` ersetzt, wo es einen Werkzeugnamen bezeichnet.
2. Der Umsetzer prüft vorher, ob ein Test aus diesen Fixtures Zahlen ableitet, die vom Text abhängen (Namen, Längen,
   Ähnlichkeit). Ändert sich eine festgeschriebene Erwartung, misst er neu und vermerkt im Test Datum und Ursache; keine
   Erwartung wird gelockert (Vorbild CR-GC-989, Lauf A).
3. Die drei Texte nennen 22; der Kanarienwert steht auf 22 mit Vermerk (Datum, Ursache CR-GC-1065).

## Impact

Zwei Fixtures, drei Texte, höchstens vier Tests; 7 Dateien plus `scripts/model-test-set.json` (Grenze 10). Kein Code, kein Modellzug.

## Akzeptanz

1. `git grep rules_evaluate -- tests/fixtures/arch-dry-run.graph.json tests/fixtures/perf-basis.graph.json` findet nichts.
2. Die drei Tests sind grün; jede geänderte Erwartung steht mit Grund im Bericht.
3. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Dürfen eingefrorene Fixtures einen gelöschten Werkzeugnamen weiter tragen? | Nein, sie werden nachgezogen. | Entscheidung des Autors am 2026-12-03 (CR-GC-1065, Akzeptanz 1). |
