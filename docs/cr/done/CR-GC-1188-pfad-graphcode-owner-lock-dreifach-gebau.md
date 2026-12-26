# CR-GC-1188: Pfad .graphcode/owner.lock dreifach gebaut: kernel/harness.ts:133, surface/status.ts:144, surface/upgrade.ts:208 (CR-GC-1173)

**Erstellt:** 2026-12-24
**Item:** bok/items/ITEM-2026-2083.json

**Verworfen 2026-12-26:** Altbestand, Entscheidung des Autors 25.12./26.12. Der dreifach gebaute Pfad ist Bestand. Kein Teil dieses CR ist gebaut (geprüft auf master 5dc9dc92). Bei Bedarf wird neu geschnitten.

---

## Befund
Der Pfad `.graphcode/owner.lock` wird dreifach gebaut: `src/kernel/harness.ts:133`, `src/surface/status.ts:144`, `src/surface/upgrade.ts:208`.
Gefunden in CR-GC-1173; die Engstelle „owner.lock-Pfad" erlaubt die zwei weiteren Stellen.

## Ziel
Eine Konstante oder Funktion für den Pfad (FAQ konstante-einmal), die zwei anderen Stellen nutzen sie; die Erlaubt-Liste schrumpft auf einen Eintrag.

## Abnahme
1. Die Engstelle „owner.lock-Pfad" führt nur noch den Eigner, Test grün.
2. status und upgrade finden die Lock-Datei wie vorher, je geänderter Testdatei rot gesehen.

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
