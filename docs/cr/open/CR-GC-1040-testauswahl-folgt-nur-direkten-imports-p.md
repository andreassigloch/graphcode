# CR-GC-1040: Testauswahl folgt nur direkten Imports — preflight.ts waehlt die Executor-Tests nicht, die ihn ueber den Gate-Zugang pruefen

**Typ:** aus Item ITEM-2026-565 (finding)
**Erstellt:** 2026-12-01
**Item:** bok/items/ITEM-2026-565.json (Lane: code)

---

Beobachtet 2026-09-25 (CR-GC-660): 'verify-code' fuer src/loop/preflight.ts waehlt 1 Testdatei (executor.preflight.test.ts, nach dem Modell-Zug ueber den Graphen). Nicht gewaehlt werden tests/executor.test.ts und executor.bestofn.test.ts, die den Preflight ueber executor-gate.ts (bindGateClient → preflightBatch) mitpruefen — die Auswahl folgt nur DIREKTEN Imports der geaenderten Datei und den Graph-Kanten, nicht transitiven Importen. Eine Aenderung, die den Executor-Pfad bricht, faellt so erst in der vollen Suite auf. Frage: transitive Import-Huelle (begrenzt) oder Modell-Kante FUNC-gate-client → FUNC-preflight als Weg zur Abnahme des Gate-Zugangs?

## Root Cause, Solution, Impact

- **Root cause:** Was eine Testdatei transitiv lädt, ist nirgends erfasst; die Auswahl folgt nur direkten Imports.
- **Solution:** dasselbe Verfahren wie CR-GC-1034, für Quelldateien. Die Messung erfasst je Testdatei die geladenen Module, daraus wird die Auswahl. Das Ergebnis des Spikes ITEM-2026-1755 (sem, roam-code) vorher abwarten oder mitnehmen.
- **Impact:** Ein Bruch im Executor-Pfad fällt in `verify:code` auf, nicht erst in der vollen Suite.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids am Item (`aise dispatch prepare <ITEM> --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
