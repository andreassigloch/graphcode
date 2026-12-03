# CR-GC-1070: se-fmea schreibt jede bewertete Fehlerart als Risiko ins Modell

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-881.json (Lane: code)

## Root Cause

`.claude/commands/se-fmea.md` (v16) Zeile 137 zeigt die Risikomatrix, empfiehlt `leave` für Low-AP-Fehlerarten und lässt
den Nutzer je Zeile wählen; eine abgelehnte Fehlerart bleibt nur im Dokument. Der Autor entschied am 2026-10-12
(CR-GC-802, Abschnitt Anlass): „Was eine Bewertung trägt, gehört ins Modell; ein Risiko mit S/O/D genügt, die Ontologie
bleibt unverändert.“ Am 2026-12-03 bestätigt: Das gilt allgemein, nicht nur für den Nachtrag.

## Solution

1. Schritt 1 des Abschlusses schreibt jede bewertete Fehlerart als Risiko-REQ mit `severity`, `occurrence`, `detection`, auch
   Low-AP. Die Frage an den Nutzer je Zeile entfällt; der Nutzer wählt nur noch, welche Gegenmaßnahmen als REQ entstehen.
2. Eine Fehlerart, die am Code widerlegt ist (wie FM-09 in CR-GC-802), wird nicht geschrieben und im Bericht mit Beleg genannt.
3. Die Skill-Version steigt auf 17; der Konformanztest des Skills zieht nach.

## Impact

Ein Skill und sein Test. Künftige FMEA-Läufe schreiben mehr Risiko-Knoten; die Ontologie bleibt unverändert.

## Akzeptanz

1. Der Skill-Text nennt keine Auswahl je Fehlerart mehr (grep `leave`), und jede bewertete Fehlerart wird Risiko-REQ.
2. Der Konformanztest von se-fmea ist grün.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Schreibt die FMEA jede bewertete Fehlerart ins Modell? | Ja, als Risiko-REQ mit S/O/D, auch Low-AP; nur am Code widerlegte Fehlerarten nicht. | Entscheidung des Autors am 2026-10-12 (CR-GC-802), als allgemein gültig bestätigt am 2026-12-03 (ITEM-2026-881). |
| Liest die FMEA das Alter des Nachweises je Risiko? | Nein. | Entscheidung des Autors am 2026-12-03: AF prüft bewusst keine Aktualität (CR-SM-395). |
