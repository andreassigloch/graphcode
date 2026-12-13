# CR-GC-1139: Hook meldet die Kontextgroesse der Sitzung ueber der Grenze

**Erstellt:** 2026-12-13
Auftrag des Autors am 2026-12-13 nach der Auswertung der Sitzungsprotokolle

---

## Befund

Auswertung der 367 Sitzungsprotokolle vom 2026-10-16 bis 2026-12-13: 61 % der Kosten sind Cache-Lesen, weil jeder Zug den ganzen Kontext neu liest. Die Hälfte der Kosten liegt in Zügen mit mehr als 200 k Kontext; 33 von 69 Hauptsitzungen überschreiten diese Marke, die längste lief 1.830 Züge bis 658 k. `GRAPHCODE.md` nennt die Regel „neue Sitzung ab rund 150 k Kontext" (`REQ-sitzung-einstieg`). Niemand sieht während der Arbeit, wann die Marke fällt.

## Ziel

Nutzer und Agent erfahren bei jedem Prompt, dass der Kontext der Sitzung über der Grenze liegt, und was dann zu tun ist.

## Umfang

1. Neuer UserPromptSubmit-Hook `.claude/hooks/warn-context-size.sh`.
2. Die Grenze steht genau einmal: als erstes Argument des Hook-Befehls in `.claude/settings.json`, Wert 150000 Token. Das Skript trägt keinen eigenen Wert.
3. Der Hook liest aus dem Sitzungsprotokoll (`transcript_path`) den Kontext der letzten Modellantwort der Hauptsitzung: Eingabe, Cache-Lesen und Cache-Schreiben.
4. Liegt der Kontext über der Grenze, gibt der Hook eine Meldung an den Nutzer (`systemMessage`) und denselben Satz an den Agenten (`additionalContext`): Kontext, Grenze, laufenden CR abschließen, neue Sitzung beginnen.
5. Der Hook blockiert nie. Fehlt das Protokoll oder trägt es keine Antwort, endet er ohne Ausgabe. Fehlt die Grenze, meldet er das in einem Satz.
6. `CLAUDE.md` nennt den Hook.
7. Modell: ein TEST mit `testRefs` an `REQ-sitzung-einstieg`.

## Abnahme

1. Der Test fährt das echte Hook-Skript mit einem Protokoll aus Zeilen im Format von Claude Code: über der Grenze die Meldung mit beiden Zahlen, darunter keine Ausgabe, immer Exit 0.
2. Es zählt die letzte Antwort der Hauptsitzung: Eine frühere größere Antwort und die Antwort eines Subagenten lösen nichts aus; eine abgerissene letzte Zeile stört nicht.
3. Der Hook ist für `UserPromptSubmit` mit der Grenze als Argument registriert und geht mit dem Scaffold zum Consumer.

## Nicht in diesem CR

- Ein Abbruch der Sitzung an der Grenze.
- Die Zahl der Einzelaufrufe je Zug.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wo steht ein einstellbarer Wert eines Hook-Skripts? | Als Argument des Hook-Befehls in `.claude/settings.json`, genau einmal. Das Skript trägt keinen eigenen Wert und meldet eine fehlende Angabe in einem Satz. | `HarnessConfig` liegt in `@sigloch/contracts`; ein Feld dort wäre eine Änderung der Familie. `inject-knowledge.sh` bekommt seinen Pfad schon auf diesem Weg (CR-GC-936). |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Grenze 150000 statt der im Auftrag genannten 200000. Grund: `REQ-sitzung-einstieg` und `GRAPHCODE.md` nennen schon „rund 150 k"; zwei Werte für dieselbe Regel wären ein Widerspruch. Der Wert steht in einer Zeile in `.claude/settings.json`.
- Der Hook meldet und blockiert nicht. Grund: FAQ `hook-blockiert-nicht`; ein Abbruch mitten im CR kostet mehr als er spart.
- Kein neuer REQ: Der TEST `TEST-warn-context-size` hängt an `REQ-sitzung-einstieg`. Grund: Der Hook macht die Marke dieser Anforderung sichtbar.
- `GRAPHCODE.md` nennt den Hook nicht. Grund: Der Text hat laut `tests/vorspann.test.ts` keinen Platz mehr; die Meldung des Hooks nennt die Regel selbst.
- Stand der Spur: 93 von 431 Testdateien, alle grün.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 1990, Tiefe 1, Wurzeln: `REQ-sitzung-einstieg`._

Reichweite: 0 Elemente (); Blackbox-Rand 0, nicht geoeffnet.

Dateien (realRef, 0):
- (keine)

Tests (`graph_tests`, 1):
- tests/sitzung-kpi.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
