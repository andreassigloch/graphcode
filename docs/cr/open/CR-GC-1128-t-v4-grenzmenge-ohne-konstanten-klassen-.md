# CR-GC-1128: T-V4: Grenzmenge ohne Konstanten, Klassen als FUNC, Sichten gedeckt

**Erstellt:** 2026-12-12

---

Entscheidung des Auftraggebers am 2026-12-12: In der Grenzmenge zählen Konstanten nicht, Klassen zählen als FUNC, Typen zählen weiter, und eine Sicht auf einen gebundenen Vertrag gilt als gedeckt.

---

## Befund

`scripts/grenzmenge.mjs` (CR-GC-545) zählt jedes Symbol, das eine Modulgrenze kreuzt. Ein Symbol gilt als SCHEMA, wenn es als Typ importiert wird oder mit einem Großbuchstaben beginnt. CR-GC-545 nannte die Frage, ob diese Pflichtmenge der richtige Nenner ist, „die nächste Entscheidung". Sie wurde nicht getroffen; das Kriterium 100 % steht seit 2026-09-26 in der Leitlinie (T-V4).

Stand am 2026-12-12 (graphVersion 1925): SCHEMA 18 von 63, FUNC 18 von 70. Die 45 fehlenden SCHEMA nach Art:

| Art | Zahl | Beispiel | Folge, wenn sie zählt |
|---|---|---|---|
| reiner TS-Typ | 19 | `GateOutcome`, `Finding` | Zod-Schema, Vertragstest, Parse-Stelle, FLOW, Knoten (CR-GC-547) |
| Typ mit Zod-Schema in derselben Datei | 4 | `GraphcodeConfig` | Knoten und FLOW |
| Typ per `z.infer` aus einem Zod-Schema anderen Namens | 4 | `GraphSuggestResult` aus `GraphSuggestAnswerSchema` | zählt heute doppelt neben seinem Schema |
| Konstante | 13 | `GRAPHCODE_DIR`, `CONFIG_FILENAME` | ein SCHEMA darf nur an ein Zod-Schema binden (RC-08); für einen festen Wert gibt es zur Laufzeit nichts zu prüfen |
| Klasse | 4 | `GraphCodeHarness`, `ConfigError` | laut FAQ `was-ins-modell-code` ist eine Klasse eine FUNC |
| nicht zugeordnet | 1 | `ReadinessReport` | im Bau klären |

Zwei Widersprüche zu entschiedenen Fragen:

- Die FAQ `konstante-einmal` verlangt einen Besitzer je Konstante; jede andere Stelle importiert sie. Wer sie befolgt, erzeugt ein Grenzsymbol.
- CR-GC-547 hat `ToolPort` begründet nicht als eigenen Vertrag modelliert: `ToolContext extends ToolPort`, der Vertrag ist `SCHEMA-tool-context`. Die Messung zählt `ToolPort` als fehlend.

## Auftrag

1. **Konstanten.** Ein exportierter fester Wert (kein Zod-Schema, kein Typ, keine Funktion, keine Klasse) gehört nicht zur Pflichtmenge. Die Messung nennt ihre Zahl getrennt.
2. **Klassen.** Eine exportierte Klasse zählt zur Pflichtmenge FUNC.
3. **Abgeleitete Typen.** Ein Typ, der per `z.infer`, `z.input` oder `z.output` aus einem Zod-Schema derselben Datei entsteht, ist dasselbe Grenzsymbol wie dieses Schema, auch wenn die Namen sich unterscheiden. Die Faltung `X` und `XSchema` aus CR-GC-547 bleibt.
4. **Sichten.** Ein Interface, das ein gebundener Vertrag per `extends` erweitert, gilt als gedeckt. Die Messung nennt den deckenden Vertrag.
5. **Art je Symbol.** Die Messung bestimmt die Art aus der Deklaration in der Quelldatei, nicht aus dem ersten Buchstaben des Namens.
6. **Doku.** `docs/messung/kennzahlen.md`, Größe 8, und die Leitlinie §9.4, Zeile T-V4, nennen die neue Definition. Die FAQ `was-ins-modell-code` bekommt die Festlegung über den Abschnitt „Entscheidungen" dieses CR.

## Erwartung

Mit der neuen Zählung fehlen nach heutigem Stand 28 SCHEMA statt 45 und 56 FUNC statt 52. Die Zahlen prüft der Bau am Lauf nach.

## Akzeptanz

1. Je Punkt 1 bis 5 steht ein Testfall, der vor der Änderung rot war.
2. `node scripts/grenzmenge.mjs` nennt Pflichtmenge, Deckung, die Zahl der nicht gezählten Konstanten und je Sicht den deckenden Vertrag.
3. `npm run messung` schreibt die Zeile T-V4 mit den neuen Zahlen; der Wert nach dem Lauf steht im CR.
4. Die Zeile je CR (`grenzmenge` in `testauswahl.jsonl`) rechnet mit derselben Funktion `messeGrenzmenge`.

## Abgrenzung

- Dieser CR modelliert kein fehlendes Symbol. Die 28 SCHEMA und 56 FUNC sind Arbeit eigener CRs.
- Die drei anderen Teile von T-V4 (11 RC-Befunde, eine FUNC ohne `realRef`) sind nicht Teil dieses CR.
- Eine Regel am Gate entsteht nicht; die Grenzmenge bleibt Messung.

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
