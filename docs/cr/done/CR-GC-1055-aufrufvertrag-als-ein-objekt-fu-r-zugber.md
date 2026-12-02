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

## Ergebnis und Abweichungen

- Code: Commits 1058e158 und f004dca2 (Lane ITEM-2026-1653). `ZugAnfrage` und `BerichtFehlt` sind Zod-Schemas in
  `src/kernel/measure/zug-bericht.ts`; vier Aufrufer umgestellt, kein Aufruf mit Positionsargumenten bleibt (grep).
- Modell (v1726 bis v1728): `SCHEMA-zug-anfrage` an `FLOW-zug-anfrage-suggest`, `SCHEMA-bericht-fehlt` an neuem
  `FLOW-zug-bericht-fehlt`.
- Vertragstests erzeugt und grün: 262 Fälle für `SCHEMA-zug-anfrage`, 6 für `SCHEMA-bericht-fehlt`. Der Erzeuger
  verwarf drei Fälle an `policy.apTable.*Bands[].from` (Wert 10 ist erlaubt).
- Der Test zu CR-GC-1044 (`tests/suggest.gleiche-vorschlaege.test.ts`) ist grün.
- Abweichung 1: Der Fehlerfall hängt nicht an `FLOW-zug-bericht`. Ein FLOW trägt genau ein SCHEMA
  (FAQ `flow-ein-schema`), darum der eigene Fluss.
- Abweichung 2: `zugBericht` parst `before` und `after` je Aufruf mit `GraphSchema`, nach dem Vorbild CR-GC-1025.
  Die Laufzeit der drei betroffenen Testdateien blieb gleich (2,04 bis 2,07 s neu, 2,09 bis 2,37 s alt).
- Abweichung 3: Auch `FLOW-zug-anfrage` (von graph_mutate) trägt jetzt `SCHEMA-zug-anfrage`. Mit zwei
  verschiedenen Anfrage-Schemas meldete `graphcode typbindung` FUNC-zug-bericht als nicht prüfbar.
- Abweichung 4: `tests/typbindung/bindungen.ts` neu erzeugt. FUNC-zug-bericht bleibt Altlast
  (`tests/typbindung/altlast.json`): Der Typ `ZugAnfrage` führt `before`, `after` und `davor` als `Graph` und
  `Davor`, nicht als `z.infer` des Schemas. Das ist Gegenstand von ITEM-2026-1652.
- Offen für den Autor: `mitBericht` nimmt weiter vier Argumente nach Position.

---

## Umfang laut `graph_impact`

Wurzeln: FUNC-zug-bericht, FLOW-zug-bericht, FLOW-zug-anfrage-suggest.
