# CR-GC-1113: Sechs Ausnahmen als Abnahme binden, fuenf Bindungen am Rumpf pruefen

**Erstellt:** 2026-12-08
CR-GC-1067

---

**Bezug:** CR-GC-1067 (Testdateien je TEST gebunden), CR-SM-468 (Regel RC-14).

## Root Cause

CR-GC-1067 setzte 15 Testdateien auf die Ausnahmeliste `tests/testdateien-ausnahmen.json`. Sechs davon prüfen dauerhaft eine Eigenschaft des Repos: zwei Gleichheitsprüfungen nach abgeschlossenen Umbauten und vier Prüfungen der Ordnung im Repo. Dazu stützten sich fünf Bindungen nur auf Kopf und Titel der Testdatei, nicht auf ihren Rumpf.

## Solution

1. Jede der sechs Dateien bekommt einen TEST mit `verify` auf die REQ, die sie belegt: zuerst eine vorhandene REQ, sonst eine neue nach se:author-req mit Erfüller. Die Ausnahmeliste behält 9 Einträge.
2. Die fünf schwachen Bindungen (`steer-optimum`, `generate.task`, `stagnation`, `mcp.compact-serialization`, `graph-store`) werden am Rumpf geprüft; passt der TEST nicht, wird umgebunden oder der passende TEST angelegt.

## Impact

Modell (testRefs, neue TEST und REQ), Ausnahmeliste. Kein Code. RC-14 bleibt 0.

## Akzeptanz

1. Die Ausnahmeliste hat 9 Einträge; die 6 Dateien sind je an einen TEST mit `verify` auf ihre REQ gebunden.
2. Jede der 5 Bindungen ist am Rumpf belegt (Tabelle im CR).
3. RC-14 = 0, `rules_get_violations` ohne neuen Fehler, volle Suite grün bis auf `tests/distribution.test.ts` (Link-Modus).

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Sind Gleichheitsprüfungen nach Umbauten und Prüfungen der Ordnung im Repo Abnahmen? | Ja: Was eine Eigenschaft des Repos dauerhaft prüft, belegt eine Anforderung. | Entscheidung des Autors am 2026-12-08. |
| Wie werden schwache Bindungen geprüft? | Am Rumpf der Tests, nicht nur am Kopf; passt der TEST nicht, umbinden oder passenden TEST anlegen. | Entscheidung des Autors am 2026-12-08. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
