# CR-GC-1223: Bau: Vertragstest-Verb wählt bei demselben Symbol in mehreren Exports einen

**Erstellt:** 2026-12-30

---

## Befund

`npx graphcode vertragstest SCHEMA-graph-delta` bricht mit „Symbol GraphDeltaSchema steht in mehreren Exports von @sigloch/graph-api-core: @sigloch/graph-api-core, @sigloch/graph-api-core/browser“ ab. `loeseAuf` in `src/projections/vertragstest.ts` wirft, sobald mehr als ein Kandidaten-Export das Symbol trägt; das Paket exportiert dasselbe Schema im Haupt- und im Browser-Export. Anlass: CR-GC-1208 (Sicht-Verträge `SichtAnfrageSchema` u. a.) kann seine Vertragstests nicht erzeugen.

## Ziel

- Trägt mehr als ein Kandidaten-Export das Symbol und ist es in allen dasselbe Objekt (`===` der geladenen Werte), wählt das Verb den Export mit dem kürzesten Spezifikator, bei gleicher Länge den nach Codepoint ersten. Der Paket-Hauptexport gewinnt vor `/browser`; die erzeugte Datei bleibt bei unverändertem Paket bytegleich.
- Tragen mehrere Kandidaten das Symbol als verschiedene Objekte, bleibt der Fehler mit der Liste der Exports. Kein weiterer Fallback; „kein Export deckt ab“ und „Symbol in keinem Export“ bleiben unverändert.

## Umfang

`loeseAuf` in `src/projections/vertragstest.ts`; Testfälle in neuer Datei `tests/vertragstest-paket-export.test.ts` (der Fall „Symbol in zwei Exports“ zieht aus `tests/vertragstest.test.ts` dorthin); neue REQ zur Paket-Auflösung mit TEST am FUNC `FUNC-erzeuge-vertragstests`.

## Abnahme

- Dasselbe Objekt in zwei Exports: der Hauptexport wird gewählt (Test mit injiziertem Lader).
- Verschiedene Objekte: Fehler mit Liste der Exports (Test mit injiziertem Lader).
- Gegenprobe: `npx graphcode vertragstest SCHEMA-graph-delta` läuft durch, `tests/vertrag/SCHEMA-graph-delta.vertrag.test.ts` bleibt unverändert.

## Nicht in diesem CR

Die Vertragstests der drei Sicht-Verträge: gehören CR-GC-1208.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Ein Vertrag steht in mehreren Exports eines Pakets: Welchen nimmt der Vertragstest? | Ist es in allen dasselbe Objekt, gilt der Export mit dem kürzesten Spezifikator, bei gleicher Länge der nach Codepoint erste; sind es verschiedene Objekte, bricht das Verb mit der Liste ab. | Ein Paket darf denselben Vertrag über einen Browser-Zugang erneut ausgeben; das ist keine zweite Quelle. Die feste Wahl hält die erzeugte Datei bytegleich. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Der Fall „Symbol in zwei Exports“ zog aus `tests/vertragstest.test.ts` in die neue Datei `tests/vertragstest-paket-export.test.ts` (R-29: eine Datei, ein TEST); das Testpaket `SCHEMA-gemeinsam` dort entfiel.
- Bei verschiedenen Objekten bleibt die Fehlerliste in der Reihenfolge der `exports` im Paket (wie bisher), nicht sortiert.
- Neue REQ `REQ-contract-test-paket-export` unter `REQ-interface-schema` (compose), damit RD-08 keinen Befund meldet; `FUNC-erzeuge-vertragstests` im Text um die Regel ergänzt.
- Gegenprobe am echten Paket: `SCHEMA-graph-delta` läuft durch; die Datei unterscheidet sich vom Stand in HEAD nur in der Kopfzeile (Pfad des realRef: `packages/graph-api-core/src/graph-delta.ts` statt `src/kernel/graph-store.ts`, Folge des geänderten Modells, nicht dieses CR). Der Import ist unverändert; die Datei blieb unverändert (zurückgesetzt).

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/strang/sicht/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
