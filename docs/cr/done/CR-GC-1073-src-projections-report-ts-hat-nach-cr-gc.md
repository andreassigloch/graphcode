# CR-GC-1073: report.ts unter 500 Zeilen — graph_help und graph_authoring_guide in report-help.ts

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1856.json (Lane: code). Folge aus CR-GC-1065.

## Root Cause

`src/projections/report.ts` hat nach CR-GC-1065 603 Zeilen; die Grenze ist 500 (FAQ `datei-ueber-500-schneiden`). Die Datei
trägt neben den Regel-, Audit- und Readiness-Werkzeugen auch `graph_help` und `graph_authoring_guide` (rund 120 Zeilen), die
nichts mit der Auswertung teilen.

## Solution

1. `graph_help` und `graph_authoring_guide` ziehen in eine neue Datei `src/projections/report-help.ts`; die Registrierung bleibt,
   wo sie ist, und importiert von dort. Kein Verhalten ändert sich.
2. Modellzug (Koordinator): `realRef` der betroffenen FUNC und SCHEMA zeigt auf die neue Datei; MOD-Zuordnung prüfen (RC-10, RC-11).
3. Vertragstests der betroffenen SCHEMA mit `npx graphcode vertragstest` neu erzeugen, wenn ihr Importpfad sich ändert
   (Commit-Nachricht nennt diesen CR, Hook aus CR-GC-1066).

## Impact

Zwei Quelldateien, Modell (realRef), eventuell erzeugte Vertragstests. Kein Verhalten, keine Werkzeugbeschreibung ändert sich.

## Akzeptanz

1. `report.ts` und `report-help.ts` haben je höchstens 500 Zeilen.
2. RC-01 und RC-11 melden keinen neuen Befund.
3. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

keine
