# CR-GC-1192: Kontextgrenze 200 k statt 150 k: Hook warn-context-size (CR-GC-1139, .claude/settings.json), REQ-sitzung-einstieg und GRAPHCODE.md auf einen Wert — Entscheidung des Autors 25.12.

**Erstellt:** 2026-12-25
**Item:** bok/items/ITEM-2026-2090.json

---

Befund: `warn-context-size.sh` (CR-GC-1139) warnt ab 150000 Token; `REQ-sitzung-einstieg` und `GRAPHCODE.md` nennen „rund 150 k".

Zielbild (Entscheidung des Autors 25.12.): Die Grenze ist 200 k.
1. Erstes Argument des Hook-Befehls in `.claude/settings.json`: 200000 (der Wert steht weiter genau einmal).
2. `REQ-sitzung-einstieg` und die Vorlage von `GRAPHCODE.md` nennen 200 k; ein Wert für dieselbe Regel.
3. Ausrollen an die Konsumenten mit dem nächsten Release (nur bei Bedarf, kein eigener Zug).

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
