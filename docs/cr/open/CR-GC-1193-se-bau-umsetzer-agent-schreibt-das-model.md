# CR-GC-1193: se-bau: Umsetzer-Agent schreibt das Modell im eigenen Arbeitsordner selbst (erst dryRun, dann echt), Koordinator prüft Fehlerzahl und hängt ein; Agent schreibt vollen Bericht in eine Datei und meldet höchstens 10 Zeilen — Entscheidung des Autors 25.12.

**Erstellt:** 2026-12-25
**Item:** bok/items/ITEM-2026-2091.json

---

Befund: Nach `se-bau` schreibt nur der Koordinator das Modell; jeder Bau-CR wartet auf einen Modell-Zug des Koordinators, und die Berichte der Agenten füllen seinen Kontext.

Zielbild (Entscheidung des Autors 25.12.):
1. Der Umsetzer-Agent schreibt das Modell in seinem eigenen Arbeitsordner selbst: erst `dryRun`, dann echt, durchs Gate.
2. Der Koordinator prüft die Fehlerzahl (darf gegenüber dem Hauptzweig nicht steigen) und hängt ein.
3. Der Agent schreibt den vollen Bericht in eine Datei und meldet dem Koordinator höchstens 10 Zeilen (Ergebnis, Datei des Berichts, offene Punkte).
4. `se-bau` (Koordinator- und Umsetzer-Teil) wird entsprechend geändert; FAQ-Pflege im aise-bok-Chat.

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
