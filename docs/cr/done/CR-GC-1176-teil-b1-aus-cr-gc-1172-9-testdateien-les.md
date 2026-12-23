# CR-GC-1176: Teil B1 aus CR-GC-1172: 9 Testdateien lesen eine eingefrorene Kopie statt des lebenden Modells

**Erstellt:** 2026-12-23
Teil von CR-GC-1172 (ITEM-2026-2077)

---

## Befund

Teil von CR-GC-1172, Gruppe B (`bok/docs/konzept/tests-ohne-unnoetige-abhaengigkeiten.md`, Abschnitt 3 B). Diese 9 Testdateien
lesen das lebende Modell des Repos als Testmaterial: conformance.wrapped-symbols, evaluation.reconciliation,
hooks.inject-graph-slice, live-feed, metrics, readiness-conformance-skip, readiness.ontology-sync, readiness.steer,
repository-style.spike. Wächst das Modell oder wird es sauber, werden sie rot, ohne dass ihr Gegenstand kaputt ist.

## Ziel

Die Dateien lesen eine eingefrorene Kopie des Modells (wie CR-SM-455) oder ein kleines Beispielmodell. Eine gemeinsame Kopie
für das Repo, nicht eine je Test. Kein Test wird gelockert.

## Umfang

Die 9 Testdateien und die eine gemeinsame Kopie samt Ladehilfe. Die Kopie legt dieser CR an; CR-GC-1177 (Teil B2) nutzt sie mit.

## Abnahme

1. Je geänderter Datei: mit absichtlich gebrochener Funktion rot gesehen.
2. Gegenprobe: Eine Kopie des Modells mit einem zusätzlichen CR-Knoten macht keinen der 9 Tests rot.
3. Volle Suite grün bis auf benannten Vorbestand.

## Nicht in diesem CR

Die übrigen 9 Dateien aus Gruppe B (CR-GC-1177). Gruppe A (CR-GC-1172), Gruppen C, D, E (CR-GC-1178).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wo liegt die eine Kopie des Selbstmodells für Tests, und wie wird sie geladen? | `tests/fixtures/graphcode-2026-12-23.graph.json`, geladen über `tests/helpers/modell-kopie.ts` (`MODELL_KOPIE` als Pfad für `openMeasured({graph})` und `readFileSync`, `ladeModellKopie()` als geparstes Objekt). Eine Kopie je Repo; wer mehr Stoff braucht, legt eine neue unter neuem Datum an, die alte bleibt. Sie wird nicht nachgezogen. CR-GC-1177 nutzt sie unverändert. | Gruppe B des Konzepts tests-ohne-unnoetige-abhaengigkeiten; Vorbild CR-SM-455. Zwei Kopien liefen auseinander (CR-SM-244). |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Stand der Kopie: der Snapshot `docs/graph/graphcode.graph.json` bei c7fd5876 (2358 Elemente, 5675 Kanten), per `cp` übernommen. Grund: der heutige Stand ist der, gegen den die 9 Tests grün liefen.
- Nur der Modell-Pfad wurde getauscht. Die Wurzel des Repos (`repoRoot`, Code und `graphcode.config.jsonc`) bleibt der lebende Arbeitsordner: Die Tests prüfen Konformanz gegen echten Quelltext und die Config des Repos; das ist ihr Gegenstand, kein Modellwachstum.
- `live-feed`: die Rundreise-Schleife nimmt die Kopie statt des lebenden Modells; das zweite Modell (`todo-local-v9`) war schon eine Fixture.
- `repository-style.spike`: die SHA-256-Prüfung „Datei unverändert" läuft jetzt auf der Kopie und bleibt als Beleg bestehen, dass der Test nicht schreibt.
- `hooks.inject-graph-slice` Fall (d) („echtes Modell", Ground Truth aus CR-GC-114/115): liest die Kopie. Die Ground Truth ist an einen Stand gebunden, die Kopie friert ihn ein; das ist die Absicht.
- Ein Handlungsbedarf bleibt: `tests/repository-style.spike.test.ts` ist an keinen TEST-Knoten gebunden (nur ein Spike); nicht Teil dieses CR.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
