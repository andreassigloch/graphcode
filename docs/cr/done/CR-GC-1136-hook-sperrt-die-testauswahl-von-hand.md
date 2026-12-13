# CR-GC-1136: Hook sperrt die Testauswahl von Hand

**Erstellt:** 2026-12-13
Auftrag des Autors am 2026-12-13 nach der Auswertung der Sitzungsprotokolle

---

## Befund

Auswertung der 367 Sitzungsprotokolle vom 2026-10-16 bis 2026-12-13: 2.147 `vitest`-Läufe mit von Hand gewählten Dateien und 443 volle Läufe stehen 324 Läufen von `npm run verify:code` gegenüber. Die Regel steht in `CLAUDE.md` (Test discipline) und in der FAQ `welche-tests-fahren`. Ein Lauf von Hand meldet kein Ergebnis an `graph_test_ingest` und zählt in keiner Schlupf-Messung.

## Ziel

In einem Repo mit `verify:code` fährt ein Agent die Tests einer Änderung über die Spur. Von Hand fährt er nur Testdateien, die er gerade ändert.

## Umfang

1. Neuer PreToolUse-Hook `.claude/hooks/deny-hand-test-selection.sh`, registriert für `Bash`.
2. Der Hook wirkt nur, wenn `package.json` des Repos das Skript `verify:code` trägt. In jedem anderen Repo endet er ohne Wirkung.
3. Der Hook sperrt:
   - `vitest run` und `npm test` ohne Dateiargument (volle Suite),
   - `vitest run <Dateien>`, wenn eine genannte Datei laut `git status` unverändert ist.
4. Der Hook lässt durch:
   - `npm run verify:code`, `npm run verify:model`, `npm run test:melden`,
   - `vitest run <Dateien>`, wenn jede genannte Datei geändert oder neu ist (rot sehen, dann grün),
   - einen Befehl mit dem Präfix `GRAPHCODE_HAND_TESTS=1` (einen roten CI-Test nachstellen).
5. `CLAUDE.md` nennt den Hook unter „Enforced, not documented".
6. Modell: ein TEST mit `testRefs` an `REQ-testspur-passt-zum-diff`.

## Abnahme

1. Der Test fährt das echte Hook-Skript in einem Wegwerf-Repo mit einer committeten und einer geänderten Testdatei: je gesperrter Fall Exit 2 mit `npm run verify:code` im Blockgrund, je erlaubter Fall Exit 0 ohne Ausgabe.
2. Ohne `verify:code` in `package.json` endet jeder Fall mit Exit 0.
3. Der Hook ist in `settings.json` für `Bash` registriert und geht mit dem Scaffold zum Consumer.

## Nicht in diesem CR

- Die Regel für Repos ohne `verify:code`: Dort gibt `graph_tests` den `vitest`-Befehl aus, den der Agent von Hand fährt.
- Eine Änderung an `verify:code` selbst.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Darf ein Agent in graphcode eine Testdatei von Hand fahren? | Nur eine Testdatei, die laut `git status` geändert oder neu ist. Jede andere Auswahl kommt aus `npm run verify:code`. Ausnahme mit Präfix `GRAPHCODE_HAND_TESTS=1`: einen roten CI-Test nachstellen. | Der Lauf „erst rot, dann grün" einer Testdatei in Arbeit braucht keine Auswahl. Jede andere Handauswahl meldet kein Ergebnis und zählt in keiner Schlupf-Messung. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Kein neuer REQ: Der TEST `TEST-deny-hand-test-selection` hängt an `REQ-testspur-passt-zum-diff`. Grund: Der Hook setzt diese Anforderung durch.
- Ein Verzeichnis als Argument (`vitest run tests/`) gilt als Handauswahl, auch wenn es geänderte Dateien enthält. Grund: Die Ausnahme gilt der einzelnen Datei in Arbeit.
- `GRAPHCODE.md` nennt den Hook nicht. Grund: In einem Repo ohne `verify:code` ist der Hook ohne Wirkung, und der Text hat laut `tests/vorspann.test.ts` keinen Platz mehr.
- Die Zeile zu `deny-snapshot-read` in `CLAUDE.md` (CR-GC-1135) reist in diesem Commit mit. Grund: Eine parallele Sitzung hatte den Commit von CR-GC-1135 schon veröffentlicht.
- Stand der Spur: 72 von 74 Testdateien grün. Rot sind `tests/typbindung.test.ts` und `tests/verify-model.completeness.test.ts` (ungemessene `tests/grenzmenge.test.ts`). Beide folgen aus der offenen Arbeit der parallelen Sitzung an CR-GC-1137 und CR-GC-1138 im selben Arbeitsordner, nicht aus diesem CR.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 1980, Tiefe 1, Wurzeln: `REQ-testspur-passt-zum-diff`._

Reichweite: 0 Elemente (); Blackbox-Rand 0, nicht geoeffnet.

Dateien (realRef, 0):
- (keine)

Tests (`graph_tests`, 2):
- tests/test-selection.audit.test.ts
- tests/verify-model.completeness.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
