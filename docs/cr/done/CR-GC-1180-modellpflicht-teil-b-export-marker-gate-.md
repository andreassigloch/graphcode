# CR-GC-1180: Modellpflicht Teil B: export-marker, gate-modus, gate, harness-import, merge

**Erstellt:** 2026-12-24
CR-GC-1175 (Folge-CR, Entscheidung des Autors 24.12.2026)

**Verworfen 2026-12-26:** Altbestand, Entscheidung des Autors 25.12./26.12. Die Symbole ohne FUNC sind Bestand; über Altlasten entscheidet eine separate Diskussion. Kein Teil dieses CR ist gebaut (geprüft auf master 5dc9dc92). Bei Bedarf wird neu geschnitten.

---

## Befund

T-V4 (`node scripts/grenzmenge.mjs`, Stand 23.12.2026) nennt diese 7 Grenzsymbole in 5 Dateien ohne FUNC. Sie standen als Abfrage,
Teil oder Fehlerklasse in `scripts/grenzmenge-nicht-pflichtig.json` (CR-GC-1137) oder fehlten (Einordnung in CR-GC-1175). Seit der
Entscheidung des Autors vom 24.12.2026 (CR-GC-1175) gelten diese Klassen nicht mehr als Ausnahme.

- `src/kernel/export-marker.ts`: isExportPending (abfrage); readExportPending (teil FUNC-export-marker)
- `src/kernel/gate-modus.ts`: blocktAmGate (abfrage)
- `src/kernel/gate.ts`: gateViolations (teil FUNC-evaluate-rules)
- `src/kernel/harness-import.ts`: readSnapshotVersion (abfrage); graphSnapshotRel (teil FUNC-seed-from-json)
- `src/kernel/merge.ts`: readBranchLog (fehlt, Teil von FUNC-merge-nodes; parst seit CR-GC-1175 gegen AuditEntrySchema)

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

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2137, Tiefe 1, Wurzeln: `FUNC-export-marker`, `FUNC-evaluate-rules`, `FUNC-seed-from-json`, `FUNC-merge-nodes`._

Reichweite: 19 Elemente (FLOW 12, FUNC 7); Blackbox-Rand 10, nicht geoeffnet.

Dateien (realRef, 6):
- src/kernel/export-marker.ts
- src/kernel/gate.ts
- src/kernel/harness-import.ts
- src/kernel/harness.ts
- src/kernel/hooks.ts
- src/kernel/merge.ts

Tests (`graph_tests`, 27):
- tests/config.test.ts
- tests/contracts.kernel.test.ts
- tests/contracts.surface.test.ts
- tests/evaluation.near-duplicate.test.ts
- tests/flow-contracts.test.ts
- tests/gate.io02-blocks.test.ts
- tests/graph-store.test.ts
- tests/graph-timetravel.test.ts
- tests/harness.gate.test.ts
- tests/harness.import-rejected-traces.test.ts
- tests/mcp.merge.test.ts
- tests/mcp.violation-context.test.ts
- tests/mutate.schema-guard.test.ts
- tests/nd-similarity.test.ts
- tests/no-default-policy-when-judging.test.ts
- tests/policy-herkunft.test.ts
- tests/rig-measured.test.ts
- tests/vertrag/SCHEMA-audit-record.vertrag.test.ts
- tests/vertrag/SCHEMA-branch-merge-report.vertrag.test.ts
- tests/vertrag/SCHEMA-export-pending.vertrag.test.ts
- tests/vertrag/SCHEMA-metric-policy.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-command.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-result.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-violation.vertrag.test.ts
- tests/vertrag/SCHEMA-write-snapshot-stamp-anfrage.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
