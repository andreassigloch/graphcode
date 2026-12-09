# CR-GC-1121: Volle Suite an graph_test_ingest melden

**Erstellt:** 2026-12-09
CR-GC-1118

---

**Bezug:** CR-GC-1118 (Teil C: Testergebnisse eingetragen), CR-GC-800 (`scripts/aenderung-melden.mjs`).

## Befund

1. Den Bericht der vollen Suite (vitest JSON, 3,2 MB) kann ein Agent nicht als Parameter an `graph_test_ingest` übergeben. Der Weg über `scripts/aenderung-melden.mjs` existiert, ruft aber nur `scripts/verify-code.mjs` mit dem Bericht der CODE-Spur; für die volle Suite gibt es keinen Befehl. Die Sitzung in CR-GC-1118 hat deshalb die Ergebnisse je Datei selbst zusammengefasst (`art: results`) — ein zweiter Weg zum selben Ergebnis, ohne Ergebnis je Testfall.
2. `graph_help` kennt das Stichwort `graph_test_ingest` nicht.

## Zielbild

1. Ein npm-Befehl führt die volle Suite mit JSON-Bericht aus und meldet ihn über `meldeZurueck` aus `scripts/aenderung-melden.mjs` an `graph_test_ingest` (art `report`); kein neuer Schreibweg, kein Parameter mit dem Bericht im Agenten. Er gibt Zahl angewandt, ungebunden und den Ausgang der Suite aus; die Berichtsdatei liegt außerhalb von `tests/` und wird nicht committet.
2. `graph_help({token:"graph_test_ingest"})` erklärt die drei Arten und nennt den Befehl für die volle Suite.

## Akzeptanz

- Ein Test sieht den Befehl rot ohne Umsetzung und grün danach (mit echtem Host oder Wegwerf-Store, keine Mock-Daten).
- `graph_help` liefert das Stichwort; ein Test prüft es.
- Smoke: Der Befehl läuft einmal über die volle Suite; „bestanden“ in der RTM bleibt mindestens 309.
- Volle Suite grün bis auf `tests/distribution.test.ts`.

## Umfang

`package.json`, ein Skript unter `scripts/` (oder Erweiterung von `aenderung-melden.mjs`), die Hilfetexte von `graph_help`, Tests, Modell (FUNC/TEST-Bindung), dieser CR.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Item oder CR? | CR, direkt umsetzen | Autor, 2026-12-09. |

## Im Bau entschieden

| Frage | Festlegung | Begründung |
|---|---|---|
| Name des Befehls | `npm run test:melden` → `scripts/suite-melden.mjs` (`meldeVolleSuite`, `suiteZeile`) | `verify:full` ist seit CR-GC-1047 entfallen; `test` ist die volle Suite, `:melden` der Zusatz. |
| Eigenes Skript oder Erweiterung von `aenderung-melden.mjs` | eigenes Skript, ruft `meldeZurueck` | `aenderung-melden.mjs` bleibt der eine Schreibweg; Lauf und Urteil (`laufUrteil`) stehen wie in `verify-code.mjs` beim Aufrufer. |
| `changeSet` der vollen Suite | leer | Die volle Suite nimmt nichts zurück, sie bringt nur frische Ergebnisse. |
| Exit-Code | 0 nur bei grüner Suite mit Bericht; die Meldung läuft auch bei roter Suite | Ein rotes Ergebnis ist Evidenz und gehört ins Modell. |
| Test-Umgebung | Wegwerf-Repo, `node_modules` als Verweis auf das Repo, echtes vitest, echter Host | Keine Mocks; der Snapshot muss wie das Paket heißen, sonst lädt der Host ihn nicht. |
| Modell | `REQ-volle-suite-meldet-zurueck` unter `REQ-lane-reports-change`, `FUNC-volle-suite-melden` in `FUNC-block-bedienung`, eigene `FCHAIN-volle-suite-melden` mit eigenen Flüssen | IO-02 (ein Erzeuger je Fluss) und FC-06 (ein Auslöser je Kette) verlangen sie. |

## Ergebnis

- `tests/suite-melden.test.ts` rot gesehen: Befehl fehlt in `package.json`, `graph_help` ohne Stichwort; danach 3 von 3 grün.
- Smoke `npm run test:melden` über die volle Suite: 394 von 395 Dateien grün, rot nur `tests/distribution.test.ts`; angewandt 387, ungebunden 8.
- RTM „bestanden“: 310. `rules_get_violations` (all): 0 Fehler.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
