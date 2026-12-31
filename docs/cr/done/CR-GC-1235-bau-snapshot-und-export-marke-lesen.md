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

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Pfad, Inhalt und Export-Marke der Modelldatei haben je genau eine Lesefunktion mit Vertrag: FUNC-snapshot-pfad, FUNC-snapshot-lesen, FUNC-export-marke-lesen.
- Das Urteil über Kanten ohne Muster (FUNC-kanten-ohne-muster) und die Prüfung auf Handänderung (FUNC-snapshot-kanonisch) sind eigene Funktionen.
- Ein Reseed leert den Store erst, wenn die Datei gelesen und geprüft ist. Vorher stand der Store nach einer unlesbaren Datei leer da.
- `isCanonicalSnapshot` nimmt jetzt ein Objekt aus Text und Graph statt zweier Parameter. Der öffentliche Name bleibt; Nutzer außerhalb dieses Repos wurden nicht gefunden.
- Zwei alte Spike-Skripte im Repo graphanalyze importieren das entfallene `snapshotToGraph` aus dem Build und laufen nicht mehr. Sie sind hier nicht geändert.
- FCHAIN-sichten-ohne-host ist neu: Ein Programm ohne Host prüft die Datei, bevor es Sichten schreibt. In FCHAIN-doc-export und FCHAIN-model-import hätte die Prüfung einen zweiten Auslöser ergeben (FC-06).
- Zwei Flüsse an die Sicht-Ablage tragen den Aufrufort als Nachweis, wie in CR-GC-1234.

---

## Umfang laut `graph_impact`

- Neu: fünf Funktionen mit je einer Anforderung, neun Verträge, zwölf Flüsse, FCHAIN-sichten-ohne-host, TEST-snapshot-lesen.
- Zusammengelegt: `graphSnapshotRel` und `snapshotPathOf` in FUNC-snapshot-pfad; `ontologyJsonToGraph`, `snapshotToGraph` und `readSnapshotVersion` in FUNC-snapshot-lesen; `readExportPending` und `isExportPending` in FUNC-export-marke-lesen. Verträge entfallen dabei keine, diese Stellen hatten keinen.
- Angepasst: Text von FUNC-apply-reseed; FLOW-snapshot-pfad geht auch an FUNC-harness und FUNC-reseed.
- RC-13: keine der zehn Stellen dieses CR steht noch im Befund. RC-12: 0.
