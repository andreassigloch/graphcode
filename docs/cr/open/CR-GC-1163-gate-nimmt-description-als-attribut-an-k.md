# CR-GC-1163: Gate nimmt 'description' als Attribut an: Knoten bleibt ohne Beschreibung (Smoke Claude Code + qwen, 2026-09-28) — reservieren wie __name

**Erstellt:** 2026-12-21
**Item:** bok/items/ITEM-2026-646.json

---

## Befund

Fundstelle am Code geprüft 2026-12-21 (graphcode `9de5a5cc`, Bug-Urteil am Code):
- `src/kernel/format-e-commands.ts:108-114` (`attributeTeilen`) hebt nur `__name` heraus und verwirft `__`-Schlüssel. Ein Agent,
  der `@description …` schreibt, bekommt ein Attribut `description`; `:128` setzt die Beschreibung des Knotens nur aus der Inline-Form
  (`op.description`), sie bleibt leer. Gemessen im Smoke 2026-09-28 (Claude Code und qwen); der Gate meldet nichts.

## Ziel

`description` ist im Format-E ein reservierter Schlüssel wie `__name`: `@description …` setzt die Beschreibung des Knotens, beim
Anlegen und beim Ändern (`~`), und wird nie ein Attribut. Stehen Inline-Beschreibung und `@description` beide da, weist der Gate
den Zug mit uid und beiden Werten ab, statt einen still zu wählen.

## Umfang

1. `src/kernel/format-e-commands.ts:108-140`: `attributeTeilen` liefert `description`; Anlegen und Ändern übernehmen sie.
2. `tests/format-e.description-reserviert.test.ts`: neu (Abnahme).

## Abnahme

- `tests/format-e.description-reserviert.test.ts`, „CR-GC-1163 — @description setzt die Beschreibung“: Zug
  `+ REQ-x|` mit `@__name X` und `@description Text` durch den Gate. Erwartet: `description` des Knotens = „Text“, kein Attribut
  `description`. **Vor dem Bau rot**: heute ist die Beschreibung leer und das Attribut gesetzt.
- Fälle im selben Test: `~ REQ-x` mit `@description Neu` ändert die Beschreibung; Inline und `@description` zusammen werden abgewiesen.
- `npm test` grün (Vorbestand nach FAQ `roter-test-vorbestand`).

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
