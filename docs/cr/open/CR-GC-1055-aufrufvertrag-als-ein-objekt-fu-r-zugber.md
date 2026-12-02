# CR-GC-1055: Aufrufvertrag als ein Objekt für zugBericht, Fehlerfall BerichtFehlt als eigenes SCHEMA (aus CR-GC-1024)

**Erstellt:** 2026-12-02
**Item:** bok/items/ITEM-2026-1653.json (Lane: code)

---

## Root Cause

`zugBericht(before, after, policy, opts, davor)` (`src/kernel/measure/zug-bericht.ts:127`) nimmt fünf Argumente nach
Position. Sein Fehlerfall `BerichtFehlt` ist nur ein Interface (Zeile 104), kein SCHEMA. Im Modell stehen
`FUNC-zug-bericht`, `FLOW-zug-bericht` und `FLOW-zug-anfrage-suggest`, aber kein Vertrag für den Fehlerfall.
CR-GC-1025 hat das als ITEM-2026-1653 abgespalten; CR-GC-1024 nennt es als Voraussetzung der Typprüfung (ITEM-2026-1652).

## Solution

Nach dem Vorbild von CR-GC-1025 (crGroups, impactedTests):
1. `zugBericht` nimmt ein Objekt `{ before, after, policy, probe, davor? }`, beschrieben durch ein Zod-Schema der Anfrage.
2. `BerichtFehlt` wird ein Zod-Schema; die Rückgabe ist eine Union aus `ZugBericht` und `BerichtFehlt`.
3. Alle Aufrufer werden umgestellt (heute `zug-bericht.ts:160`; per grep nach `zugBericht(` in `src/` und `tests/`).
4. Modellzug (Koordinator): SCHEMA für Anfrage und Fehlerfall mit `realRef`, an `FLOW-zug-anfrage-suggest` bzw.
   `FLOW-zug-bericht`; je SCHEMA der erzeugte Vertragstest.

## Impact

`zug-bericht.ts`, seine Aufrufer, Tests, Modell. Braucht eine laufende graphcode-Sitzung für den Modellzug.

## Akzeptanz

1. Kein Aufruf von `zugBericht` mit Positionsargumenten bleibt (grep).
2. Der Fehlerfall parst gegen sein Schema; die Vertragstests sind erzeugt und grün.
3. Die Messung aus CR-GC-1044 (Stand davor einmal je Zugfolge) bleibt gleich: ihr Test ist grün.

## Entscheidungen

keine

---

## Umfang laut `graph_impact`

Wurzeln: FUNC-zug-bericht, FLOW-zug-bericht, FLOW-zug-anfrage-suggest.
