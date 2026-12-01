# CR-GC-1048: verify:code waehlt tests/verify-model.completeness.test.ts nicht, wenn sich eine Testdatei aendert — Schlupf im Volllauf CR-GC-1043

**Erstellt:** 2026-12-01
**Item:** bok/items/ITEM-2026-1793.json (Lane: code)

---

## Root Cause, Solution, Impact

- **Root cause:** Die Auswahl von `verify:code` folgt Importen und gemessenen Modul-Ladezugriffen (CR-GC-1040). Tests, die Repo-Dateien als Text lesen, fallen durch. Seit 15.11. stammt fast jeder Schlupf aus zwei Klassen:
  - `tests/verify-model.completeness.test.ts` (3×: CR-GC-941, -1035, -1043): liest Inhalt und Hash jeder Testdatei; eine geänderte Testdatei macht ihn rot, ohne dass er ausgewählt wird.
  - Skill-Tests (4×: CR-GC-938 dreifach, -952): lesen `.claude/commands/**/*.md`; eine geänderte Skill-Datei wählt sie nicht.
- **Solution:** Die Auswahl erkennt Lesezugriffe auf Dateien, nicht nur Modul-Ladezugriffe. Vorzug: die Messung (`verify:model:messen`, Feld `laedt` in `scripts/model-test-set.json`) zeichnet auch gelesene Repo-Dateien auf, und `impactedTests()` wählt einen Test, dessen gemessene Lesemenge eine Datei der Änderung enthält. Für `verify-model.completeness` heißt das: er liest jede Testdatei, also wählt ihn jede geänderte Testdatei. Keine zweite Auswahlfunktion neben `impactedTests()` (FAQ `welche-tests-fahren` Punkt 6). Geht die Messung für einen Fall nicht (z. B. eine neue Datei, die es beim Messen nicht gab), stoppen und melden, nicht eine Sonderregel erfinden.
- **Impact:** Die zwei häufigsten Schlupf-Klassen verschwinden. Die Auswahl wächst nur bei Änderungen an Testdateien oder Skill-Texten.

## Akzeptanz

- [x] Eine geänderte Testdatei wählt `tests/verify-model.completeness.test.ts` (`tests/test-selection.geladen.test.ts`, rot gesehen). Ursache war `selectForChange`: es übersprang die gemessenen Leser einer geänderten Testdatei. Dazu wählt ein gemessenes Verzeichnis-Listing seinen Lister, wenn eine Datei darin neu oder gelöscht ist; ein Listing zählt nur, wenn Repo-Code es aufruft.
- [x] Eine geänderte Skill-Datei wählt die Skill-Tests, die sie lesen. War seit CR-GC-1040 schon erfüllt (gemessene Lesezugriffe); der Test bleibt als Wächter, rot nicht möglich.
- [x] Nachgespielt mit heutiger Messung: 1043 vorher 1 / nachher 15 Dateien, Schlupf-Test nachher enthalten; 1035 13 / 14, enthalten; 952 34 / 40, enthalten. Eine neue Datei unter `src/` wählt 199 Tests (168 Lister von `src/`, vor allem build-stamp) — gemessen, nur bei neuen oder gelöschten Dateien.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wie erkennt die Auswahl Tests, die Dateien als Text lesen? | Über die gemessene Lesemenge in derselben Messung wie die Ladezugriffe, nicht über eine Liste von Sonderfällen | Autor 01.12.2026; eine Auswahlfunktion (CR-GC-799) |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
