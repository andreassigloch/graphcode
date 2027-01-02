# CR-GC-1268: T-E8: Lesen, Status und Anwenden unter die Grenze der Runde bringen

**Erstellt:** 2027-01-02

---

## Befund

T-E8 verlangt für die Runde Lesen, Status, Vorschlag, Anwenden einen Median unter 200 ms (`docs/messung/testdefinitionen.md:96`). Gemessen am 2027-01-02: 2680,5 ms bei 2000 Knoten. Aufteilung aus dem CI-Lauf 53015227630 (Commit 9aee09b0, langsamere Maschine, gesamt 4816,9 ms): Lesen 169,6, Status 265,8, Vorschlag 3752,0, Anwenden 582,2. Den Schritt Vorschlag trägt CR-SM-465 (sigloch-modules). Die drei anderen Schritte lägen anteilig umgerechnet (Schätzung) bei rund 570 ms, also auch ohne den Vorschlag über der Grenze.

## Ziel

Bekannt ist je Schritt, wo die Zeit bleibt. Lesen, Status und Anwenden sind so weit verkürzt, wie es ohne Verlust an Prüfung geht.

## Umfang

- Zuerst messen: je Schritt ein Profil auf derselben Maschine, `tests/perf.advisory-roundtrip.spike.test.ts` als Messstelle.
- Danach die größten Posten beheben. Träger und Dateien ergeben sich aus dem Profil und werden vor dem Bau hier eingetragen.

## Abnahme

- [ ] Profil je Schritt steht im CR, mit Maschine und Commit.
- [ ] Lesen, Status und Anwenden zusammen vorher und nachher auf derselben Maschine gemessen.
- [ ] Die Schwelle 200 ms ist unverändert. Ist sie mit CR-SM-465 und diesem CR nicht erreichbar, steht das mit Messwert im CR und geht als Entscheidung an den Autor.

## Nicht in diesem CR

- Der Schritt Vorschlag (CR-SM-465).
- Die Streuung des Wachstumsfaktors im selben Test (CR-GC-1167).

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
