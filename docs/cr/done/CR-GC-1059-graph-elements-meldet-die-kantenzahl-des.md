# CR-GC-1059: graph_elements meldet die Kantenzahl des Modells

**Erstellt:** 2026-12-03
**Item:** bok/items/ITEM-2026-1827.json (Lane: graph)

---

## Root Cause

`graph_elements` meldet die Zahl der Knoten (`total`), aber keine Zahl der Kanten (`src/surface/read.ts:403-427`).
Kein Lese-Werkzeug nennt die Kantenzahl des Modells, ohne die Kanten selbst zu liefern: `graph_get_edges` hat kein
`limit` und gibt ungefiltert jede Kante zurück.

Gemessen am 03.12. bei graphVersion 1732: Die Frage „wie viele Elemente und Kanten hat das Modell" kostete einen Aufruf
für die Knoten (1890) und einen Lesezugriff auf `docs/graph/graphcode.graph.json` für die Kanten (4664). Der Snapshot
ist nur dann die Antwort, wenn er dieselbe graphVersion trägt wie der Store.

## Solution

1. Die Antwort von `graph_elements` trägt in beiden Formaten (`json`, `formatE`) ein Feld `edgeTotal`.
2. `edgeTotal` zählt die Kanten, deren Quelle und Ziel beide unter den Treffern liegen. Gezählt wird wie bei `total`
   über alle Treffer, vor dem Schnitt durch `limit`.
3. Ohne `type` und `search` sind alle Knoten Treffer. `edgeTotal` ist dann die Kantenzahl des Modells.
4. Der Handler zählt über `harness.getGraph().edges`, die er für `formatE` schon liest. `listElements` im Kern
   (`src/kernel/element-slice.ts`) bleibt unverändert.
5. Die Werkzeugbeschreibung nennt das Feld in einem Halbsatz. Der Platz in `tools/list` ist knapp (CR-GC-995).

Modellzug im selben CR: eine REQ für die Kantenzahl mit ihrem TEST (`se:author-req`), `FUNC-read-tools` erfüllt sie.

## Impact

Die Antwort wächst um ein Zahlenfeld, kein Feld entfällt. Aufrufer, die `total` lesen, bleiben unberührt. Der Schnitt
unten nennt vier Dateien, weil er von beiden Wurzeln ausgeht; geändert wird davon nur `src/surface/read.ts`, dazu
kommt eine Testdatei. `graph_get_edges` bleibt unverändert.

## Akzeptanz

1. `graph_elements({limit: 1})` nennt `edgeTotal` gleich der Zahl der `traces` im Snapshot derselben graphVersion.
2. `graph_elements({type: "MOD"})` nennt `edgeTotal` gleich der Zahl der Kanten zwischen zwei MOD-Knoten.
3. `edgeTotal` ändert sich nicht mit `limit` und nicht mit `format`.
4. Ein Test prüft 1 bis 3 gegen einen Store auf der Platte und ist an der neuen REQ gebunden (`testRefs`).
5. `npm run verify:code` ist grün.

## Verworfen (2026-12-03)

Nicht gebaut. Die Kantenzahl wird zu selten gefragt, um ein Antwortfeld zu tragen; der Snapshot `docs/graph/graphcode.graph.json` beantwortet die Frage. Entschieden vom Autor am Tag des Schnitts.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 1736, Tiefe 1, Wurzeln: `FUNC-read-tools`, `FUNC-list-elements`._

Reichweite: 16 Elemente (FLOW 13, FUNC 3); Blackbox-Rand 6, nicht geoeffnet.

Dateien (realRef, 4):
- src/kernel/element-slice.ts
- src/kernel/harness.ts
- src/surface/create-harness.ts
- src/surface/read.ts

Tests (`graph_tests`, 19):
- tests/answer-contracts-help-get-node.test.ts
- tests/harness-handle.test.ts
- tests/list-elements.search.test.ts
- tests/mcp.impact.test.ts
- tests/mcp.mutate-input.test.ts
- tests/tool-context.test.ts
- tests/tool-contract.test.ts
- tests/vertrag/SCHEMA-context-input.vertrag.test.ts
- tests/vertrag/SCHEMA-elements-input.vertrag.test.ts
- tests/vertrag/SCHEMA-expand-input.vertrag.test.ts
- tests/vertrag/SCHEMA-format-e.vertrag.test.ts
- tests/vertrag/SCHEMA-get-edges-input.vertrag.test.ts
- tests/vertrag/SCHEMA-get-node-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-get-node-input.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-impact-input.vertrag.test.ts
- tests/vertrag/SCHEMA-impact-slice.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-tool-context.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
