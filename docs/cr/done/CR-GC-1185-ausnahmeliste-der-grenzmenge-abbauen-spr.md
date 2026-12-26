# CR-GC-1185: Ausnahmeliste der Grenzmenge abbauen, Sprachelement als Ausnahme in T-V4

**Erstellt:** 2026-12-24
CR-GC-1175 (Folge-CR, Entscheidung des Autors 24.12.2026)

**Verworfen 2026-12-26:** Altbestand, Entscheidung des Autors 25.12./26.12. Die Ausnahmeliste gehört zum Bestand, ihr Abbau setzte CR-GC-1180 bis 1183 voraus, die mit verworfen sind. Kein Teil dieses CR ist gebaut (geprüft auf master 5dc9dc92). Bei Bedarf wird neu geschnitten.

---

## Befund

`scripts/grenzmenge-nicht-pflichtig.json` (CR-GC-1137) nimmt Abfragen, Teile und Fehlerklassen von der Pflichtmenge FUNC aus. Seit der
Entscheidung des Autors vom 24.12.2026 (CR-GC-1175) gilt das nicht mehr. Dazu kennt die Messung keine Ausnahme für Sprachelemente unter den
SCHEMA-Symbolen: `src/kernel/tool-contract.ts#CallableRegistry` (generischer Abbildungstyp ohne Laufzeitwert) zählt als fehlend.

## Ziel

Die Liste und ihr Schema `NichtPflichtigSchema` in `scripts/grenzmenge.mjs` entfallen. Die Messung nimmt nur noch Sprachelemente
(Typalias, generischer Hilfstyp ohne Laufzeitwert, feste Werte) und Bibliotheksfunktionen aus (Leitlinie §2). T-V4 meldet FUNC und SCHEMA zu
100 % gedeckt (Akzeptanz 1 von CR-GC-1175).

## Umfang

`scripts/grenzmenge.mjs`, `scripts/grenzmenge-nicht-pflichtig.json` (entfernen), `tests/grenzmenge.test.ts`, Verbraucher der Liste
(`scripts/messung.mjs`, `scripts/schlupf-aus-ci.mjs`), Leitlinie §2 und §9.3 (Satz zur Liste streichen). Vorher se-umbau (graph_impact,
Konsumenten-Sweep).

## Abnahme

1. `node scripts/grenzmenge.mjs`: FUNC und SCHEMA 100 %, `CallableRegistry` als Sprachelement ausgenommen.
2. `grep -rn grenzmenge-nicht-pflichtig scripts src tests docs/graphcode_leitlinie.md` leer.
3. Testspur grün; `tests/grenzmenge.test.ts` sieht einen Typalias als ausgenommen und eine Funktion ohne FUNC als fehlend (rot gesehen).

## Nicht in diesem CR

- Modellierung der Symbole (Teile A bis E, Interfaces): dieser CR startet, wenn sie eingehängt sind.
- FAQ `was-ins-modell-code` (Chat in aise-bok).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
