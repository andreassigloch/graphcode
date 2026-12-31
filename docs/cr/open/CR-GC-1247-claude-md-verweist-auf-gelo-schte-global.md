# CR-GC-1247: CLAUDE.md verweist auf gelöschte globale Anweisungen und eine fehlende GRAPHCODE.md; CR-GC-1207 ist überholt

**Erstellt:** 2026-12-31
**Item:** bok/items/ITEM-2026-2141.json

---

Konzept: `bok/docs/konzept/zwiebelschalen-wissensquellen.md`, Abschnitt 7 (Nr. 4, 5, 7). Freigabe des Autors: 31.12.2026.

## Befund
- `CLAUDE.md` nennt „the user's global instructions“; die globale CLAUDE.md ist gelöscht.
- `CLAUDE.md` verlangt, `GRAPHCODE.md` beim ersten Werkzeugaufruf zu lesen. Im Paket-Repo gibt es die Datei nicht.
- CR-GC-1207 (offen) will die Leitlinie in graphcode ändern. Sie liegt seit 30.12.2026 in graphanalyze und ist dort nur vom Autor zu ändern.

## Zielbild
Jeder Verweis in der CLAUDE.md führt zu einer vorhandenen Datei.

## Umfang
- Den Halbsatz zu den globalen Anweisungen streichen.
- Den Verweis auf `GRAPHCODE.md` so lösen, dass er auch in diesem Repo ein Ziel hat.
- CR-GC-1207 als überholt schließen. Seine Aussage bleibt gültig (heute wird nur Code implementiert, weitere Domain Renderer müssen integrierbar sein) und steht in `bok/docs/konzept/blackboxx.md`.

## Nicht im Umfang
Der Umbau der CLAUDE.md in Bausteine (Konzept 3.4). Er wartet auf Spike 1 und den Test zum FAQ-Index.

## Akzeptanz
Kein Verweis der CLAUDE.md läuft ins Leere; CR-GC-1207 ist geschlossen, ohne dass die Leitlinie geändert wurde.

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
