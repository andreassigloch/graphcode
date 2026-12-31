# CR-GC-1235: Bau: Snapshot und Export-Marke lesen

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Teil von CR-GC-1221 (Altbestand richten). Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12, §10.

## Befund

Pfad, Version und Inhalt des Snapshots werden an sechs Stellen mit eigenen Funktionen gelesen (`graphSnapshotRel`, `snapshotPathOf`, `readSnapshotVersion`, `ontologyJsonToGraph`, `snapshotToGraph`, `isCanonicalSnapshot`), die Export-Marke an zwei (`isExportPending`, `readExportPending`). `noPatternFor` und `ImportTarget` verbinden Import und Reseed ohne Vertrag.

## Ziel

Je eine Funktion für Pfad, Inhalt und Marke; gleiche Leser sind zusammengelegt.

## Umfang

Zusammenlegen der Snapshot-Leser im Kernel, Marke mit einer Leseauskunft, Import und Reseed über Verträge.

## Abnahme

RC-13 nennt keine der zehn Stellen. Rundlauf Export → Lesen bleibt gleich.

## Nicht in diesem CR

Umlagern bestehender Funktionen zwischen Blöcken (ITEM-2026-2130, eigener Schritt). Neue Regeln oder Elementtypen. Veröffentlichung.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/strang/altbestand/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
