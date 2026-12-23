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

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
