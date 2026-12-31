# CR-GC-1250: Systemknoten sagt, was graphcode leistet; 17 lose Funktionen in die vier Blöcke einordnen

**Erstellt:** 2026-12-31
**Item:** bok/items/ITEM-2026-2147.json

---

Konzept: `bok/docs/konzept/zwiebelschalen-wissensquellen.md`, Abschnitte 3.4 und 3.5. Freigabe des Autors: 31.12.2026.

## Befund
- `SYS-graphcode` trägt als Beschreibung nur den Verweis auf die Leitlinie als SSOT. `graph_generate` gibt diesen Text ohne eigene Vorgabe als Absicht an den Agenten weiter; die Views conops und srs übernehmen ihn.
- Die oberste Funktionsebene (alle FUNC ohne Eltern-FUNC) zeigt 21 statt vier Einträge. Neben Grounding, Führung, Optimierung und Betrieb stehen 17 Blattfunktionen ohne Block.

## Zielbild
Der Systemknoten sagt, was das System für wen leistet. Use Cases sagen warum, die obersten Funktionen wie.
Text, vom Autor bestätigt: „graphcode führt Auftraggeber und Entwickler, Mensch oder KI, von der Absicht über ein geprüftes Modell zum getesteten Code.“

## Umfang
- Beschreibung von `SYS-graphcode` durch diesen Satz ersetzen, durchs Gate.
- Jede der 17 Funktionen dem passenden Block oder Unterblock zuordnen; die Breite je Ebene beachten (RD-04). `FUNC-agent-loop` gesondert beurteilen: Sie beschreibt den Agenten, nicht graphcode.
- Views neu erzeugen.
- Nicht gleichzeitig mit einem Strang, der dieselben Knoten ändert.

## Akzeptanz
- Kein Modellknoten nennt die Leitlinie als Quelle, außer in erledigten CRs.
- Die oberste Funktionsebene zeigt nur die vier Blöcke; jede Ausnahme ist begründet.
- Keine neuen Regelbefunde.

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
