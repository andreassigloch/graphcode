# CR-GC-1054: Antworten von graph_suggest, graph_help, graph_get_node ohne Fluss und ohne Zod-Vertrag

**Erstellt:** 2026-12-02
**Item:** bok/items/ITEM-2026-982.json (Lane: code)

---

## Root Cause

Zwei Lese-Werkzeuge antworten ohne Vertrag (Rest aus ITEM-2026-982; graph_suggest ist mit CR-GC-1020 erledigt):

1. **graph_help:** Die Antwort `HelpEntry` ist nur ein TypeScript-Interface (`src/projections/help.ts:35`).
   `FLOW-help-answer` hängt per relation an `SCHEMA-skill-text`, also am falschen Schema.
2. **graph_get_node:** Im Modell gibt es nur den Aufruf (`FLOW-get-node-call` mit `SCHEMA-get-node-input`), keinen
   Antwort-Fluss und kein Antwort-Schema.

## Solution

Nach dem Muster von CR-GC-1020 und CR-GC-973:
1. `HelpEntry` wird ein Zod-Schema `GraphHelpAnswerSchema` in `help.ts`; der Typ ist `z.infer`. Die Antwort wird an der
   Grenze geparst.
2. Die Antwort von graph_get_node bekommt `GraphGetNodeAnswerSchema` am Ort ihres Handlers (`src/surface/read.ts`).
3. Modellzug (Koordinator, `skill: "se-bau"`): `SCHEMA-help-answer` und `SCHEMA-get-node-answer` mit `realRef` auf die
   Zod-Symbole; `FLOW-help-answer` zeigt auf `SCHEMA-help-answer` statt `SCHEMA-skill-text`; neuer
   `FLOW-get-node-answer` (`FUNC-read-tools -io-> FLOW -io-> FUNC-agent-loop`).
4. Je SCHEMA der erzeugte Vertragstest: `npx graphcode vertragstest <uid>`, TEST mit verify und testRefs.

## Impact

`src/projections/help.ts`, `src/surface/read.ts`, zwei Vertragstests, Modell. Der Modellzug braucht eine laufende
graphcode-Sitzung (der pre-commit-Hook blockt Code ohne Modell, RC-01/RC-12).

## Akzeptanz

1. Beide Antworten parsen gegen ihr Schema; ein Test mit einer kaputten Antwort ist rot.
2. Die zwei Vertragstests sind erzeugt, gebunden und grün.
3. RC-04, RC-08 und R-26 melden an beiden Flüssen nichts Neues.

## Entscheidungen

keine

## Ergebnis und Abweichungen

- Code: Commits e5f27327 und a048f294 (Lane ITEM-2026-982). `GraphHelpAnswerSchema` in `src/projections/help.ts`,
  `GraphGetNodeAnswerSchema` in `src/surface/read.ts`; beide Handler parsen die Antwort.
- Modell (v1721 bis v1724): `SCHEMA-help-answer`, `SCHEMA-get-node-answer`, `FLOW-get-node-answer`;
  `FLOW-help-answer` zeigt auf `SCHEMA-help-answer`.
- Vertragstests erzeugt und grün: 85 Fälle für `SCHEMA-help-answer`, 32 für `SCHEMA-get-node-answer`.
- Abweichung 1: Die erste Integration war rot. Die neue Testdatei war nicht gemessen
  (`scripts/model-test-set.json`); `npm run verify:model:messen` in der Lane hat das behoben.
- Abweichung 2: Ein dritter TEST-Knoten `TEST-antwort-help-get-node-am-handler` bindet
  `tests/answer-contracts-help-get-node.test.ts` (Akzeptanz 1, Antwort der echten Handler).
- Abweichung 3: `beispiele`, `gegenbeispiel` und `quelle` stehen im Schema ausgeschrieben. contracts führt
  `ElementDefinition` nur als Interface, nicht als Zod-Schema.
- Offen bleibt RC-04 an `SCHEMA-skill-text`; die Beschreibung des Knotens begründet ihn (CR-GC-1017).

---

## Umfang laut `graph_impact`

Wurzeln: FLOW-help-answer, FLOW-get-node-call, FUNC-graph-help, FUNC-read-tools.
