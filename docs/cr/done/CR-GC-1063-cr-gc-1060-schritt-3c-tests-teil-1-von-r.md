# CR-GC-1063: Tests Teil 1 auf rules_get_violations (CR-GC-1060 Schritt 3C)

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1841.json (Lane: code). **Gruppe:** Folge von CR-GC-1060; 1061 bis 1064 sind voneinander unabhängig und parallel baubar, 1065 kommt zuletzt.

## Root Cause

CR-GC-1060 legt die zwei Regel-Werkzeuge zusammen: `rules_get_violations({scope:"all"})` liefert seit 9b727f74 dieselben
Befunde, `skipped`, `notInGate`, `importCoverage` und `callCoverage` wie `rules_evaluate`. 41 Dateien in graphcode nennen
`rules_evaluate` noch (Zählung graphcode-57, 2026-12-03). Der Schnitt hält die Grenze von 10 Dateien je CR.

## Solution

Jeder Testaufruf von `rules_evaluate` wird `rules_get_violations({scope:"all", …})` mit gleicher Erwartung. Kein Test wird gelockert; ändert sich eine Erwartung, nennt der Bericht den Grund.

Dateien:
- tests/mcp.violation-context, readiness.altbestand, evaluation.reconciliation, readiness-conformance-skip, evaluation.rule-catalog
- tests/evaluation.near-duplicate, mcp.impact, conformance (jeweils .test.ts), tests/helpers/antwort.ts

## Impact

Nur die genannten Dateien. Beide Werkzeuge leben bis CR-GC-1065; jeder Teil bleibt für sich grün.

## Akzeptanz

1. Keine der genannten Dateien nennt `rules_evaluate` mehr, außer CR-GC-1065 sagt es ausdrücklich (grep).
2. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

keine

## Ergebnis

- Commit cbdfde87 (Lane ITEM-2026-1841). Ganze Suite über `aise integrate` grün.
- 13 Aufrufe umgestellt, keine Erwartung geändert, keine Assertion entfallen. Je Datei mit Aufruf eine
  Mutationsprobe rot gesehen.
- Stehen geblieben: `tests/evaluation.rule-catalog.test.ts` prüft die Beschreibung von `rules_evaluate` selbst.
  Geht an CR-GC-1065.
- Abweichung: `scripts/model-test-set.json` (Messung) ist mit im Commit.
