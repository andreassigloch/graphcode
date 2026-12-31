# CR-GC-1218: Spike Blackboxx S4 – Hat Code ohne Modellknoten (Typen, Konstanten, Hilfsfunktionen) einen Platz in einer bestehenden Box oder einem bestehenden Vertrag, oder fehlt ein Element?

**Erstellt:** 2026-12-30
**Item:** bok/items/ITEM-2026-2119.json

---

Konzept: `bok/docs/konzept/blackboxx.md` (§4, §6, §9). Spike, ändert kein Produkt. Der Auftraggeber hat die Durchführung am 30.12.2026
im Concept Talk beauftragt. Der Lauf findet dort statt, nur lesend auf dem Arbeitsstand. Hier ist er nicht noch einmal zu bauen:
Das Ergebnis steht nach dem Lauf im Konzept unter §6, „Code ohne Modell“.

## Befund
- In 75 von 106 Änderungen an `src/` (20.11. bis 29.12.2026) war Code betroffen, den keine FUNC abdeckt: Typen, Konstanten, Hilfsdateien.
- Dieser Code kann nicht vom Modell abweichen, weil das Modell ihn nicht kennt. Er ist ein blinder Fleck, keine Divergenz.
- CR-GC-425 hat dieselbe Lücke schon für zwölf Dateien beschrieben: Eine FUNC je Hilfsdatei wäre Modell-Inflation.

## Frage
Lässt sich dieser Code vorhandenen Elementen (FUNC, SCHEMA, MOD) zuordnen? Ein neues Element nur, wenn das nachweislich nicht reicht.

## Umfang
- Alle Symbole der obersten Ebene in `src/`, Verweise über den TypeScript-Compiler aufgelöst, nicht per Textsuche.
- Je Symbol ohne eigene `realRef` genau eine Klasse:
  - A: nur von einer FUNC erreichbar, gehört in deren Box.
  - B: gehört zu genau einem Vertrag (SCHEMA oder FLOW).
  - C: von mehreren FUNC oder Verträgen desselben Moduls genutzt, gehört dem Modul.
  - D: über Modulgrenzen hinweg geteilt, braucht einen eigenen Knoten vorhandener Art (SCHEMA oder FUNC).
  - E: von keinem Modellknoten aus erreichbar.

## Akzeptanz
- Schwelle, festgelegt vor der ersten Zahl: Liegen mindestens 90 % der Symbole in A, B oder C, fehlt kein Element.
- Kontrolle: Ein bekannter privater Helfer landet in A, eine gebundene FUNC in keiner Klasse.
- Ergebnis: Zahlen je Klasse, Beispiele und die Empfehlung. Gebaut wird in diesem CR nichts.

## Abgrenzung
CR-GC-1205 fragt, welche Abweichung unbemerkt bleibt. CR-GC-1206 fragt nach Effekten. Dieser Spike fragt nur nach dem Platz des Codes.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| keine | | |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Ergebnis:** Klassen A bis C decken 75 % der 1.017 Symbole, Schwelle 90 % verfehlt. Zahlen, Beispiele und Empfehlung: `bok/docs/konzept/blackboxx.md` §6, „Code ohne Modell“.
- **Folgen haben eigene CRs:** CR-GC-1221 (erledigt) und CR-GC-1222 (offen).

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
