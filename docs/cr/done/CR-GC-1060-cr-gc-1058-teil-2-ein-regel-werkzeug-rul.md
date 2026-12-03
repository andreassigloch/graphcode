# CR-GC-1060: Ein Regel-Werkzeug — rules_get_violations mit scope, rules_evaluate entfällt (CR-GC-1058 Teil 2)

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1825.json (Lane: code), nimmt ITEM-2026-1824 mit.
**Gruppe:** CR-GC-1060 → CR-SM-466 und CR-GVE-410 → Löschschritt in graphcode (Schnitt siehe unten).

## Root Cause

`rules_evaluate` und `rules_get_violations` (`src/projections/report.ts:196`, `:233`) liefern dieselbe Auswertung. Beide
tragen `skipped` und `notInGate`; der Unterschied ist nur der Umfang: `rules_get_violations` antwortet über die
Arbeitsmenge der Sitzung (CR-GC-613, `schneide(…)`), `rules_evaluate` über das ganze Modell. Zwei Werkzeuge kosten in jeder
Sitzung Kontext und lassen den Agenten wählen, wo ein Parameter reicht (ITEM-2026-690, CR-GC-1058).

## Solution

1. `rules_get_violations` bekommt `scope: "session" | "all"`. Ohne Angabe gilt wie bisher (`session`) die Arbeitsmenge der Sitzung;
   `scope: "all"` antwortet über das ganze Modell, so wie heute `rules_evaluate`. `detail` bleibt, Standard `grouped`
   (CR-GC-1057). Beschreibung des Werkzeugs und `graph_help` werden angeglichen.
2. Die zwei Hinweistexte aus ITEM-2026-1824 (`tool-help.ts`, `write.ts`) nennen den neuen Standard.
3. Alle Aufrufer in graphcode werden auf `rules_get_violations` umgestellt: src, Skills in `.claude/`, Tests, `CLAUDE.md`
   (Tabelle und ToolSearch-Zeile), README. Gezählt am 2026-12-02: 57 Dateien.
4. Erst nachdem CR-SM-466 und CR-GVE-410 ausgeliefert sind: `rules_evaluate` wird aus dem Register genommen, sein Handler
   und `RulesEvaluateInputSchema` gelöscht, der Modellknoten entfernt (FAQ `entfernen-reihenfolge`, Punkt 5).

**Schnitt (Grenze 10 Dateien):** Schritt 1 und 2 sind dieser CR. Schritt 3 läuft in Folge-CRs derselben Gruppe, je
höchstens 10 Dateien, jeder für sich grün; Schritt 4 ist der letzte CR. Die Folge-CRs schneidet der Koordinator beim
Bau aus `graph_impact` auf die FUNC von `rules_evaluate`.

## Impact

Jeder Agent sieht ein Regel-Werkzeug weniger. `@sigloch/cr` (`packages/cr/src/host.ts:252`) und das Dashboard von
graph-view-edit rufen `rules_evaluate` über den Host-Socket; sie brechen, wenn Schritt 4 vor ihrer Umstellung läuft.
Modellzug für den neuen Parameter am SCHEMA der Eingabe und den Vertragstest (`npx graphcode vertragstest`).

## Akzeptanz

1. `rules_get_violations({scope:"all"})` liefert dieselben Befunde, `skipped` und `notInGate` wie heute `rules_evaluate`;
   ein Test vergleicht beide, bevor Schritt 4 `rules_evaluate` löscht.
2. Ohne `scope` bleibt die Antwort gleich (bestehende Tests grün).
3. Nach Schritt 4 nennt kein Skill, Test, Hilfetext und keine Doku in graphcode `rules_evaluate` (grep), und CR-GC-1058
   Akzeptanz 2 ist erfüllt.
4. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Wie heißt der Umfang-Parameter am einen Regel-Werkzeug? | `scope: "session" \| "all"`, Standard `session`. | Entscheidung des Autors am 2026-12-03 (ITEM-2026-1825); nicht `open`, weil die Antwort schon ein Feld `open` (offene statt abgenommene Befunde, CR-GC-1053) trägt. |

## Ergebnis Schritt 1 und 2

- Code: Commits fe9b051f und 3d27c2a9 (Lane ITEM-2026-1825); Modell 9b727f74. Ganze Suite über `aise integrate` grün.
- `rules_get_violations` nimmt `scope: "session" | "all"`, Standard `session`. Bei `all` ist `umfang.art`
  `ganzes-modell`.
- Festlegung beim Bau: Bei `scope: "all"` trägt die Antwort zusätzlich `importCoverage` und `callCoverage`, wie
  `rules_evaluate`. `@sigloch/cr` (`host.ts`, `EvaluateSchema`) und der Skill se-vorbereitung lesen `callCoverage`.
  Bei `session` fehlen beide Felder; die Standardantwort wächst nicht.
- Akzeptanz 1 und 2: `tests/rules-scope.test.ts` (TEST-rules-scope an REQ-rules-scope-all). Vertragstest
  `SCHEMA-rules-get-violations-input` neu erzeugt, 14 Fälle.
- ITEM-2026-1824 erledigt: `tool-help.ts` (neuer Eintrag zu `rules_get_violations`, Standard `grouped` bei
  `rules_evaluate`), `write.ts` (`candidate_targets` nur mit `detail: "full"`).
- Offen, mit eigenen CRs: Schritt 3 in CR-GC-1061 (Skills, Skripte), CR-GC-1062 (Doku, `CLAUDE.md`, README),
  CR-GC-1063 und CR-GC-1064 (Tests, Texte im Code). Schritt 4 und Akzeptanz 3 in CR-GC-1065, nach CR-SM-466 und
  CR-GVE-410.
- Befund: `src/projections/report.ts` hat 642 Zeilen (vorher 631, Grenze 500).
