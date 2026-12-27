# CR-GC-1199: se-umbau: Satz zur abgeschafften Lane code durch den heutigen Weg ersetzen

**Erstellt:** 2026-12-27

---

## Befund

`.claude/commands/se-umbau.md:76` sagt: „Hat der Arbeitsbaum keinen Store (Lane code) und scheitert der Zug daran, melde es dem Autor". Lanes gibt es seit
2026-12-05 nicht mehr; jeder Arbeitsordner hat seinen eigenen Store (CR-GC-1097, FAQ modell-zug-wann Variante 6). Der Satz lässt einen Agenten anhalten, wo er
nur den Host starten muss. Gefunden bei der Gegenprüfung der FAQ am 2026-12-27.

## Ziel

Der Skill nennt den heutigen Weg: Der Modell-Zug läuft im eigenen Arbeitsordner, ein fehlender Host wird gestartet, der Zug nicht vertagt.

## Umfang

`.claude/commands/se-umbau.md`: der eine Satz, Version 8 → 9. Kein Modell-Knoten ändert sich.

## Abnahme

- Kein Skill nennt noch „Lane code" (Suche in `.claude/commands` leer).
- `npm run verify:code` grün.

## Nicht in diesem CR

- Auslieferung: geht mit dem nächsten Zug.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| keine | keine | Der CR gleicht den Skill an CR-GC-1097 an. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Kein neuer Test:** Es ändert sich ein Satz Anleitung, kein Verhalten; die Suche nach „Lane code“ in `.claude/commands` ist leer.
- **Nicht vertagen statt melden:** Der Autor hat festgelegt, dass ein fehlender Host gestartet wird und kein Zug liegen bleibt.

---

## Umfang laut `graph_impact`

Kein Modell-Knoten trägt den Satz; der CR-Knoten trägt keine Kante auf einen Umfang.
