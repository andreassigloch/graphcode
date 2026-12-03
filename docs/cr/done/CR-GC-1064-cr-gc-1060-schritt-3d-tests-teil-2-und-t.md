# CR-GC-1064: Tests Teil 2 und Texte im Code auf rules_get_violations (CR-GC-1060 Schritt 3D)

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1842.json (Lane: code). **Gruppe:** Folge von CR-GC-1060; 1061 bis 1064 sind voneinander unabhängig und parallel baubar, 1065 kommt zuletzt.

## Root Cause

CR-GC-1060 legt die zwei Regel-Werkzeuge zusammen: `rules_get_violations({scope:"all"})` liefert seit 9b727f74 dieselben
Befunde, `skipped`, `notInGate`, `importCoverage` und `callCoverage` wie `rules_evaluate`. 41 Dateien in graphcode nennen
`rules_evaluate` noch (Zählung graphcode-57, 2026-12-03). Der Schnitt hält die Grenze von 10 Dateien je CR.

## Solution

Testaufrufe wie in CR-GC-1063. In src ändern sich nur Texte und Kommentare, die `rules_evaluate` nennen; kein Verhalten.

Dateien:
- tests/mcp.mutate-violations, testreport.ruecknahme, migrate-req-kinds, rules-abgenommen-getrennt, arch.optimization-dry-run.spike, mcp.agent-agnostic (jeweils .test.ts)
- src/surface/write.ts, src/kernel/gate.ts, src/kernel/evaluation.ts, src/kernel/measure/focus-set.ts

## Impact

Nur die genannten Dateien. Beide Werkzeuge leben bis CR-GC-1065; jeder Teil bleibt für sich grün.

## Akzeptanz

1. Keine der genannten Dateien nennt `rules_evaluate` mehr, außer CR-GC-1065 sagt es ausdrücklich (grep).
2. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

keine

## Ergebnis

- Commit 8ce0ed48 (Lane ITEM-2026-1842). Ganze Suite über `aise integrate` grün.
- Drei Testaufrufe umgestellt, keine Erwartung geändert. In vier Quelldateien nur Texte und Kommentare.
- Stehen geblieben: `tests/mcp.agent-agnostic.test.ts` (Name in der Werkzeugliste) und
  `tests/rules-abgenommen-getrennt.test.ts` (prüft beide Werkzeuge nebeneinander). Gehen an CR-GC-1065.
- Befund: Der umgestellte Aufruf in `tests/arch.optimization-dry-run.spike.test.ts` speist nur eine Ausgabe;
  keine Assertion prüft sein Ergebnis.
- Abweichung: `scripts/model-test-set.json` (Messung) ist mit im Commit.
