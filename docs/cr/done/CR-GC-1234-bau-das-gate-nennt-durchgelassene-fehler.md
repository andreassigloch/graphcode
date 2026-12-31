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

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Kopieren und Anwenden ist eine Funktion mit Vertrag (FUNC-zug-entwurf). Gate und Sicht-Ablage nutzen sie; der übergebene Graph bleibt unberührt.
- Ob ein Fehler einen Zug aufhält, entscheidet nur noch das Gate. Der SysML-Import liest es aus der Antwort und rechnet nicht nach.
- FUNC-evaluate-rules hängt jetzt an dem Regellauf des Gates, dem Aufruf, den Gate und Verlauf teilen.
- Der Vertrag wird bei jedem Entwurf geprüft. Das kostet bei 2780 Knoten rund 3 ms statt 0,2 ms je Zug.
- Zwei Flüsse der Sicht-Ablage tragen den Aufrufort als Nachweis, weil der Weg dorthin länger ist als die drei Aufrufe, die RC-12 absucht.
- Die Typbindung kann bei FUNC-evaluate-rules die Richtung nicht bestimmen und führt sie als „nicht prüfbar“.

---

## Umfang laut `graph_impact`

- Neu: FUNC-zug-entwurf (REQ-zug-entwurf-auf-kopie, TEST-zug-entwurf), SCHEMA-zug-entwurf-anfrage, SCHEMA-zug-entwurf, vier Flüsse.
- Angepasst: Anker von FUNC-evaluate-rules.
- RC-13: 27 vorher, 23 nachher. RC-12: 0.
