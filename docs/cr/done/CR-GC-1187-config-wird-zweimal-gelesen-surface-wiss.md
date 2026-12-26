# CR-GC-1187: Config wird zweimal gelesen: surface/wissensdatei.ts:35 neben kernel/config.ts:170, Grenzfall config-nachziehen.ts:72/110 (CR-GC-1173)

**Erstellt:** 2026-12-24
**Item:** bok/items/ITEM-2026-2082.json

**Verworfen 2026-12-26:** Altbestand, Entscheidung des Autors 25.12./26.12. Der zweite Leser der Config ist Bestand. Kein Teil dieses CR ist gebaut (geprüft auf master 5dc9dc92). Bei Bedarf wird neu geschnitten.

---

## Befund
`graphcode.config.jsonc` wird zweimal gelesen: `src/surface/wissensdatei.ts:35` liest selbst neben `src/kernel/config.ts:170`
(`loadGraphcodeConfig`); `src/surface/config-nachziehen.ts:72/110` ist ein Grenzfall (schreibt die Datei). Gefunden in CR-GC-1173; die
Engstelle „Config lesen" erlaubt den zweiten Leser.

## Ziel
wissensdatei.ts liest die Config über `loadGraphcodeConfig`; für config-nachziehen.ts entscheidet der Bau mit Grund, ob Schreiben eine zweite
Auslegung ist. Die Erlaubt-Liste der Engstelle schrumpft.

## Abnahme
1. Die Engstelle „Config lesen" führt wissensdatei.ts nicht mehr als erlaubt, Test grün.
2. Verhalten von wissensdatei unverändert (FAQ verhaltensgleichheit), je geänderter Testdatei rot gesehen.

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
