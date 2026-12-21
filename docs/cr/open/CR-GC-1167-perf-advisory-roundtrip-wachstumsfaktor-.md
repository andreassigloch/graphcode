# CR-GC-1167: perf.advisory-roundtrip: Wachstumsfaktor 2,66 bis 2,83 bei Schranke 3, Ausreisser 3,99 im Release-Lauf 2026-11-02, Einzelwert aus 3 Runden ist zu schmal

**Erstellt:** 2026-12-21
**Item:** bok/items/ITEM-2026-1175.json

---

## Befund

Fundstelle am Code geprüft 2026-12-21 (graphcode `ffe61746`, Bug-Urteil am Code):
- `tests/perf.advisory-roundtrip.spike.test.ts:230` misst je Größe 3 Runden; `report` (`:183-195`) nimmt deren Median, ohne
  Aufwärmrunde. Der Wachstumsfaktor ist der Quotient zweier solcher Mediane.
- Schranke `MAX_GROWTH_FACTOR = 3.0` (`:76`), geprüft `:248`.
- Gemessen: 2,66 bis 2,83 (Item, 2026-11-02), Ausreißer 3,99 im Release-Lauf; CR-GC-926 (Z. 61): 3,42 und 3,12 rot, 2,56 grün am
  selben Stand. Die Streuung des Messverfahrens ist größer als der Abstand zur Schranke.

## Ziel

Der Faktor wird aus genug Runden gemessen, dass derselbe Stand bei wiederholtem Lauf dasselbe Urteil gibt: eine verworfene
Aufwärmrunde je Größe, dann der Median aus mehr Runden (Zahl im Bau aus der Streuung bestimmt und im Test begründet).
**Die Schranke 3,0 bleibt** (FAQ `nicht-lockern`). Liegt der stabile Median über 3,0, ist das ein Befund an der Engine mit eigenem
Item, kein Grund, die Schranke zu heben.

## Umfang

1. `tests/perf.advisory-roundtrip.spike.test.ts:220-250`: Aufwärmrunde, Rundenzahl, Begründung im Kopfkommentar; Zeitbudget
   des Tests (`240_000`) auf den neuen Lauf prüfen.

## Abnahme

- Vorher (rot): `npx vitest run tests/perf.advisory-roundtrip.spike.test.ts` zehnmal hintereinander am heutigen Stand; die Werte
  in den CR. **Vor dem Bau rot**: mindestens ein Lauf über 3,0 (nach CR-GC-926 zwei von drei).
- Nachher: dieselben zehn Läufe, alle mit demselben Urteil; Spannweite der Faktoren in den CR.
- Ist das Urteil nachher in allen zehn Läufen rot: Item an der Engine, Test bleibt rot (FAQ `nicht-lockern`, Punkt 6 sinngemäß).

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
