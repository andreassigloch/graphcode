# CR-GC-1177: Teil B2 aus CR-GC-1172: 9 weitere Testdateien lesen die eingefrorene Kopie statt des lebenden Modells

**Erstellt:** 2026-12-23
Teil von CR-GC-1172 (ITEM-2026-2077)

---

## Befund

Teil von CR-GC-1172, Gruppe B (`bok/docs/konzept/tests-ohne-unnoetige-abhaengigkeiten.md`, Abschnitt 3 B). Diese 9 Testdateien
lesen das lebende Modell des Repos als Testmaterial: schema-guard, se-author-uc, skill-modulebene-felder, smoke.create-harness,
snapshot-drift, steering.convergence-witness.spike, store-recovery, suggest.merge, suggest.rehang.

## Ziel

Die Dateien lesen die gemeinsame eingefrorene Kopie aus CR-GC-1176 (Teil B1) oder ein kleines Beispielmodell. Kein Test wird gelockert.

## Umfang

Die 9 Testdateien. Setzt die gemeinsame Kopie aus CR-GC-1176 (Teil B1) voraus.

## Abnahme

1. Je geänderter Datei: mit absichtlich gebrochener Funktion rot gesehen.
2. Gegenprobe: Eine Kopie des Modells mit einem zusätzlichen CR-Knoten macht keinen der 9 Tests rot.
3. Volle Suite grün bis auf benannten Vorbestand.

## Nicht in diesem CR

CR-GC-1176 (Teil B1), Gruppe A (CR-GC-1172), Gruppen C, D, E (CR-GC-1178). Tests, deren Gegenstand das Modell selbst ist (Abschnitt 4).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Alle 9 Dateien lesen `MODELL_KOPIE` bzw. `ladeModellKopie()` aus `tests/helpers/modell-kopie.ts` (Muster aus CR-GC-1176). Keine der 9 hat das Modell selbst zum Gegenstand (Konzept Abschnitt 4): se-author-uc lintet UC-Beschreibungen, der Test urteilt am Linter (die Schleife über die UCs prüft nur Totalität, nicht den Stand des Modells); die anderen prüfen Store, Gate, Operator, Skill-Text gegen Registry und Regelkatalog. Keine blieb am lebenden Modell.
- Dateien, die den Snapshot in ein Wegwerf-Verzeichnis kopieren (schema-guard, smoke, snapshot-drift, store-recovery), kopieren jetzt die Kopie; der Zielpfad `docs/graph/graphcode.graph.json` im Wegwerf-Verzeichnis bleibt, weil der Store ihn dort erwartet.
- Kein Beispielmodell: die Kopie genügt allen 9; suggest.merge und suggest.rehang brauchen ein Modell mit echten Merge- und Umhänge-Vorschlägen (2 Merges, 13 Vorschläge, 8 anwendbar in der Kopie), das ein kleines Beispiel nicht ersetzt, ohne zu lockern.
- Ungenutzte Imports (`readFileSync`, `join`) in se-author-uc, suggest.merge, suggest.rehang entfernt.
- Ausnahme `tests/steering.convergence-witness.spike.test.ts` aus `AUSNAHMEN` in `scripts/model-test-set.mjs` entfernt: Der Spike liest die eingefrorene Kopie, nicht mehr die SSOT; als Ausnahme ohne gemessenen Leser machte er `verify-model.completeness` rot. Die Prüfung bleibt unverändert, nur die überholte Ausnahme fällt weg.
- Dateigrenze überschritten (11 Dateien: 9 Tests, `scripts/model-test-set.json`, `scripts/model-test-set.mjs`). Ein Schnitt ließe `verify-model.completeness` rot (FAQ cr-dateigrenze-ausnahme), darum ungeschnitten.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
