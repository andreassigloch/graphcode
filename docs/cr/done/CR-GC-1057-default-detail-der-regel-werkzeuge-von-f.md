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

---

## Umsetzung (Teil 1)

**Dateien (10):** `src/projections/report.ts` (Standard `grouped`, Beschreibung, Zusage CR-GC-309 abgelöst), `.claude/commands/se/close-violations.md` (Version 8 auf 9, `candidate_targets` mit `detail: "full"`),
`tests/mcp.mutate-violations.test.ts` (Anker umgeschrieben, neuer Test), `tests/mcp.violation-context.test.ts`, `tests/evaluation.reconciliation.test.ts`,
`scripts/model-test-set.json` (neu gemessen), die zwei neu erzeugten Vertragstests `tests/vertrag/SCHEMA-rules-{evaluate,get-violations}-input.vertrag.test.ts` (parse({}) liefert `grouped`), diese Datei.

**Testaufrufe ohne `detail`:** 16 per grep (Stand vor dem Bau). 6 auf `detail: 'full'` umgestellt (violation-context 3, reconciliation 2, mutate-violations 1 als neuer Test mit gruppiertem und vollem Aufruf);
die übrigen 10 prüfen `total`, `skipped`, `umbau` oder Warnungsfilter und gelten für die gruppierte Form unverändert (grün).

**Rot-Beleg:** Der neue Test in `mcp.mutate-violations` war vor der Änderung rot (Antwort ohne `detail` nicht gruppiert, `expected false to be true`), danach grün.
Nach der Änderung waren violation-context (3) und reconciliation (2) rot, weil sie `context` bzw. Einzelbefunde lasen; mit `detail: 'full'` grün.

**Läufe:** Skill- und betroffene Testdateien 34 Dateien, 388 Tests grün; `verify-model.completeness` nach `npm run verify:model:messen` grün.

**Schnitt (FAQ cr-dateigrenze-ausnahme):** Hinweistexte (`src/projections/tool-help.ts`, `src/surface/write.ts`) gehen in einen Folge-CR.
`tool-help.ts` formuliert die rules_evaluate-Hilfe um: Ohne `detail` kommt die gruppierte Form, `detail:'full'` liefert alle Befunde mit `context`. `write.ts` ergänzt im graph_mutate-Hinweis, dass candidate_targets nur mit `detail "full"` kommen.
Die Vertragstests wurden mit `graphcode vertragstest` aus dem Zod-Symbol neu erzeugt; ein Modellzug war nicht nötig.
