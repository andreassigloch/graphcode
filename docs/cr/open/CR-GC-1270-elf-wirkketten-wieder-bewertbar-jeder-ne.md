# CR-GC-1270: Elf Wirkketten wieder bewertbar, jeder neue Fluss mit Codebeleg (T-O1)

**Erstellt:** 2027-01-02

---

## Befund

Elf von 46 Wirkketten des eigenen Modells sind nicht bewertbar, alle mit dem Grund `loose-member` (`graph_metrics`, 2027-01-02, graphVersion 2718). Geöffnet hat sie CR-GC-1259: Bis e52cf809 gab es 0 lose Ketten, ab a7a544df 11 (je Commit nachgerechnet vom Koordinator). Lose Glieder sind ausschließlich vier Funktionen ohne Eingang (R-31):

| Funktion | Code | Ketten (FCHAIN-) |
|---|---|---|
| FUNC-arbeitsbereich | `src/kernel/workspace.ts#arbeitsbereich` | apply-gate, host-start, recall, repo-lifecycle, snapshot-freshness |
| FUNC-startwerte | `src/kernel/config.ts#startwerte` | advisory-roundtrip, host-start, repo-lifecycle |
| FUNC-abnehmbare-regeln | `src/kernel/measure/focus-set.ts#abnehmbareRegeln` | grammar-query, steering-loop |
| FUNC-manuell-werkzeug | `src/kernel/measure/test-selection.ts#manuellWerkzeug` | impact-testing, schlupf-aus-ci, testauswahl-pruefen |

Alle vier sind Auskünfte ohne Parameter über feste Werte aus dem eigenen Modul oder aus `@sigloch/contracts`. Der Code hat keinen Eingang, den ein Fluss belegen könnte. CR-GC-1259 ließ R-31 dort bewusst stehen.

## Ziel

Jedes Glied der elf Ketten hängt über einen Fluss, den der Code belegt, oder gehört nicht mehr zur Kette.

## Umfang

- Ein Fluss scheidet aus: Keine der vier Funktionen hat einen Eingang im Code.
- Varianten im Trockenlauf (`graph_mutate`, `dryRun`, graphVersion 2718); Stand vorher 35 von 46 bewertbar, R-31 4, R-30 0, R-21 0:

| Variante | Nicht bewertbar (von den 11) | Neue Warnungen | R-31 |
|---|---|---|---|
| Vier Funktionen aus allen Ketten (13 compose-Kanten) | 0 | R-30 4 | 4 |
| Jede Funktion bleibt in genau einer Kette (6 Wahlen) | 3 | R-21 12 bis 13 | 4 |
| Nur arbeitsbereich aus ihren Ketten | 8 | R-30 1 | 4 |
| Nur startwerte | 10 | R-30 1 | 4 |
| Nur abnehmbare-regeln | 9 | R-30 1 | 4 |
| Nur manuell-werkzeug | 8 | R-30 1 | 4 |
| arbeitsbereich und startwerte | 5 | R-30 2 | 4 |

- Keine Variante kommt ohne neue Warnung aus. Deshalb ist nichts ins Modell geschrieben; die Richtung ist offen (Vorlage beim Koordinator).
- Mit dem Strang Blackboxx abstimmen, er ändert dieselben Ketten (übernimmt der Koordinator).

## Abnahme

- [ ] `graph_metrics` nennt keine der elf Ketten mehr als nicht bewertbar.
- [ ] Je neuem Fluss steht Datei und Symbol im CR.
- [ ] `rules_get_violations`: 0 Fehler, keine neue Warnung RC-12 oder RC-13.

## Nicht in diesem CR

- Die Schwelle 90 % über zehn Repos: Die Lücken der anderen tragen ITEM-2026-1945, -1946, -1948 und -2020.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Kein Modellzug und kein neuer Parameter: Jede Variante tauscht die nicht bewertbaren Ketten gegen Warnungen.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
