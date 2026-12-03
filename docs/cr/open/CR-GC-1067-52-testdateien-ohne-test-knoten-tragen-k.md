# CR-GC-1067: Jede Testdatei gehört einem TEST — die 64 ungebundenen Dateien binden

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-877.json (Lane: code). **Gruppe:** mit CR-SM-468 (Regelvorschlag in contracts).

## Root Cause

64 von 363 Dateien `*.test.ts` unter `tests/` bindet kein TEST-Knoten über `testRefs` (gezählt 2026-12-03; 12.10.: 52,
02.12.: 63). Ihr Ergebnis kommt nie ins Modell, `graph_tests` wählt sie nie aus, und keine Regel meldet das: R-19 prüft
TEST → Datei, R-29 nur, dass eine Datei höchstens einem TEST gehört.

## Solution

1. Der Umsetzer listet die ungebundenen Dateien (Skript-Ausgabe im Bericht) und ordnet jede einem bestehenden TEST zu,
   dessen Abnahme sie prüft. Passt keiner, schlägt er einen neuen TEST mit `verify` auf die geprüfte REQ vor. Eine Datei,
   die keine Abnahme prüft (Hilfe, Spike, Messung), nennt er mit Grund.
2. Der Koordinator schreibt die `testRefs` und neuen TEST über `graph_mutate` (`skill: "se-bau"`), nach se:author-req für
   neue TEST.
3. Ausnahmen, die keine Abnahme sind, kommen in eine Liste, die die Regel aus CR-SM-468 liest; ihr Ort folgt aus CR-SM-468.

## Impact

Modell (testRefs, eventuell neue TEST), eine Ausnahmeliste. Kein Code. Testauswahl über `graph_tests` wird vollständiger.

## Akzeptanz

1. Jede Datei `tests/**/*.test.ts` ist an einen TEST gebunden oder steht mit Grund in der Ausnahmeliste (Zählung im Bericht).
2. R-29 meldet keinen neuen Befund.
3. Volle Suite grün.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Was geschieht mit Testdateien ohne TEST? | Einmal binden; dazu ein Regelvorschlag an contracts „Testdatei ohne TEST“ als Warnung (CR-SM-468). | Entscheidung des Autors am 2026-12-03 (Cluster D, ITEM-2026-877). |
