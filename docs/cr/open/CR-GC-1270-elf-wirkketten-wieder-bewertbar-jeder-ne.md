# CR-GC-1270: Elf Wirkketten wieder bewertbar, jeder neue Fluss mit Codebeleg (T-O1)

**Erstellt:** 2027-01-02

---

## Befund

Elf von 46 Wirkketten des eigenen Modells sind nicht bewertbar, alle mit dem Grund `loose-member` (`graph_metrics`, 2027-01-02): FCHAIN-advisory-roundtrip, -apply-gate, -grammar-query, -host-start, -impact-testing, -recall, -repo-lifecycle, -schlupf-aus-ci, -snapshot-freshness, -steering-loop, -testauswahl-pruefen. Am Stand 65c4a1be (31.12.) waren es 44 von 44. Der Verlust entstand zwischen CR-GC-1251 und CR-GC-1261; welcher Commit es war, ist nicht bestimmt. T-O1 fiel dadurch von 81 % auf 71 %.

## Ziel

Jedes Glied der elf Ketten hängt über einen Fluss, den der Code belegt, oder gehört nicht mehr zur Kette.

## Umfang

- Zuerst den Commit bestimmen, der die Ketten geöffnet hat, und das lose Glied je Kette nennen.
- Danach je Kette ein Modellzug: Fluss mit Codebeleg ergänzen oder Glied herausnehmen. Kein Fluss nur für den Zusammenhang (FAQ `fluss-nur-mit-codebeleg`).
- Mit dem Strang Blackboxx abstimmen, er ändert dieselben Ketten.

## Abnahme

- [ ] `graph_metrics` nennt keine der elf Ketten mehr als nicht bewertbar.
- [ ] Je neuem Fluss steht Datei und Symbol im CR.
- [ ] `rules_get_violations`: 0 Fehler, keine neue Warnung RC-12 oder RC-13.

## Nicht in diesem CR

- Die Schwelle 90 % über zehn Repos: Die Lücken der anderen tragen ITEM-2026-1945, -1946, -1948 und -2020.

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
