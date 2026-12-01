# CR-GC-1046: verify:full nimmt mehrere CR-IDs: ein Suite-Lauf, eine Messzeile je CR

**Erstellt:** 2026-12-01
**Item:** bok/items/ITEM-2026-1792.json (Lane: code)

---

## Root Cause, Solution, Impact

- **Root cause:** `scripts/verify-full.mjs` nimmt genau eine CR-ID. Wer drei CRs auf demselben Commit schließt, fährt die Suite dreimal. Die drei Läufe liefern dieselbe Menge roter Tests; nur die Auswahl je CR unterscheidet sich, und der Vergleich kostet rund 20 ms.
- **Solution:** `npm run verify:full <CR-ID> [<CR-ID> …]`. Ein Suite-Lauf; danach je CR eine Messzeile in `docs/messung/testauswahl.jsonl`, berechnet aus Änderung und Auswahl dieses CR. Die Rückmeldung an `graph_test_ingest` geht einmal mit der Vereinigung der Änderungen.
- **Impact:** Drei CRs auf einem Commit kosten einen Volllauf (rund 18 min) statt drei (rund 55 min). Die Messzeile je CR bleibt gleich aufgebaut; die Zählung der Folge ohne Schlupf ändert sich nicht.

## Akzeptanz

- [x] Mehrere IDs ergeben eine Zeile je CR, ein Suite-Lauf (Schleife über `jeCr` in `scripts/verify-full.mjs`; Beleg im ersten Einsatz).
- [x] Eine ungültige ID bricht vor dem Lauf ab (Exit 2), `tests/test-schlupf.test.ts`, rot gesehen.
- [x] Erster Einsatz 01.12.: ein Lauf für CR-GC-1043 bis -1046, vier Messzeilen, 355 Dateien grün. Folge-Entscheidung: CR-GC-1047 streicht den Volllauf je CR wieder; dieser Modus gilt bis dahin.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Braucht jeder CR einen eigenen Volllauf? | Nein; ein Lauf deckt alle CRs auf demselben Commit, je CR eine Messzeile | Autor 01.12.2026; gleicher Code, gleiche rote Menge |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
