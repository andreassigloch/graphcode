# CR-GC-1159: README: Verweis auf die Story zum Kontext einer Modellaenderung

**Erstellt:** 2026-12-20
Leser-Rueckmeldung, Katalog der Artefakte 2026-12-18; Nachzug zu CR-GC-1156

---

## Befund

Die README verweist nicht auf die Story zum Kontext einer Modelländerung.

- Die Seite „Welchen Ausschnitt aus dem Modell brauche ich als Kontext für eine Änderung?“ ist seit dem 2026-12-20 auf der Website öffentlich (`https://siglochconsulting.de/projekte/graphcode/kontext/`). Sie erklärt MBSE, nennt die Messung an echten Änderungen und das Ergebnis.
- „Where to read on“ (`README.md:90`) nennt von der Website nur „Das Systemmodell in Bildern“.
- CR-GC-1156 hat diesen Verweis zurückgestellt, bis die Seite ausgeliefert ist.

## Ziel

- Ein Leser der README findet zur Kontext-Story.

## Umfang

- `README.md`: eine Zeile in „Where to read on“, ohne Messzahl (FAQ `doku-zahlen-aus-quelle`, CR-GC-1156).
- Kein Code, kein Modellknoten außer dem CR-Knoten und seiner Kante zu `MOD-surface`.

## Abnahme

- `npm run verify:model` ist grün (hält `tests/claims.conformance.test.ts` gegen die README).
- Der neue Link antwortet mit 200.
- Die neue Zeile enthält keine Messzahl.

## Nicht in diesem CR

- Story 2 und Story 3 verlinken: beide sind nicht abgenommen und nicht auf der Website.
- Exakte Regelzahlen in `docs/project/systemmodell-in-bildern.html` runden: eigener Umbau mit Nachzug des Schnappschusses im Repo `sicon`.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Die Zeile steht direkt unter „Das Systemmodell in Bildern“: Beide Seiten liegen auf der Website und sind deutsch; so stehen sie beieinander.
- Die Zeile nennt das Verhältnis der Textmengen nicht: FAQ `doku-zahlen-aus-quelle`, die Zahl steht auf der Seite.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
