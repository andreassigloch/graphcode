# CR-GC-1157: se-bau: Koordinator nie als Unteragent, Tests nach einem Schritt, Umsetzer hält bei 120 Zügen an

**Erstellt:** 2026-12-18
Gespräch in aise-bok 2026-12-18: Unteragenten günstiger machen

---

## Befund

- Messung in aise-bok am 2026-12-18 über 322 Unteragenten der Familie seit 2026-11-30 (Protokolle `~/.claude/projects/*/<Sitzung>/subagents/`, CR-AB-083): Die Kosten eines Unteragenten wachsen mit seiner Länge, weil jeder Zug den ganzen Verlauf neu liest. Agenten mit 150 Zügen und mehr (19) verbrauchen 38 % der Eingabe-Tokens aller Unteragenten, mit 80 bis 150 Zügen (71) weitere 34 %; unter 40 Zügen (122) nur 6 %.
- Vier der sieben teuersten Unteragenten sind Koordinatoren, die selbst als Unteragent liefen (98 bis 114 Mio. Eingabe-Tokens, 260 bis 418 Züge; Stränge „SysML“, „Automat“). se-bau Zeile 17 nennt den Koordinator „Sitzung des Strangs“, sagt aber nicht, dass er nie als Unteragent läuft.
- Umsetzer fahren die Tests nach fast jeder Änderung: im Mittel 7,6 Testläufe je Unteragent; der teuerste (283 Mio. Eingabe-Tokens, 641 Züge) fuhr 112 Testläufe, davon 3 rot. se-bau Umsetzer Punkt 7 sagt nur, welche Dateien vor einem Testlauf, nicht wann.
- **Korrektur 2026-12-18 (Messung CR-AB-084, aise-bok):** Die Zahlen oben zählen jede Protokollzeile als Zug und als Verbrauch; eine Nachricht steht oft über mehrere Zeilen. Je Nachricht einmal gezählt (296 Unteragenten seit 2026-11-30): mehr als 120 Züge 8 Agenten mit 28 % der Eingabe-Tokens, 80 bis 120 Züge 13 Agenten mit 13 %, unter 40 Züge 194 Agenten mit 21 %; der teuerste 345 Züge und 155 Mio. Tokens. Die Testläufe (je Aufruf gezählt) und der Befund zu den Koordinatoren bleiben. Der Satz in se-bau nennt seit Version 22 die korrigierte Zahl.
- Kein Satz begrenzt die Länge eines Umsetzers. Dateipfade im Auftrag senken die Aufrufe nicht (56 gegen 58 je Bau-Agent).

## Ziel

- Der Koordinator läuft nie als Unteragent; er bleibt die Sitzung des Strangs und startet je CR einen frischen Agenten.
- Der Umsetzer fährt die Testauswahl, wenn ein Schritt fertig ist; einen grünen Lauf ohne Änderung dazwischen wiederholt er nicht; die volle Suite läuft einmal vor der Übergabe.
- Erreicht ein Umsetzer 120 Züge, hält er an und übergibt den Stand; der Koordinator gibt den Rest als neuen Auftrag an einen frischen Agenten.

## Umfang

- `.claude/commands/se-bau.md`: drei Sätze (Koordinator Punkt 2, Umsetzer Punkt 7, neuer Umsetzer-Satz zur Obergrenze), Version 20 → 21.
- `tests/skill-bau.test.ts`: die drei Sätze und die Version.
- Modell: Kante des CR auf FUNC-se-bau.

## Abnahme

- `tests/skill-bau.test.ts` mit den drei Sätzen, vor der Änderung rot gesehen.
- Die Tests, die `graph_tests` für die geänderten Dateien nennt, sind grün.
- Die Wirkung misst aise-bok (Werkzeugbericht: Unteragenten mit über 80 Zügen und ihr Anteil an den Tokens je Woche); Ziel: der Anteil der Unteragenten mit 150 Zügen und mehr sinkt.

- **Nachtrag 2026-12-18 (Gegenprüfung):** Die Grenze zählt seit se-bau Version 23 „Antworten“ statt „Züge“: „Zug“ heißt in se-bau schon der Schreibzug am Modell und der Zug einer Auslieferung. Eine Antwort zählt einmal, auch mit mehreren Werkzeugaufrufen; so zählt auch die Messung (CR-AB-084). Der Halt bei 120 Antworten übergibt die drei Absätze aus Punkt 8, ohne volle Suite. Die Wirkung misst aise-bok mit „über 80“ und „über 120 Antworten“ (CR-AB-084), nicht mit „150 und mehr“.

## Nicht in diesem CR

- Auslieferung des Skills an die Familie (Release): nur nach Freigabe des Autors am Abend.
- Die Messung in aise-bok: eigener CR dort.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wie werden Unteragenten im Bau günstiger? | Der Koordinator läuft nie als Unteragent; der Umsetzer fährt Tests nach einem Schritt, nicht nach jeder Änderung, und wiederholt keinen grünen Lauf ohne Änderung; bei 120 Zügen hält der Umsetzer an, übergibt den Stand, und ein frischer Agent baut den Rest. | Die Kosten eines Unteragenten wachsen mit seiner Länge; 90 Agenten mit 80 und mehr Zügen trugen 72 % der Tokens; Dateipfade im Auftrag senkten die Aufrufe nicht (Entscheidung des Autors in aise-bok, 2026-12-18). |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Die Sätze stehen in Koordinator Punkt 2, im Einleitungsabsatz des Umsetzers und in Umsetzer Punkt 7; kein neunter Punkt, weil `tests/skill-bau.test.ts` die acht Punkte des Umsetzers prüft.
- Gebaut aus einer Sitzung in aise-bok, deren Graph-Werkzeuge am Modell von aise-bok hängen: Die Kante `CR-GC-1157 -relation-> FUNC-se-bau` ist nicht geschrieben. graphcode hat keinen CLI-Weg für `graph_mutate`, und ein zweiter Schreiber auf den Store ist verboten. Die nächste Sitzung in graphcode schreibt sie.
- Tests: `tests/skill-bau.test.ts` vor der Änderung rot (4 Fälle), danach 43 von 43 grün; die Testdatei mit `npm run verify:model:messen` gemessen. `npm run verify:code`: 885 von 886 grün; der rote war `verify-model.completeness` (Testdatei noch nicht gemessen), nach der Messung grün. Weitere Tests, die Skilltexte lesen (14 Dateien), grün.
- Nicht ausgeliefert: Der Skill geht mit dem nächsten Release an die Familie, nach Freigabe des Autors.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2067, Tiefe 1, Wurzeln: `FUNC-se-bau`._

Reichweite: 3 Elemente (FLOW 1, FUNC 2); Blackbox-Rand 2, nicht geoeffnet.

Dateien (realRef, 1):
- .claude/commands/se-bau.md

Tests (`graph_tests`, 4):
- tests/skill-bau-entscheidungen.test.ts
- tests/skill-bau-stopp-nach-rang.test.ts
- tests/skill-bau.test.ts
- tests/vertrag/SCHEMA-skill-text.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
