# CR-GC-1189: Snapshot-Pfad geraten statt graphSnapshotRel: test-selection-audit.ts:513-518, typbindung-verb.ts:48/54, vertragstest-verb.ts:56/61 (CR-GC-1173)

**Erstellt:** 2026-12-24
**Item:** bok/items/ITEM-2026-2084.json

**Verworfen 2026-12-26:** Altbestand, Entscheidung des Autors 25.12./26.12. Der geratene Snapshot-Pfad ist Bestand. Kein Teil dieses CR ist gebaut (geprüft auf master 5dc9dc92). Bei Bedarf wird neu geschnitten.

---

## Befund
Der Snapshot-Pfad wird geraten statt über `graphSnapshotRel` (`src/kernel/harness-import.ts:39`) bestimmt: `test-selection-audit.ts:513-518`,
`typbindung-verb.ts:48/54`, `vertragstest-verb.ts:56/61` (dort `snapshotPathOf`). Gefunden in CR-GC-1173, nicht in die Ratsche aufgenommen,
weil ein Muster sechs Dateien hätte erlauben müssen.

## Ziel
Alle Stellen bestimmen den Pfad über `graphSnapshotRel`; danach den Snapshot-Pfad als Engstelle in `ENGPAESSE` aufnehmen.

## Abnahme
1. Kein Pfad zu `docs/graph/*.graph.json` mehr außerhalb von `graphSnapshotRel` in `src/`; die neue Engstelle war mit einem eingeschmuggelten zweiten Aufrufer rot.
2. typbindung und vertragstest finden den Snapshot wie vorher, je geänderter Testdatei rot gesehen.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
