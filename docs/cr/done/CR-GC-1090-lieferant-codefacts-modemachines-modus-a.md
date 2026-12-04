# CR-GC-1090: Lieferant CodeFacts.modeMachines: Modus-Automaten aus dem Vertrag lesen (MA-01..MA-04 wirksam machen)

**Erstellt:** 2026-12-04
**Item:** bok/items/ITEM-2026-1885.json (Lane: code)

---

## Ziel

Die Regeln MA-01..MA-04 (@sigloch/contracts 12.21.0, Regeln 54.4.0) melden nur, wenn `CodeFacts.modeMachines` gefüllt ist. Heute füllt es niemand, die Regeln schweigen an jedem echten Repo.

## Umfang

- Ein Lieferant liest je SCHEMA mit `realRef {file, symbol, lang}` die Aufzählung der Modi und daneben im selben Vertrag eine `ModeTable` (Feld `mode` = Symbol der Aufzählung).
- Auswahl des Adapters nach `realRef.lang`. Erster Adapter: `ts` (Zod-Enum bzw. String-Union, `ModeTable` als Objektliteral, validiert mit `ModeTableSchema`).
- Ausgabe: `ModeMachineFact[]` in `CodeFacts.modeMachines`, Schema `ModeMachineFactSchema` aus contracts. Kein eigener Typ in graphcode.
- Fehlt die Tabelle zu einem Enum: kein Eintrag (Regeln schweigen). Steht eine Tabelle ohne passendes SCHEMA: Hinweis, kein Befund.
- Unbekannte `lang`: kein Eintrag, im Ergebnis als „nicht geprüft" sichtbar.

## Akzeptanz

- Unit-Test: Fixture-Repo mit Lampen-Automat (K0) → 0 Befunde MA-01..04; Zwilling mit fehlendem Paar → genau 1 × MA-01.
- Smoke: rules_get_violations am eigenen Host liefert MA-Befunde für ein Fixture-SCHEMA.
- Keine Kopie der Tabelle im Modell, keine Kante SCHEMA→SCHEMA (CR-GC-1076 E6).

## Herkunft

Spike CR-SM-482, Grammatik-Review CR-SM-483 (sigloch-modules).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Welcher Adapter liest einen Vertrag, wenn `realRef.lang` fehlt? | Die Dateiendung entscheidet (`.ts/.tsx/.mts/.cts` → `ts`). | Die Bindung nennt die Datei immer, `lang` ist optional; ohne Ableitung schwiege jeder Automat ohne `lang`. |
| Bekommt ein weiterer Code-Fakten-Lieferant eine eigene FUNC? | Nein, wenn die Konformanz-FUNC in Ketten steht: er gehört zu ihrer Realisierung (wie `call-edges.ts`). | Eine Kind-FUNC macht sie zum Block, ein Block darf kein Kettenglied sein (FC-03). |
| Wie wird sichtbar, was ein Lieferant nicht lesen konnte? | Als Reichweite neben `importCoverage`/`callCoverage` (`modeCoverage`), nie als Befund. | „0 Befunde" heißt nur mit `checked` etwas. |

---

## Umfang laut `graph_impact`

Wurzel: `FUNC-check-code-conformance` (`conformanceEvaluation`, `src/kernel/conformance.ts`). Gerechnet 2026-12-04 auf einem Wegwerf-Store aus `docs/graph/graphcode.graph.json` (Tiefe 1).

**Abhängige, die das Ergebnis sehen (keine Änderung nötig, nur mehr Befunde):**

- `FUNC-block-gate` über `FLOW-graph-state`; `FUNC-commit-check` über `FLOW-commit-check-request`; `FUNC-stand-verlauf` über `FLOW-verlauf-konformanz`.
- Ketten `FCHAIN-skill-help`, `FCHAIN-skill-report`, `FCHAIN-snapshot-freshness`.

**Dateien (Plan, ≤ 10):**

1. `src/kernel/mode-machines.ts` — neu: `extractModeMachines(graph, repoRoot)`, Adapter-Tabelle nach `realRef.lang`, erster Adapter `ts`. Eigene Datei, weil `conformance.ts` schon 508 Zeilen hat.
2. `src/kernel/conformance.ts` — `extractCodeFacts` ruft `extractModeMachines` und setzt `modeMachines`.
3. `tests/mode-machines.test.ts` — neu: Lampen-Automat K0 still, Zwilling mit fehlendem Paar genau 1 × MA-01, unbekannte `lang` ohne Eintrag, Tabelle ohne SCHEMA als Hinweis.
4. `tests/fixtures/mode-machine/` — Fixture-Vertrag (Enum + `ModeTable`) für Test und Smoke.
5. Modell: neue FUNC `FUNC-extract-mode-machines` mit `realRef` auf Datei 1, `compose` unter `FUNC-check-code-conformance`, TEST mit `testRefs` auf Datei 3 — durchs Gate, im selben CR.

**Testspur (`graph_tests` für die Wurzel):**

`vitest run tests/conformance.test.ts tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts tests/vertrag/SCHEMA-rule-violation.vertrag.test.ts` — plus die neue Datei 3.

**Voraussetzung erfüllt:** graphcode hängt an `@sigloch/contracts ^12.21.0`, installiert 12.21.0 mit `modeMachines` in `CodeFactsSchema`.

---

## Umsetzung (Abweichung vom Plan)

- **Keine neue FUNC.** Eine FUNC unter `FUNC-check-code-conformance` machte diese zum Block; ein Block darf kein Kettenglied sein (FC-03), sie steht aber in drei Ketten. Vorbild ist `call-edges.ts` (CR-GC-846): die neue Datei gehört zur Realisierung der bestehenden FUNC. Modell-Zug: `CR-GC-1090 -relation-> FUNC-check-code-conformance` und `tests/mode-machines.test.ts` als zweite Bindung an `TEST-code-conformance`.
- **Reichweite sichtbar:** `modeCoverage` (`checked`, `unreadable`, `withoutSchema`, `unknownLang`) reist neben `importCoverage`/`callCoverage` durch `evaluateAll`, `rules_get_violations({scope:"all"})` und `graph_readiness`; Hilfetexte in `tool-help.ts`.
- **Kein Fixture-Ordner:** der Test schreibt seine Verträge in ein Wegwerf-Repo (`mkdtemp`), wie `tests/conformance.test.ts`.
- **Dateigröße:** `conformance.ts` stand schon bei 508 Zeilen, jetzt 520. Der Lieferant liegt deshalb in eigener Datei; das Zerlegen von `conformance.ts` ist nicht Teil dieses CR.
- `lang` fehlt in der Bindung → die Dateiendung entscheidet (`.ts/.tsx/.mts/.cts` → `ts`).

Dateien: `src/kernel/mode-machines.ts` (neu), `src/kernel/conformance.ts`, `src/kernel/evaluation.ts`, `src/projections/report.ts`, `src/projections/tool-help.ts`, `tests/mode-machines.test.ts` (neu), Graph-Export (2), dieser CR — 9.

Rot zuerst: ohne `modeMachines` in `extractCodeFacts` fallen genau die zwei Fälle, die einen Befund erwarten (Zwilling, Dateiendung); mit ihr 11 von 11 grün.
