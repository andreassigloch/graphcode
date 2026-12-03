# CR-GC-1066: Vertragsinhalt schützen — Hash des Schemas im erzeugten Vertragstest

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1659.json (Lane: code), mit ITEM-2026-1454 zusammengelegt.

## Root Cause

Ein Zod-Vertrag mit `realRef` lässt sich still ändern. Der erzeugte Vertragstest (`src/projections/vertragstest.ts`,
Verb `graphcode vertragstest`, CR-GC-962) prüft Beispiele, Grenzen und Ablehnungen; er wird rot, bis jemand ihn neu
erzeugt, und das geht ohne CR am Modell (CR-GC-1024, Tabelle „Inhalt still geändert – teilweise abgesichert“). Eine
Erweiterung eines `z.enum` fällt gar nicht auf: Die erzeugten Fälle nehmen weiter an, was sie vorher annahmen
(CR-GC-963:29).

## Solution

1. Jeder erzeugte Vertragstest bekommt einen Fall „Inhalt unverändert“: Er bildet einen Hash (sha256) über die
   JSON-Schema-Form des Zod-Schemas (`z.toJSONSchema`) und vergleicht ihn mit dem Hash, der beim Erzeugen in die
   Testdatei geschrieben wurde. Wertelisten (`enum`, `literal`, Varianten) sind Teil der Form; eine Erweiterung ändert den Hash.
2. `scripts/commit-pruefung.mjs` lehnt einen Commit ab, der die Hash-Zeile einer Datei unter `tests/vertrag/` ändert, wenn
   die Commit-Nachricht keinen CR nennt (`CR-GC-…`). Damit geht jede Vertragsänderung über einen CR.
3. Alle bestehenden Vertragstests werden mit dem Verb neu erzeugt (Fan-out, FAQ `cr-dateigrenze-zahl`); die Diffs zeigen
   nur die neue Hash-Zeile.

## Impact

`src/projections/vertragstest.ts`, `scripts/commit-pruefung.mjs`, ihre Tests; die erzeugten Dateien unter `tests/vertrag/`
als Fan-out. Keine Ontologie-Änderung, kein Modellzug außer `testRefs`, falls neue Testdateien entstehen (keine erwartet).

## Akzeptanz

1. Ein Test erweitert ein `z.enum` in einem Prüfschema und sieht den Fall „Inhalt unverändert“ rot (vor dem Fix grün).
2. Die Commit-Prüfung lehnt eine geänderte Hash-Zeile ohne CR-Nennung ab und nimmt sie mit Nennung an (Test).
3. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Wo liegt der Schutz des Vertragsinhalts? | Als Hash der Schema-Form im erzeugten Vertragstest; eine Änderung der Hash-Zeile braucht einen CR in der Commit-Nachricht. Keine Ontologie-Änderung. | Entscheidung des Autors am 2026-12-03 (Cluster D, ITEM-2026-1659). |
