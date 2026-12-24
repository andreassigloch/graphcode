# CR-GC-1179: Modellpflicht Teil A: build-stamp, call-edges, config, conformance, evaluation

**Erstellt:** 2026-12-24
CR-GC-1175 (Folge-CR, Entscheidung des Autors 24.12.2026)

---

## Befund

T-V4 (`node scripts/grenzmenge.mjs`, Stand 23.12.2026) nennt diese 8 Grenzsymbole in 5 Dateien ohne FUNC. Sie standen als Abfrage,
Teil oder Fehlerklasse in `scripts/grenzmenge-nicht-pflichtig.json` (CR-GC-1137) oder fehlten (Einordnung in CR-GC-1175). Seit der
Entscheidung des Autors vom 24.12.2026 (CR-GC-1175) gelten diese Klassen nicht mehr als Ausnahme.

- `src/kernel/build-stamp.ts`: installierteContracts (abfrage); neuesteAenderung (abfrage)
- `src/kernel/call-edges.ts`: readCallScope (abfrage)
- `src/kernel/config.ts`: stripJsonComments (teil FUNC-load-config); ConfigError (fehlerklasse)
- `src/kernel/conformance.ts`: extractCodeFacts (teil FUNC-check-code-conformance)
- `src/kernel/evaluation.ts`: ruleCatalogs (abfrage); stripViolationContext (fehlt, Teil von FUNC-group-violations)

## Ziel

Jedes genannte Symbol hat eine FUNC mit realRef, eigener REQ, verifizierendem TEST und gebundenem SCHEMA für Ein- und Ausgang
(FUNC mit SCHEMA, Entscheidung des Autors 24.12.2026 in CR-GC-1175). Ein Symbol, das eine Fehlerklasse ist, bekommt eine FUNC wie eine Klasse
(FAQ was-ins-modell-code Punkt 3) und ein SCHEMA für das, was sie trägt. Die Einträge der genannten Symbole verlassen
`scripts/grenzmenge-nicht-pflichtig.json`.

## Umfang

Die 5 Quelldateien oben (nur wo ein Zod-Schema für Ein- oder Ausgang fehlt), je TEST eine Testdatei, Modell (FUNC, REQ, TEST, SCHEMA,
FLOW wo ein Fluss besteht), `scripts/grenzmenge-nicht-pflichtig.json` (Einträge entfernen), erzeugte Vertragstests. Höchstens 10 Dateien
ohne erzeugte Vertragstests und Snapshot; sonst teilen.

## Abnahme

1. `node scripts/grenzmenge.mjs` nennt keins der Symbole oben als fehlend; die Liste trägt sie nicht mehr (`tests/grenzmenge.test.ts` grün).
2. `rules_get_violations`: kein neuer Fehler, keine neue Warnung R-02, R-21, R-30, R-31, RD-06 an den neuen Knoten.
3. Je neuer TEST: rot gesehen (se-test), Testspur `verify:code` grün.

## Nicht in diesem CR

- Symbole anderer Dateien (Geschwister-CRs aus CR-GC-1175).
- Abbau der Liste selbst und Änderung an `scripts/grenzmenge.mjs` (eigener Folge-CR).
- BW-02, R-04, Schwellen (T-V2 ist Messung ohne Ziel, CR-GC-1175).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2136, Tiefe 1, Wurzeln: `FUNC-load-config`, `FUNC-check-code-conformance`, `FUNC-group-violations`._

Reichweite: 14 Elemente (FLOW 9, FUNC 5); Blackbox-Rand 11, nicht geoeffnet.

Dateien (realRef, 4):
- src/kernel/config.ts
- src/kernel/conformance.ts
- src/kernel/evaluation.ts
- src/kernel/harness.ts

Tests (`graph_tests`, 22):
- tests/call-edges.test.ts
- tests/config.test.ts
- tests/conformance.test.ts
- tests/conformance.wrapped-symbols.test.ts
- tests/mcp.mutate-violation-grouping.test.ts
- tests/mcp.mutate-violations.test.ts
- tests/mcp.silent-advisories.test.ts
- tests/mode-machines.test.ts
- tests/no-default-policy-when-judging.test.ts
- tests/policy-herkunft.test.ts
- tests/rig-measured.test.ts
- tests/target-profile.test.ts
- tests/vertrag/SCHEMA-extract-mode-machines-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-graphcode-config.vertrag.test.ts
- tests/vertrag/SCHEMA-group-violations-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-group-violations-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-import-doc-limits.vertrag.test.ts
- tests/vertrag/SCHEMA-metric-policy.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-extraction.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-violation.vertrag.test.ts
- tests/vertrag/SCHEMA-store-graph.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
