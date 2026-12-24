# CR-GC-1186: Vitest-JSON hat zwei Leser: projections/verification-report.ts:244 und test-schlupf.ts:90/184/208 mit eigenen Schemas (CR-GC-1173)

**Erstellt:** 2026-12-24
**Item:** bok/items/ITEM-2026-2081.json

---

## Befund
Der Vitest-JSON-Bericht hat zwei Leser mit eigenen Schemas: `src/projections/verification-report.ts:244` und `src/test-schlupf.ts:90`, `:184`,
`:208` (dort nur `status === 'failed'`). Gefunden in CR-GC-1173; die Engstelle „Vitest-Bericht" in `tests/engpass-ein-leser.test.ts` erlaubt den
zweiten Leser, damit die Ratsche grün startet.

## Ziel
Ein Leser des Vitest-Berichts mit einem Zod-Schema; der zweite Weg fällt (FAQ zweiter-weg-verboten), die Erlaubt-Liste der Engstelle schrumpft auf einen Eintrag.

## Abnahme
1. `tests/engpass-ein-leser.test.ts` führt für „Vitest-Bericht" nur noch einen erlaubten Aufrufer und ist grün.
2. Was test-schlupf heute aus dem Bericht liest, liest es danach auch (FAQ nicht-lockern), je geänderter Testdatei rot gesehen.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
