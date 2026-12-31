# CR-GC-1234: Bau: Das Gate nennt durchgelassene Fehler und rechnet Züge auf einer Kopie

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Teil von CR-GC-1221 (Altbestand richten). Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12, §10.

## Befund

`blocktAmGate` wird im SysML-Import ein zweites Mal gerechnet, `gateViolations` im Verlauf, `applyCommands` und `cloneGraph` in der Ablage der Sicht. Jede geht ohne Vertrag über die Modulgrenze.

## Ziel

Das Gate gibt die Auskunft in seiner Antwort; das Anwenden auf eine Kopie ist eine Funktion mit Vertrag.

## Umfang

Gate-Antwort nennt durchgelassene Fehler; Verlauf nutzt die vorhandene Regelauswertung; `applyCommands` und `cloneGraph` werden eine Funktion.

## Abnahme

RC-13 nennt keine der vier Funktionen. Es gibt genau eine Stelle, die entscheidet, ob ein Fehler am Gate blockt.

## Nicht in diesem CR

Umlagern bestehender Funktionen zwischen Blöcken (ITEM-2026-2130, eigener Schritt). Neue Regeln oder Elementtypen. Veröffentlichung.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/strang/altbestand/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
