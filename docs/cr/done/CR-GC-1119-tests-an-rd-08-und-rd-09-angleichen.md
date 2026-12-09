# CR-GC-1119: Tests an RD-08 und RD-09 angleichen

**Erstellt:** 2026-12-09
CR-SM-514

---

**Bezug:** CR-SM-514 (Regel RD-08 „REQ hat eine Herkunft“) und CR-SM-515 (RD-09 „Herkunft passt zur Erfüllung“), contracts 12.22.0 / RULES_VERSION 54.6.0.

## Befund

Mit dem neuen Regelkatalog werden in graphcode sieben Tests rot (dazu `tests/distribution.test.ts`, bis contracts veröffentlicht ist):

- `claims.conformance` (2): Artikel 03 und 04 und der Kanarienwert „engine rules“ nennen 68 Regeln, es sind 70.
- `systemmodell-in-bildern.katalog` (2): Katalogversion 54.5.0 und Regelzahl sind in der Seite festgeschrieben; jetzt 54.6.0 und 88.
- `generate.statemachine`: RD-08 und RD-09 stehen in der Liste der offenen Regeln.
- `steering.process-ratchet`: Die Steuerung endet an RD-08 statt an R-31.
- `mutate.formate-name`: Der Zug bekommt `suggest` statt `auto-apply`.

## Zielbild

Jeder rote Test ist nach seiner Ursache behoben: Zahl oder Liste nachgezogen, wo der Test den Katalog abbildet; die Testvorlage korrigiert, wo sie eine REQ ohne Herkunft enthält, die sie nicht prüfen will. Kein Test wird gelockert.

## Akzeptanz

- Volle Suite grün bis auf `tests/distribution.test.ts`.
- `rules_get_violations` am graphcode-Modell: 0 Fehler, RD-08 und RD-09 je 0.

## Umfang

Die sechs Testdateien oder ihre Vorlagen, die Artikel 03 und 04, `docs/project/systemmodell-in-bildern.html`, dieser CR.

---

## Entscheidungen

keine

## Im Bau entschieden

keine

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
