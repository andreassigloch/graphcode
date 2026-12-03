# CR-GC-1065: rules_evaluate löschen (CR-GC-1060 Schritt 4)

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1843.json (Lane: code). **Gruppe:** Folge von CR-GC-1060; 1061 bis 1064 sind voneinander unabhängig und parallel baubar, 1065 kommt zuletzt.

## Root Cause

CR-GC-1060 legt die zwei Regel-Werkzeuge zusammen: `rules_get_violations({scope:"all"})` liefert seit 9b727f74 dieselben
Befunde, `skipped`, `notInGate`, `importCoverage` und `callCoverage` wie `rules_evaluate`. 41 Dateien in graphcode nennen
`rules_evaluate` noch (Zählung graphcode-57, 2026-12-03). Der Schnitt hält die Grenze von 10 Dateien je CR.

## Solution

Erst nachdem CR-SM-466 und CR-GVE-410 ausgeliefert sind und kein Repo der Familie `rules_evaluate` mehr ruft (grep in sigloch-modules und graph-view-edit). Danach wird das Werkzeug aus dem Register genommen und sein Code gelöscht (FAQ `entfernen-reihenfolge`). `src/projections/report.ts` hat 642 Zeilen (Grenze 500); der Umsetzer misst nach dem Löschen und schneidet die Datei, wenn sie über 500 bleibt.

Dateien:
- src/projections/report.ts (Handler und RulesEvaluateInputSchema), src/surface/tool-help.ts
- tests/rules-scope.test.ts (der Vergleich beider Werkzeuge entfällt)
- Vertragstest und SCHEMA von rules-evaluate-input, zwei Fixtures
- Modellzug: FUNC, SCHEMA und TEST von rules_evaluate entfernen (se-umbau: graph_impact und graph_tests vor dem Löschzug)

## Impact

Nur die genannten Dateien. Beide Werkzeuge leben bis CR-GC-1065; jeder Teil bleibt für sich grün.

## Akzeptanz

1. Keine der genannten Dateien nennt `rules_evaluate` mehr, außer CR-GC-1065 sagt es ausdrücklich (grep).
2. Volle Suite grün über `aise integrate`.


## Ergebnis (2026-12-03)

Gebaut von der graphcode-Sitzung (Code und Modell in 43f72baf): `FUNC-rules-tool` zeigt auf `rules_get_violations`; FLOW, SCHEMA und
TEST von `rules_evaluate` sind gelöscht; `FLOW-work-set` hängt zusätzlich an `FUNC-rules-tool` (RC-13). Zwei Punkte gehen in
Folge-CRs (FAQ `cr-schliessen-offene-kriterien`):
- `src/projections/report.ts` hat 603 Zeilen (Grenze 500): CR-GC-1073.
- Akzeptanz 1: zwei Fixtures nennen `rules_evaluate` noch; der Autor entschied am 2026-12-03, sie nachzuziehen: CR-GC-1074.


---

## Entscheidungen

keine
