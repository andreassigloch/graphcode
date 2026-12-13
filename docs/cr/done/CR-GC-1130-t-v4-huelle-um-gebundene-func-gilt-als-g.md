# CR-GC-1130: T-V4: Huelle um gebundene FUNC gilt als gedeckt

**Erstellt:** 2026-12-13

---

Entscheidung des Auftraggebers am 2026-12-13: Eine Registrierfunktion oder Klasse, die eine Modulgrenze kreuzt, gilt in der Grenzmenge als gedeckt, wenn ein Werkzeug oder eine Methode in ihr schon als FUNC gebunden ist.

---

## Befund

`scripts/grenzmenge.mjs` zählt am 2026-12-13 (graphVersion 1945) 54 fehlende FUNC. Neun davon sind Hüllen um schon modellierte Implementierungen:

| Symbol | Was im Modell dahinter steht |
|---|---|
| `src/projections/export.ts#bindExportTools` | `FUNC-graph-export-snapshot` an `graph_export` |
| `src/projections/report.ts#bindReportTools` | `FUNC-deduce-tests`, `FUNC-graph-readiness`, `FUNC-rules-tool` |
| `src/loop/suggest.ts#bindSuggestTools` | `FUNC-graph-generate-tool`, `FUNC-graph-suggest` |
| `src/projections/metrics.ts#bindMetricsTools` | `FUNC-graph-metrics` |
| `src/projections/testreport.ts#bindTestReportTools` | `FUNC-test-ingest` |
| `src/kernel/harness.ts#GraphCodeHarness` | `FUNC-graph-impact`, `FUNC-graph-expand`, `FUNC-reseed`, `FUNC-resolve-tests-from-code` an Methoden |
| `src/kernel/hooks.ts#HookSystem` | keine FUNC, nur ein FLOW mit `realRef` |
| `src/kernel/config.ts#ConfigError` | keine |
| `src/kernel/store-lock.ts#StoreOwnershipError` | keine |

Die FAQ `zwei-func-ein-symbol` verbietet einen zweiten FUNC-Knoten für eine Implementierung, die schon hinter einer FUNC steht. Die Messung verlangt ihn heute.

## Auftrag

1. **Gedeckte Hülle.** Eine Funktion oder Klasse der Pflichtmenge FUNC gilt als gedeckt, wenn mindestens eine FUNC des Modells mit `realRef` auf dieselbe Datei an ein Symbol gebunden ist, das innerhalb des Rumpfs dieser Funktion oder Klasse als Methode oder als Schlüssel eines Objekts deklariert ist. Ein Symbol, das die Datei auf oberster Ebene deklariert, deckt keine andere Deklaration.
2. **Ausgabe.** Der Bericht nennt die gedeckten Hüllen in einer eigenen Liste mit den deckenden FUNC, wie heute die gedeckten Sichten. Das Ergebnis von `messeGrenzmenge` trägt sie als eigenes Feld.
3. **Kein FLOW deckt.** Nur ein Knoten vom Typ FUNC deckt. `HookSystem` bleibt fehlend.
4. **Doku.** `docs/messung/kennzahlen.md`, Größe 8, nennt die Regel in einem Satz.

## Erwartung

Gedeckt werden die fünf Registrierfunktionen und `GraphCodeHarness`. Es fehlen danach 48 FUNC statt 54. `HookSystem`, `ConfigError` und `StoreOwnershipError` bleiben fehlend. Die Zahlen prüft der Bau am Lauf nach.

## Akzeptanz

1. `tests/grenzmenge.test.ts` trägt je einen Fall, der vor der Änderung rot war: Registrierfunktion mit gebundenem Werkzeug ist gedeckt; Klasse mit gebundener Methode ist gedeckt; Klasse ohne gebundene Methode fehlt; ein Symbol der obersten Ebene deckt keine Nachbarfunktion; ein FLOW mit `realRef` deckt nicht.
2. `node scripts/grenzmenge.mjs` nennt die gedeckten Hüllen mit den deckenden FUNC.
3. Die Zeile T-V4 aus `npm run messung` rechnet mit derselben Funktion; der Wert nach dem Lauf steht im CR.

## Abgrenzung

- Dieser CR modelliert kein fehlendes Symbol.
- Die Pflichtmenge SCHEMA ändert sich nicht.
- Eine Regel am Gate entsteht nicht; die Grenzmenge bleibt Messung.

## Dateien

`scripts/grenzmenge.mjs`, `scripts/grenzmenge-deklaration.mjs`, `tests/grenzmenge.test.ts`, `docs/messung/kennzahlen.md`, `scripts/model-test-set.json` (durch `npm run verify:model:messen`).

---

## Ergebnis (2026-12-13, graphVersion 1949)

- FUNC: 24 von 72 im Modell, 48 fehlen (vorher 18 von 72, 54 fehlen).
- Gedeckt sind sechs Hüllen: `GraphCodeHarness` und die fünf Registrierfunktionen. `HookSystem`, `ConfigError` und `StoreOwnershipError` fehlen weiter.
- Die fünf Testfälle waren vor dem Bau rot; danach 17 von 17 grün. Die sechs Tests, die das Messskript laden, sind grün.
- Akzeptanz 3: Die Zeile T-V4 schreibt der nächste Lauf von `npm run messung`.

## Im Bau entschieden

- Ein Name im Rumpf zählt, wenn er dort als Methode oder als Schlüssel eines Objekts steht, auf jeder Tiefe. Ein nur aufgerufener Name zählt nicht.
- Die Erkennung des Rumpfs ist Textanalyse; Kommentare und Inhalte von Zeichenketten sind vorher entfernt.

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Zählt eine Registrierfunktion oder Klasse als fehlend, wenn ein Werkzeug oder eine Methode in ihr schon FUNC ist? | Nein, sie gilt als gedeckt. Nur ein Knoten vom Typ FUNC deckt; ein Symbol der obersten Ebene deckt nichts. | Die FAQ `zwei-func-ein-symbol` verbietet einen zweiten Knoten für dieselbe Implementierung. Entscheidung des Auftraggebers am 2026-12-13. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
