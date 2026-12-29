# CR-GC-1207: "Leitlinie §2 Geltungsbereich ergänzen: Implementiert wird heute nur Code, weitere Domain Renderer müssen integrierbar sein"

**Erstellt:** 2026-12-29
**Item:** bok/items/ITEM-2026-2117.json

---

Konzept: `bok/docs/konzept/blackboxx.md` (§4 Punkt 8).
Freigabe: Der Autor hat diese Änderung der Leitlinie am 29.12.2026 im Concept Talk ausdrücklich beauftragt, mit dem Wortlaut unten.

## Befund
Leitlinie §2, Absatz „Geltungsbereich“, sagt: „**Implementiert** wird nur Code.“ Die Forderung des Autors, weitere Domain Renderer
(z. B. Schaltplan, CAD) integrieren zu können, steht dort nicht. Der Satz liest sich wie ein Ausschluss.

## Zielbild
Der Satz lautet: „**Implementiert** wird heute nur Code; weitere Domain Renderer müssen integrierbar sein.“

## Umfang
- `docs/graphcode_leitlinie.md`, §2, genau dieser eine Satz.
- Den Systemknoten `SYS-graphcode` nur prüfen: Er trägt laut Leitlinie nur den Verweis und braucht dann keine Änderung.

## Akzeptanz
- Der Satz steht wörtlich so in §2, sonst ist an der Leitlinie nichts geändert.
- Tests, die den Text der Leitlinie lesen, sind grün.

## Nicht im Umfang
Ein Domain Renderer wird nicht gebaut, und es entsteht kein neues Element im Modell.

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
