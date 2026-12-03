# CR-GC-1082: Der Hook vor dem Commit nimmt die Testergebnisse betroffener TEST zurück

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-876.json (Lane: code)

---

## Root Cause

Die Meldung einer Änderung an `graph_test_ingest` hängt an `verify:code` (CR-GC-800). Ein Commit ohne Prüflauf meldet nichts; seit CR-GC-1047 fährt lokal kein Volllauf mehr, die CI misst die Lücke, meldet aber nichts (`schlupf-aus-ci.mjs:14`). Ein TEST behält so „passed“, obwohl sein Code geändert wurde. Abnehmer dieses Ergebnisses: Agenten über `graph_test_report` und `graph_readiness`, die Testmatrix im Dashboard und das Schließen eines CR (FAQ `test-ergebnis`).

## Solution

1. Der Hook vor dem Commit ruft bei jedem Commit mit Code-Änderung `graph_test_ingest` mit der Variante `withdraw` und den geänderten Knoten (Datei → FUNC über `realRef`) auf. Kein Testlauf, nur die Rücknahme.
2. Läuft kein Host, meldet der Hook das und lässt den Commit zu (FAQ `hook-blockiert-nicht`).
3. Ein Test prüft: Commit mit geänderter Datei nimmt das Ergebnis des betroffenen TEST zurück.

## Impact

Hook-Skript, Test; ~3 Dateien. Jeder Commit mit Code dauert um die Rücknahme länger (zu messen und im Bericht zu nennen).

## Akzeptanz

1. Nach einem Commit mit Code-Änderung trägt der betroffene TEST kein Ergebnis mehr (Test).
2. Ohne Host bleibt der Commit möglich, mit Meldung.
3. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Wer nimmt veraltete Testergebnisse nach einem Commit ohne Prüflauf zurück? | Der Hook vor dem Commit, über `graph_test_ingest` mit `withdraw`, ohne Testlauf. | Entscheidung des Autors am 2026-12-03 (ITEM-2026-876). |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
