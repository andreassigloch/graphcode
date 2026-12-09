# CR-GC-1120: stalled-Test und zwei Gegenmassnahmen im Modell

**Erstellt:** 2026-12-09
CR-GC-1118

---

**Bezug:** CR-GC-1117, CR-GC-1118 (offene Fragen der Sitzungen). Entscheidungen des Autors vom 2026-12-09.

## Befund

1. `tests/stagnation.test.ts:147` führt `stalled` gezielt herbei. Sein TEST `TEST-focus-memory-abbruchregel` prüft aber nur `REQ-monotone-convergence`, nicht `REQ-done-iff-no-focus`, die `stalled` beschreibt. Der TEST von `REQ-done-iff-no-focus` (`tests/generate.statemachine.test.ts:116`) nimmt `done` oder `stalled` hin und erzwingt `stalled` nicht.
2. `REQ-se-plan-dateigrenze-und-r21` und `REQ-werkzeugbeschreibung-echte-parameter` hängen unter `REQ-risk-skill-instructs-rejected-move` wie die sieben Anleitungs-REQ aus CR-GC-1118, tragen aber nicht die Rolle `mitigation`.

## Zielbild

Nur Modell.
1. `TEST-focus-memory-abbruchregel -verify-> REQ-done-iff-no-focus` zusätzlich.
2. Beide REQ tragen `role: mitigation`, wie die sieben aus CR-GC-1118.

## Akzeptanz

- `rules_get_violations` ohne Fehler; die TEST-Dateien bleiben grün.

## Umfang

`docs/graph/graphcode.graph.json`, dieser CR-Text.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Prüft `TEST-focus-memory-abbruchregel` auch `REQ-done-iff-no-focus`? | ja | Er führt `stalled` gezielt herbei (Autor, 2026-12-09). |
| Sind die zwei weiteren REQ unter dem Risiko Gegenmaßnahmen? | ja | Gleicher Grund wie die sieben aus CR-GC-1118 (Autor, 2026-12-09). |

## Im Bau entschieden

| Frage | Festlegung | Begründung |
|---|---|---|
| Beschreibung von `TEST-focus-memory-abbruchregel` | „offene Frage an den Autor“ durch den Bezug auf `REQ-done-iff-no-focus` ersetzt | Die Frage ist entschieden; der Text darf ihr nicht widersprechen. |
| Umfangskanten | `CR-GC-1120 -relation->` die drei REQ | Die CR-Kante zeigt nicht auf TEST; für den TEST hängt sie an dessen REQ. |

## Ergebnis

- Modell 1904 → 1907, `rules_get_violations` (all): 0 Fehler.
- `tests/stagnation.test.ts`, `tests/generate.statemachine.test.ts`: 22 von 22 grün.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
