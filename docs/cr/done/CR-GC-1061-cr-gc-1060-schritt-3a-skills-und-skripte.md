# CR-GC-1061: Skills und Skripte auf rules_get_violations (CR-GC-1060 Schritt 3A)

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1839.json (Lane: code). **Gruppe:** Folge von CR-GC-1060; 1061 bis 1064 sind voneinander unabhängig und parallel baubar, 1065 kommt zuletzt.

## Root Cause

CR-GC-1060 legt die zwei Regel-Werkzeuge zusammen: `rules_get_violations({scope:"all"})` liefert seit 9b727f74 dieselben
Befunde, `skipped`, `notInGate`, `importCoverage` und `callCoverage` wie `rules_evaluate`. 41 Dateien in graphcode nennen
`rules_evaluate` noch (Zählung graphcode-57, 2026-12-03). Der Schnitt hält die Grenze von 10 Dateien je CR.

## Solution

Jeder Aufruf von `rules_evaluate` in Skills und Skripten wird `rules_get_violations` mit `scope: "all"`; ein Skill, der nur die Arbeitsmenge braucht, nennt `scope` nicht. Geänderte Skills heben ihre Version; die Konformanztests der Skills ziehen nach.

Dateien:
- .claude/commands/se-retro.md, se-status.md, se-vorbereitung.md, se/close-violations.md, se/import-code.md
- scripts/commit-pruefung.mjs, scripts/retro-kpi.mjs
- tests/skill-vorbereitung-felder.test.ts, tests/skill-keine-eigene-rechnung.test.ts, tests/vorspann.test.ts

## Impact

Nur die genannten Dateien. Beide Werkzeuge leben bis CR-GC-1065; jeder Teil bleibt für sich grün.

## Akzeptanz

1. Keine der genannten Dateien nennt `rules_evaluate` mehr, außer CR-GC-1065 sagt es ausdrücklich (grep).
2. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

keine

## Ergebnis

- Code: Commit b4caa6db (Lane ITEM-2026-1839). Ganze Suite über `aise integrate` grün.
- Skill-Versionen: se-retro 9 auf 10, se-status 4 auf 5, se-vorbereitung 13 auf 14, se:close-violations 9 auf 10,
  se:import-code 6 auf 7.
- Abweichung 1: zwei Testdateien außerhalb der Liste nachgezogen, weil sie die Version von se:import-code fest
  erwarten (`tests/skill-faq-angleich.test.ts`, `tests/skill-import-code-recovery.test.ts`); dazu
  `scripts/model-test-set.json` (Messung).
- Stehen geblieben 1: `scripts/retro-kpi.mjs` zählt beide Namen; alte Transkripte nennen `rules_evaluate`.
- Stehen geblieben 2: `tests/skill-keine-eigene-rechnung.test.ts` prüft den Hilfetext von `rules_evaluate`
  (Reihenfolge „Fehler zuerst“). Der Hilfetext von `rules_get_violations` nennt die Reihenfolge nicht. Geht an
  CR-GC-1065.
