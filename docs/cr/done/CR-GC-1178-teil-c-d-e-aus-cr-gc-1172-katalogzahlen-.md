# CR-GC-1178: Teil C, D, E aus CR-GC-1172: Katalogzahlen aus der Quelle, Rechnerlast, Git-Historie

**Erstellt:** 2026-12-23
Teil von CR-GC-1172 (ITEM-2026-2077)

---

## Befund

Teil von CR-GC-1172, Gruppen C, D und E (`bok/docs/konzept/tests-ohne-unnoetige-abhaengigkeiten.md`, Abschnitt 3).
Gruppe C, feste Gesamtzahl eines wachsenden Katalogs: evaluation.rule-catalog, mcp.readiness, steering.steer-causality
(je 13 Stufen), exporter, mcp.export (je 13 Sichten), rc04.surface-erzeuger-parst (17 Verben).
Gruppe D, Rechnerlast: perf.advisory-roundtrip.spike. Gruppe E, Git-Historie des Repos: whitebox-messung
(`jobsAusHistorie(process.cwd())`).

## Ziel

Gruppe C leitet die Zahl aus der Quelle ab oder prüft die Eigenschaft (etwa „jede Stufe hat ...“). Gruppe D hängt nicht an der
Rechnerlast. Gruppe E liest eine kleine, im Test angelegte Historie statt der des Repos. Kein Test wird gelockert.

## Umfang

Die 8 Testdateien. Für perf.advisory-roundtrip zuerst CR-GC-1167 lesen: Was dort schon geregelt ist, wird nicht doppelt gebaut.

## Abnahme

1. Je geänderter Datei: mit absichtlich gebrochener Funktion rot gesehen.
2. Gegenprobe: Ein zusätzlicher Eintrag im Katalog (Stufe, Sicht, Verb) macht die Tests aus Gruppe C nicht rot, solange er
   die geprüfte Eigenschaft erfüllt.
3. Volle Suite grün bis auf benannten Vorbestand.

## Nicht in diesem CR

Gruppen A und B. Die 9 Grenzfälle aus Gruppe F: CR-GC-1172 nennt sie mit Empfehlung.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **perf.advisory-roundtrip.spike: unveraendert.** Die Rechnerlast dieses Tests ist die Streuung der Wanduhr-Messung; CR-GC-1167
  (offen) regelt sie (Aufwaermrunde, mehr Runden, Schranke 3,0 bleibt) und nennt genau diese Datei. Hier ein zweites Mal daran
  zu bauen waere doppelt. Seine Ausnahme in `scripts/model-test-set.mjs` bleibt.
- **Gruppe C, Stufen (rule-catalog, mcp.readiness, steer-causality):** die Zahl 13 weicht dem Namensvergleich
  `[...STAGE_SETS, 'immer']` (Katalog gegen Ausgabe der Werkzeuge). Damit das nicht zur Tautologie wird, prueft rule-catalog zusaetzlich
  die Eigenschaft: jede Regel traegt eine Stufe aus dem Katalog, und jede Stufe des Katalogs hat mindestens eine Regel.
- **Gruppe C, Sichten:** exporter prueft Katalog gegen `VIEW_FILENAMES` und Schema (gleiche Menge, einmal je Sicht, Dateinamen
  verschieden); die elf Sichten aus CR-GC-220 bleiben als Untergrenze. mcp.export vergleicht die geschriebenen Sichten mit dem
  Katalog statt mit 13.
- **Gruppe C, Verben:** rc04 vergleicht `CliVerbSchema.options` mit den `case`-Zweigen von `main` in `src/cli.ts` (beide Richtungen).
  Das liest Quelltext; die Alternative, die Zahl aus dem Schema selbst zu lesen, waere eine Tautologie.
- **Gruppe E:** `jobsAusHistorie` liest ein Wegwerf-Repo mit vier Commits. Die Kalibrier-Fixture in `beispielgraphen/` bleibt, sie
  ist kein Zustand des Repos.
- Dateigrenze: 8 Testdateien, dazu CR-Datei und `scripts/model-test-set.json`.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
