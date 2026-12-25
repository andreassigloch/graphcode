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
| Wer liest den vitest-JSON-Bericht? | Nur `leseVitestBericht` (verification-report.ts); jeder weitere Verbraucher liest darüber. Die Engstelle „Vitest-Bericht lesen" in engpass-ein-leser.test.ts hat genau diesen Eintrag. | Ein Leser legt `todo`/`skipped` einmal aus (testergebnis-nur-aus-lauf, eine-quelle-je-information). |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Der eine Leser ist `leseVitestBericht` in `verification-report.ts` mit dem Zod-Schema `VitestBerichtSchema` (`name`, `status` je Datei Pflicht; Zeiten und Faelle optional). Er liefert Datei-Status und Fall-Status unveraendert; die Abbildung nach `passed/failed/skipped/pending` bleibt in `parseVitestJson`, das Urteil `failed` in `laufUrteil`. Grund: `todo`/`skipped` werden nie im Leser zu gruen gerundet.
- `parseVitestJson` verlangt jetzt `name` und `status` je Datei und scheitert laut; vorher ueberging es eine Datei ohne `name` still. Das ist strenger, nicht lockerer (ein echter vitest-Bericht traegt beide immer).
- `dauerVon` bricht weiter laut ab, wenn Start oder Ende einer Datei fehlen (vorher Zod-Fehler, jetzt `Error` mit Dateiname).
- Jeder FLOW des Lesers hat sein eigenes Zod-Schema (`VitestBerichtTextSchema` Eingang, `VitestDateienSchema` Ausgang) statt beide an `VitestBerichtSchema` zu hängen. Grund: sonst neuer Eintrag in tests/typbindung/altlast.json (Zuwachs, Entscheidung des Autors 25.12.).
- `graph_test_ingest` (FUNC-test-ingest) ruft den Leser über `parseVitestJson` ebenfalls: eigene FLOW-ingest-vitest-bericht/-dateien auf dieselben SCHEMA (IO-02: ein Erzeuger je FLOW; gemeldet vom Commit-Hook RC-13).
- `dauerVon` (test-schlupf.ts:93) bleibt ohne eigene FUNC (Altbestand).
- Der Schluessel `testResults` steht nur noch in `verification-report.ts`; die Engstelle hat einen Eintrag.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
