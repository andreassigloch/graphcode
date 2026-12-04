# CR-GC-1079: scaffold.ts entlang FUNC-harness-cli und FUNC-sync-skills schneiden

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1753.json (Lane: code)

---

## Root Cause

`src/surface/scaffold.ts` hat 648 Zeilen (2026-12-03; Grenze 500, FAQ `datei-ueber-500-schneiden`). Die Datei trägt zwei FUNC des Modells: `FUNC-harness-cli` und `FUNC-sync-skills` (`syncSkills` ab Zeile 348).

## Solution

1. `syncSkills` und seine Hilfsfunktionen ziehen in eine eigene Datei; Importeure werden umgestellt, kein Re-Export unter altem Pfad.
2. Verhaltensneutral: kein Test ändert seine Erwartung.
3. Modellzug (Koordinator): `realRef` von `FUNC-sync-skills` und betroffener SCHEMA auf die neue Datei; MOD-Zuordnung prüfen (RC-10, RC-11).

## Impact

`scaffold.ts`, neue Datei, Importeure, Modell; ~4 Dateien.

## Akzeptanz

1. Beide Dateien höchstens 500 Zeilen.
2. RC-01 und RC-11 ohne neuen Befund.
3. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

keine

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
