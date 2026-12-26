# CR-GC-1183: Modellpflicht Teil E: stagnation, umbau-ausloeser, test-selection-audit, trajectory

**Erstellt:** 2026-12-24
CR-GC-1175 (Folge-CR, Entscheidung des Autors 24.12.2026)

**Verworfen 2026-12-26:** Altbestand, Entscheidung des Autors 25.12./26.12. Die Symbole ohne FUNC sind Bestand; über Altlasten entscheidet eine separate Diskussion. Kein Teil dieses CR ist gebaut (geprüft auf master 5dc9dc92). Bei Bedarf wird neu geschnitten.

---

## Befund

T-V4 (`node scripts/grenzmenge.mjs`, Stand 23.12.2026) nennt diese 5 Grenzsymbole in 4 Dateien ohne FUNC. Sie standen als Abfrage,
Teil oder Fehlerklasse in `scripts/grenzmenge-nicht-pflichtig.json` (CR-GC-1137) oder fehlten (Einordnung in CR-GC-1175). Seit der
Entscheidung des Autors vom 24.12.2026 (CR-GC-1175) gelten diese Klassen nicht mehr als Ausnahme.

- `src/loop/stagnation.ts`: focusMemoryOf (abfrage)
- `src/loop/umbau-ausloeser.ts`: gedaempft (abfrage)
- `src/projections/test-selection-audit.ts`: snapshotPathOf (abfrage); snapshotToGraph (fehlt, Teil von FUNC-plan-code-lane)
- `src/projections/trajectory.ts`: codeStateOf (fehlt; Ergebnis CodeStateSchema)

## Ziel

Jedes genannte Symbol hat eine FUNC mit realRef, eigener REQ, verifizierendem TEST und gebundenem SCHEMA für Ein- und Ausgang
(FUNC mit SCHEMA, Entscheidung des Autors 24.12.2026 in CR-GC-1175). Ein Symbol, das eine Fehlerklasse ist, bekommt eine FUNC wie eine Klasse
(FAQ was-ins-modell-code Punkt 3) und ein SCHEMA für das, was sie trägt. Die Einträge der genannten Symbole verlassen
`scripts/grenzmenge-nicht-pflichtig.json`.

## Umfang

Die 4 Quelldateien oben (nur wo ein Zod-Schema für Ein- oder Ausgang fehlt), je TEST eine Testdatei, Modell (FUNC, REQ, TEST, SCHEMA,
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

_Schnitt aus dem Modell bei `cr new` — graphVersion 2140, Tiefe 1, Wurzeln: `FUNC-plan-code-lane`._

Reichweite: 6 Elemente (FLOW 4, FUNC 2); Blackbox-Rand 5, nicht geoeffnet.

Dateien (realRef, 1):
- src/projections/test-selection-audit.ts

Tests (`graph_tests`, 9):
- tests/aenderungsmeldung.test.ts
- tests/contracts.kernel.test.ts
- tests/test-selection.audit.test.ts
- tests/test-selection.geladen.test.ts
- tests/test-von-hand.test.ts
- tests/vertrag/SCHEMA-code-lane-plan.vertrag.test.ts
- tests/vertrag/SCHEMA-impacted-tests.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-test-impact-anfrage.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
