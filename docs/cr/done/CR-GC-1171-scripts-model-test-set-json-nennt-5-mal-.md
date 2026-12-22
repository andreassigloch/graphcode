# CR-GC-1171: scripts/model-test-set.json nennt 5-mal die mit CR-GC-1129 gelöschte Datei tests/arch.optimization-dry-run.spike.test.ts

**Erstellt:** 2026-12-22
**Item:** bok/items/ITEM-2026-2064.json

---

Modellstand beim Schnitt: graphVersion 2096 (Strang gc1171, master d0f5c225).

## Befund

- `scripts/model-test-set.json` nennt `tests/arch.optimization-dry-run.spike.test.ts` fünfmal im Feld `laedt` (Z. 3691, 13920, 22112, 24458, 24867). Die Datei ist mit CR-GC-1129 gelöscht.
- Ursache: `scripts/model-test-set.measure.mjs:37-38` misst eine Testdatei nur neu, wenn ihr Fingerabdruck sich ändert oder `laedt` fehlt. Die fünf Leser listen `tests/` und sind seit CR-GC-1129 unverändert, also bleibt ihre alte Liste stehen. Der Kopfkommentar verspricht „streicht Einträge gelöschter Dateien“; das gilt nur für den Schlüssel, nicht für die Pfade in `laedt`.
- Folge: Die Messung behauptet eine Ladung, die es nicht gibt. Entsteht eine Datei unter dem alten Namen neu, wählt die CODE-Spur die fünf Leser aus einer veralteten Messung und nicht aus einer neuen.

## Zielbild

- Ohne `--alle` misst `verify:model:messen` eine Testdatei auch dann neu, wenn ihr Eintrag in `laedt` einen Pfad nennt, der nicht mehr existiert (Datei, oder bei `dir/` das Verzeichnis).
- Die Auswahl der zu messenden Dateien wird eine reine Funktion in `scripts/model-test-set.mjs` (Eingang: Testdateien, alte Messung, Fingerabdrücke, Existenzprüfung). `model-test-set.measure.mjs` ruft sie auf, ohne eigene Regel.
- `scripts/model-test-set.json` wird danach mit `npm run verify:model:messen` (ohne `--alle`) neu erzeugt und nennt die gelöschte Datei nicht mehr.

## Abnahme

- Neue REQ `REQ-messung-folgt-loeschung` mit TEST, Testdatei `tests/model-test-set.loeschung.test.ts`: eine Messung mit gleichem Fingerabdruck und einem verschwundenen Pfad in `laedt` steht in der Auswahl, eine ohne verschwundenen Pfad nicht. Vorher rot gesehen.
- `grep -c arch.optimization-dry-run.spike scripts/model-test-set.json` = 0.
- Volle Suite grün.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

- Neue REQ `REQ-messung-folgt-loeschung` per compose unter `REQ-auswahl-folgt-ladung`: Die neue Regel ist die Bedingung dafür, dass die Auswahl der gemessenen Ladung folgt (RD-08). Dadurch meldet RD-02 am Elternteil eine Warnung, weil er zugleich direkt verifiziert wird. Sie bleibt stehen; RD-01 (kein Erfüller) ebenso, wie beim Elternteil: Die Skripte haben keine FUNC im Modell.
- `istDatei` zog nach `scripts/model-test-set.mjs`, die Existenzprüfung wird in `waehleZuMessen` eingespritzt, damit der Test ohne Dateisystem läuft.
- Die Messung ohne `--alle` hat 93 von 457 Dateien neu gemessen, nicht nur die fünf Leser. Die neue Regel fand weitere verschwundene Pfade (z. B. `.opencode/plugin/graphcode-vorschlag.js`, `.env`). Der Diff von `model-test-set.json` ist deshalb groß (+533/-95). Ein zweiter Lauf misst 0 Dateien.
- Statt der vollen Suite lief `npm run verify:code` (84 Dateien, 1255 Tests grün), weil der Hook CR-GC-1136 `npm test` von Hand sperrt. Die volle Suite fährt CI.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
