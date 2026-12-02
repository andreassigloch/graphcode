# CR-GC-1057: Default detail der Regel-Werkzeuge von full auf grouped: rules_get_violations wurde in 98 von 100 gemessenen Aufrufen ueberschrieben (2026-08-29..09-30), rules_evaluate in 33 von 34. Schnittstellenaenderung, kein Textschnitt: 16 Testaufrufe ohne detail, Skill se:close-violations liest context.candidate_targets (muss dann detail full nennen, Skill-Version heben), Zusage aus CR-GC-309 und ihr Anker in mcp.mutate-violations sind umzuschreiben. Herausgeloest aus ITEM-2026-687 / CR-GC-722

**Erstellt:** 2026-12-02
**Item:** bok/items/ITEM-2026-689.json (Lane: code)

---

## Root Cause

Der Standard von `detail` an `rules_get_violations` und `rules_evaluate` ist `full` (`src/projections/report.ts:62-65`).
Gemessen 2026-08-29 bis 09-30: In 98 von 100 Aufrufen von `rules_get_violations` und 33 von 34 von `rules_evaluate`
haben Agenten ihn überschrieben. Der Standard stammt aus einer Zusage in CR-GC-309.

## Solution

1. Standard `grouped` für beide Werkzeuge.
2. Der Skill `se:close-violations` liest `context.candidate_targets`; er nennt dafür ausdrücklich `detail: "full"`.
   Die Skill-Version steigt.
3. Die Zusage aus CR-GC-309 und ihr Anker im Test `mcp.mutate-violations` werden auf den neuen Standard umgeschrieben.
4. Die 16 Testaufrufe ohne `detail` (Zahl aus ITEM-2026-689; per grep neu zählen) nennen `full`, wo sie Einzelbefunde
   prüfen, sonst prüfen sie die gruppierte Form.

Hält der CR mit den Testdateien die Grenze von 10 Dateien nicht, wird er geteilt: Code und Skill zuerst, Tests im
zweiten CR derselben Gruppe.

## Impact

Jeder Agent, der die Werkzeuge ohne `detail` ruft, bekommt die gruppierte Form. Der FAQ-Eintrag `diagnose-default-full`
folgt danach dem Code (Pflege in aise-bok).

## Akzeptanz

1. Ein Aufruf ohne `detail` liefert die gruppierte Form; ein Test dazu ist vor dem Fix rot.
2. `se:close-violations` arbeitet unverändert (sein Konformanztest ist grün).
3. Volle Suite grün über `aise integrate`.

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Welchen Standard hat `detail` an den Regel-Werkzeugen? | `grouped` statt `full`. | Entscheidung des Autors am 2026-12-02; 98 von 100 Aufrufen überschrieben `full` (ITEM-2026-689). |

---

## Umfang laut `graph_impact`

Code: `src/projections/report.ts`, Skill `se:close-violations`, Tests. Läuft nach CR-GC-1053 (gleiche Datei) und vor
CR-GC-1058 Teil 2 (Zusammenlegung der Werkzeuge).
