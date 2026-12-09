# CR-GC-1118: Offene Modellfragen aus den Straengen umsetzen

**Erstellt:** 2026-12-09
CR-GC-1116

---

**Bezug:** CR-GC-1113, CR-GC-1115, CR-GC-1116 (offene Fragen an den Autor). Entscheidungen des Autors vom 2026-12-09.

## Befund

1. Sieben REQ aus CR-GC-1115 legen fest, was eine Anleitung für Autoren dem Agenten sagt, damit er keinen vom Gate abgelehnten Zug anweist. Sie hängen unter `REQ-risk-skill-instructs-rejected-move`, tragen aber nicht die FMEA-Rolle einer Gegenmaßnahme.
2. `tests/sichten-nicht-in-git.test.ts` steht auf der Ausnahmeliste `tests/testdateien-ausnahmen.json`. Er prüft eine Eigenschaft des Repos und ist damit eine Abnahme, hat aber keinen TEST.
3. `REQ-shared-views-no-fork` und `REQ-live-event-in-contracts` beschreiben einen früheren Umbau, keine Eigenschaft des Systems.

## Zielbild

1. Die sieben REQ tragen die Rolle `mitigation` und sind der Fehlerursache zugeordnet, gegen die sie wirken, so wie die übrigen Gegenmaßnahmen im Modell.
2. `tests/sichten-nicht-in-git.test.ts` hat einen TEST mit `testRefs` und `verify` auf die REQ, deren Eigenschaft er prüft; die Datei steht nicht mehr auf der Ausnahmeliste.
3. Beide REQ sind gelöscht. Ihre TEST hängen an der REQ, deren Eigenschaft sie prüfen, oder fallen mit Begründung weg.

## Akzeptanz

- `rules_get_violations` ohne Fehler, RC-14 = 0.
- Volle Suite grün bis auf `tests/distribution.test.ts` (contracts noch nicht veröffentlicht).

## Umfang

`docs/graph/graphcode.graph.json`, `tests/testdateien-ausnahmen.json`, dieser CR-Text.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Sind die sieben Anleitungs-REQ aus CR-GC-1115 Gegenmaßnahmen? | Ja. | Entscheidung des Autors am 2026-12-09. |
| Bekommt `tests/sichten-nicht-in-git.test.ts` einen TEST? | Ja. | Entscheidung des Autors am 2026-12-09. |
| Bleiben `REQ-shared-views-no-fork` und `REQ-live-event-in-contracts`? | Nein, beide werden gelöscht. | Entscheidung des Autors am 2026-12-09. |
| Wandern die vier REQ direkt unter SYS aus CR-GC-1113 und CR-GC-1067? | Nein, vorerst nicht. | Entscheidung des Autors am 2026-12-09. |

## Im Bau entschieden

1. **Gegenmaßnahme wie im Modell:** `role: mitigation` an den sieben REQ. Die `compose`-Kante vom Risiko bestand schon
   (Vorbild `REQ-risk-owner-ends-with-docked-sessions -compose-> REQ-docked-session-reelects-once`). Jede hat eine erfüllende FUNC.
2. **Begründung am Risiko nachgezogen:** `rationale` von `REQ-risk-skill-instructs-rejected-move` sagte „gelassen, ohne
   Gegenmassnahme“; jetzt nennt sie die sieben Gegenmaßnahmen seit CR-GC-1118.
3. **`TEST-sichten-nicht-in-git` verifiziert `REQ-docs-taxonomy`:** Sichten sind erzeugt und wegwerfbar, das Modell ist der
   Nachweis. Der Test prüft genau das: Sichten nicht in git, Modell schon, Regel-Matrix erzeugt sich selbst.
4. **TEST der gelöschten REQ:**
   - `TEST-shared-views-no-fork` → `REQ-import-se-ontology` (prüft: Regelbasis und Ontologie aus dem Familienpaket, kein Fork).
   - `TEST-live-event-contract` → `REQ-harness-schema-in-contracts` (prüft: das Live-Ereignis folgt dem Vertrag aus `@sigloch/contracts/harness`).
   - `TEST-views-conformance` verifiziert weiter `REQ-doc-export`; nur die Kante zur gelöschten REQ entfiel.
   - Die Beschreibungen der zwei umgehängten TEST nennen jetzt ihre neue REQ.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
