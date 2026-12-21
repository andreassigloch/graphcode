# CR-GC-1160: README: Verweise auf die Storys zum Modell unter dem Agenten und zu Generieren oder pruefen

**Erstellt:** 2026-12-21
Leser-Rueckmeldung, Katalog der Artefakte 2026-12-18; Nachzug zu CR-GC-1159

---

## Befund

Die README verweist nicht auf die beiden Storys, die seit dem 2026-12-20 auf der Website öffentlich sind.

- „Wird das Modell unter dem Agenten besser?“ (`https://siglochconsulting.de/projekte/graphcode/modell-unter-agent/`): der Verlauf von Größe und offenen Befunden des Modells über 20 Wochen, mit Gegenproben.
- „Generieren oder prüfen?“ (`https://siglochconsulting.de/projekte/graphcode/generieren-oder-pruefen/`): drei Messungen dazu, was aus dem Modell erzeugt werden soll.
- „Where to read on“ (`README.md:90`) nennt von den Storys nur die zum Kontext (CR-GC-1159).

## Ziel

- Ein Leser der README findet zu beiden Storys.

## Umfang

- `README.md`: zwei Zeilen in „Where to read on“, ohne Messzahl (FAQ `doku-zahlen-aus-quelle`).
- Kein Code, kein Modellknoten außer dem CR-Knoten und seiner Kante zu `MOD-surface`.

## Abnahme

- `npm run verify:model` ist grün (hält `tests/claims.conformance.test.ts` gegen die README).
- Beide neuen Links antworten mit 200.
- Die neuen Zeilen enthalten keine Messzahl.

## Nicht in diesem CR

- Exakte Regelzahlen in `docs/project/systemmodell-in-bildern.html` runden: eigener Umbau mit Nachzug des Schnappschusses im Repo `sicon`.
- Die abgelösten Artefakte zur Regelschleife entfernen: Entscheidung des Autors.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Die Zeilen stehen unter der Kontext-Story: Die drei Storys liegen auf der Website, sind deutsch und gehören zusammen.
- Die Zeilen nennen kein Messergebnis: FAQ `doku-zahlen-aus-quelle`, die Zahlen stehen auf den Seiten.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
