# CR-GC-1182: Modellpflicht Teil D: focus-set, steering-snapshot, zug-bericht, generate-step-core, next-step

**Erstellt:** 2026-12-24
CR-GC-1175 (Folge-CR, Entscheidung des Autors 24.12.2026)

**Verworfen 2026-12-26:** Altbestand, Entscheidung des Autors 25.12./26.12. Die Symbole ohne FUNC sind Bestand; über Altlasten entscheidet eine separate Diskussion. Kein Teil dieses CR ist gebaut (geprüft auf master 5dc9dc92). Bei Bedarf wird neu geschnitten.

---

## Befund

T-V4 (`node scripts/grenzmenge.mjs`, Stand 23.12.2026) nennt diese 8 Grenzsymbole in 5 Dateien ohne FUNC. Sie standen als Abfrage,
Teil oder Fehlerklasse in `scripts/grenzmenge-nicht-pflichtig.json` (CR-GC-1137) oder fehlten (Einordnung in CR-GC-1175). Seit der
Entscheidung des Autors vom 24.12.2026 (CR-GC-1175) gelten diese Klassen nicht mehr als Ausnahme.

- `src/kernel/measure/focus-set.ts`: abgenommenIn (abfrage); blockingOf (abfrage); zaehlt (fehlt)
- `src/kernel/measure/steering-snapshot.ts`: steerSpaceOf (fehlt; Ergebnis SteerSpaceType)
- `src/kernel/measure/zug-bericht.ts`: messeDavor (teil FUNC-zug-bericht); mitBericht (teil FUNC-zug-bericht)
- `src/loop/generate-step-core.ts`: stufenRang (abfrage)
- `src/loop/next-step.ts`: zugImGedaechtnis (fehlt, Teil von FUNC-vorschlag)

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

_Schnitt aus dem Modell bei `cr new` — graphVersion 2139, Tiefe 1, Wurzeln: `FUNC-zug-bericht`, `FUNC-vorschlag`._

Reichweite: 8 Elemente (FLOW 4, FUNC 4); Blackbox-Rand 6, nicht geoeffnet.

Dateien (realRef, 2):
- src/kernel/measure/zug-bericht.ts
- src/loop/next-step.ts

Tests (`graph_tests`, 13):
- tests/gate.urteilt-und-speichert.test.ts
- tests/mcp.mutate-answer.test.ts
- tests/mcp.mutate-next-step.test.ts
- tests/mutate.schema-guard.test.ts
- tests/vertrag/SCHEMA-bericht-fehlt.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-steering-snapshot.vertrag.test.ts
- tests/vertrag/SCHEMA-store-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-bericht.vertrag.test.ts
- tests/work-order.test.ts
- tests/zug-kennzahlen-danach.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
