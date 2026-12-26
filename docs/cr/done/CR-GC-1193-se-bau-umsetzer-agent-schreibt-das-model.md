# CR-GC-1193: se-bau: Umsetzer-Agent schreibt das Modell im eigenen Arbeitsordner selbst (erst dryRun, dann echt), Koordinator prüft Fehlerzahl und hängt ein; Agent schreibt vollen Bericht in eine Datei und meldet höchstens 10 Zeilen — Entscheidung des Autors 25.12.

**Erstellt:** 2026-12-25
**Item:** bok/items/ITEM-2026-2091.json

---

Befund: Nach `se-bau` schreibt nur der Koordinator das Modell; jeder Bau-CR wartet auf einen Modell-Zug des Koordinators, und die Berichte der Agenten füllen seinen Kontext.

Zielbild (Entscheidung des Autors 25.12.):
1. Der Umsetzer-Agent schreibt das Modell in seinem eigenen Arbeitsordner selbst: erst `dryRun`, dann echt, durchs Gate.
2. Der Koordinator prüft die Fehlerzahl (darf gegenüber dem Hauptzweig nicht steigen) und hängt ein.
3. Der Agent schreibt den vollen Bericht in eine Datei und meldet dem Koordinator höchstens 10 Zeilen (Ergebnis, Datei des Berichts, offene Punkte).
4. `se-bau` (Koordinator- und Umsetzer-Teil) wird entsprechend geändert; FAQ-Pflege im aise-bok-Chat.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wer schreibt das Modell zu einem CR? | Der Umsetzer-Agent in seinem Arbeitsordner, erst Trockenlauf, dann echt, samt Export und Commit. Der Koordinator prüft die Fehlerzahl gegen den Hauptzweig und hängt ein. | Der Koordinator war der Engpass (Analyse 23. bis 26.12.). |
| Wie berichtet ein Umsetzer? | Voller Bericht in eine Datei, Meldung höchstens 10 Zeilen. | Berichte füllten den Kontext des Koordinators. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Umsetzer Punkt 7 trägt jetzt das Modell-Schreiben samt Vertragstest-Regeln (bisher Koordinator Punkt 3 und 7), der alte Punkt „Schreibe nicht am Modell“ entfällt; die Zahl der acht Umsetzer-Punkte bleibt, damit die Tests und der 120-Antworten-Satz („Punkt 8“) stehen. Grund: eine Stelle je Regel.
- Die Testlauf-Sätze (graph_tests vor dem Lauf, volle Suite einmal) wanderten von Punkt 7 in Punkt 6, weil Punkt 7 nun das Modell trägt.
- Koordinator Punkt 6: den Eintrag einer `detail`-Annahme in „Im Bau entschieden“ macht jetzt der Umsetzer (Auftrag: der Umsetzer trägt den Abschnitt selbst ein).
- „Du hängst nur ein, wenn `rules_get_violations` keinen Fehler meldet“ wurde zu „Fehlerzahl nicht über der des Hauptzweigs“ (Zielbild Punkt 2).
- Gekürzt, ohne Regel zu verlieren: Belegzahlen (17 von 20 Rückfragen, 8 von 296 Unteragenten, 44 von 48 Schemafehlern nur noch knapp) und ein Erläuterungssatz; Skill 15864 statt 15902 Bytes.
- Das Modell dieses CR (REQ/TEST-Texte, Bindung der zwei neuen Testdateien) schreibt auf Weisung des Koordinators noch der Koordinator; Vorschläge stehen im Bericht.

- Koordinator: Der Umsetzer ruft `graph_export` und committet Snapshot, Code, Test und CR-Datei im eigenen Arbeitsordner; der Koordinator fasst beim Einhängen zu einem Commit zusammen.

- Koordinator: `graphcode merge` spielt ab der Version vor dem ersten Zug des CR nach, nicht ab 0. Beim Einhängen dieses CR hatte 0 im wiederverwendeten Arbeitsordner 131 alte Züge nachgespielt; der Stand wurde verworfen und richtig wiederholt.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
