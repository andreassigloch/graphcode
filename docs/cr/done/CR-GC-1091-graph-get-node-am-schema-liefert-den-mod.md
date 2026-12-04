# CR-GC-1091: graph_get_node am SCHEMA liefert den Modus-Automaten (Modi, Tabelle, MA-Befunde); modeCoverage nennt die gepruefte SCHEMA-Menge

**Erstellt:** 2026-12-04
**Item:** bok/items/ITEM-2026-1897.json (Lane: code)

---

## Ziel

Ein Viewer und ein Agent sehen denselben Modus-Automaten, ohne Code zu lesen. Der Lieferant aus CR-GC-1090 liest die Automaten schon; nach aussen gibt er nur die Zaehlung modeCoverage.

## Umfang

- `graph_get_node` an einem SCHEMA, dessen realRef auf eine Modus-Aufzaehlung mit ModeTable zeigt, liefert zusaetzlich `modeMachine`: Modi, Tabelle und die MA-Befunde an diesem SCHEMA.
- `modeCoverage` nennt statt der Zahl `checked` die gepruefte SCHEMA-Menge (uids), damit ein Leser weiss, wo er nachfragen kann.
- Unlesbares bleibt Abdeckung, nie Befund (wie CR-GC-1090).

## Akzeptanz

- Test: SCHEMA mit ModeTable -> `modeMachine` mit Modi, Tabelle und genau den MA-Befunden dieses SCHEMA; SCHEMA ohne Automat -> kein Feld.
- Vertragstest der Antwort von graph_get_node deckt das neue Feld.
- Smoke an einem echten Host.

## Herkunft

Folge von ITEM-2026-1878 (Modus-Ebene der Zustands-View in graph-view-edit). Entscheidung des Autors 2026-12-04: Auslieferung ueber graph_get_node am SCHEMA, kein neues Tool.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wie heißt die Liste der geprüften SCHEMA in `modeCoverage`? | `schemas: string[]` ersetzt `checked: number`; die Zahl ist ihre Länge | In `callCoverage` ist `checked` eine Zahl. Ein Wort trägt eine Bedeutung |
| Woher kommen die MA-Befunde an `graph_get_node`? | Derselbe Lieferant und dieselben Katalogregeln (`CODE_CONFORMANCE_RULES`, mit `whenDue`) über genau dieses SCHEMA, beim Aufruf aus dem Code gelesen | Keine zweite Rechnung; ein Test vergleicht die Befunde mit der vollen Konformanz-Auswertung |

---

## Umsetzung

- `src/kernel/mode-machines.ts`: `modeMachineOf(graph, onto, repoRoot, uid)` liest nur die Datei des einen SCHEMA. `onto` ist derselbe Graph in Regelform, an ihm entscheidet `whenDue`, ob die Regeln fällig sind.
- `src/surface/read.ts`: `GraphGetNodeAnswerSchema.modeMachine` (optional: `modes`, `table` als `ModeTableSchema`, `findings`). Der Handler setzt es nur an einem SCHEMA mit lesbarem Automaten.
- Tests: `tests/mode-machines.test.ts` (4 neue Fälle, Gleichheit mit der vollen Auswertung), `tests/answer-contracts-help-get-node.test.ts` (Handler am echten Store), Vertragstest neu erzeugt.
- Modell: `relation` vom CR auf die drei Wurzeln, Testergebnisse aus dem Lauf 2026-12-04T17:55:45Z.

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 1824, Tiefe 1, Wurzeln: `FUNC-read-tools`, `SCHEMA-get-node-answer`, `FUNC-check-code-conformance`._

Reichweite: 19 Elemente (FLOW 15, FUNC 4); Blackbox-Rand 10, nicht geoeffnet.

Dateien (realRef, 3):
- src/kernel/conformance.ts
- src/kernel/harness.ts
- src/surface/read.ts

Tests (`graph_tests`, 21):
- tests/answer-contracts-help-get-node.test.ts
- tests/conformance.test.ts
- tests/harness-handle.test.ts
- tests/mcp.impact.test.ts
- tests/mcp.mutate-input.test.ts
- tests/mode-machines.test.ts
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
- tests/vertrag/SCHEMA-rule-violation.vertrag.test.ts
- tests/vertrag/SCHEMA-tool-context.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
