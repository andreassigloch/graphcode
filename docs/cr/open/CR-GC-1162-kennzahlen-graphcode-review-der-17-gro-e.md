# CR-GC-1162: Kennzahlen graphcode: Review der 17 Größen und Weg aus dem Messfeld zu Regel, Skill oder REQ

**Erstellt:** 2026-12-21
**Item:** bok/items/ITEM-2026-2062.json

---

## Befund

- `npm run messung` misst 17 Größen und schreibt `docs/messung/stand.md`, zuletzt am 20.12.2026. 5 sind nicht bestanden: T-E8 Werkzeuglatenz, T-V4 Kopplung Modell und Code, T-O1 Kettenkennzahlen, T-V2 Vertragsrand, T-E2 Whitebox-Kontext.
- Keine davon hat einen Abnehmer, keine wird ein Item.
- Die FAQ regelt den Anfang, nicht den Weg: Eine neue Kennzahl ist ein Messfeld (`zahl-zur-regel`); zur Regel oder Steuerdimension wird sie nur, wenn sie lokal, gerichtet und budgetiert ist; ohne Konsumenten wird sie gestrichen (`kennzahl-nur-mit-konsument`).
- Es fehlt, wer die Größen prüft und wohin eine Größe geht, die das Messfeld verlässt.

## Ziel

- Review mit dem Autor (Auftrag 21.12.2026): je Größe ein Urteil.
  - bleibt Messfeld, mit Konsument;
  - wird verortet: Regel (contracts), Skill, Steuerdimension, REQ mit TEST;
  - entfällt.
- Verlässt eine Größe das Messfeld, entsteht ein CR im Repo ihres Orts.
- Nach dem Review: Wie bringt die Messung eine nicht bestandene Größe auf die Stufe CR-Entwurf (Entdecker = Absteller)?

## Umfang

- `docs/messung/stand.md` (Spalte Urteil und Ort, wenn das Review sie braucht), diese Datei als Entscheidungs-CR.

## Abnahme

- Tabelle mit 17 Zeilen: Größe, Urteil, Ort, Konsument. Jede verortete Größe nennt ihren CR.
- Der Abschnitt „Entscheidungen“ trägt die Regel für den Weg aus dem Messfeld; der Nachtlauf in aise-bok zieht `zahl-zur-regel` nach.

## Vorschlag zum Review (27.12.2026, nicht entschieden)

Vorarbeit für das Review mit dem Autor. Werte aus `npm run messung` am Stand ec3c2956 (27.12.2026); T-V4 und T-E1 aus dem Hauptordner, weil der Lauf im abgehängten Arbeitsordner des Nachtlaufs beide falsch liest. Die Spalte „Urteil“ ist ein Vorschlag; „zu prüfen“ heißt: nicht nachgelesen.

| Größe | Wert 27.12. | Urteil (Vorschlag) | Ort | Konsument |
|---|---|---|---|---|
| T-M3 Steuern über die Historie | PDR zurückgefallen bei 82355a3 (CR-GC-1184); Befunde ohne Plan 287 → 97 | wird verortet | Skill `se-bau`, Koordinator: vor dem Einhängen neben der Fehlerzahl auch die Marken gegen den Hauptzweig prüfen | Koordinator. Frage an den Autor: Ist der Rückfall nach CR-GC-1184 gewollt? |
| G3 Steuerwert | 22,50 bei R-04 MOD-surface; BW-02 14, CR-01 15, MT-02 1, R-04 7, RD-04 11 | bleibt Messfeld | `graph_readiness.steer` | Treiber (hat schon einen Konsumenten) |
| G4 Testergebnis je Anforderung | 363 von 400 bestanden, 0 rot, 27 nie gelaufen | bleibt Messfeld | `graph_test_report` | Schreiber des CR |
| G5 Ketten bewertbar | 39 von 39 | entfällt als eigene Zeile | in T-O1 enthalten (dieselbe Rechnung, dort über 10 Graphen) | – |
| G6 Schlupf, bereinigt | 48 CRs der Spur CODE in Folge ohne Schlupf; letzter Schlupf CR-GC-1043 (01.12.) | bleibt Messfeld, bis der Autor entscheidet; Lücke schließen | `testauswahl.jsonl` | Autor: Wegfall des Volllaufs je CR, zusammen mit G9 und G13. Geprüft 27.12.: nichts kaputt, aber die Reihe hat Lücken. CR-GC-1161 bis 1171 (22.12.) ohne Testbericht, weil der Type-check in der CI rot war (behoben mit CR-GC-1197). 12 geprüfte CRs vom 23. bis 27.12. (darunter 1175, 1179, 1184, 1186, 1190, 1194, 1198, 1199) haben keine Zeile; vermutlich kein eigener CI-Lauf wegen gebündeltem Push, nicht nachgelesen. Die Zahl ist nur belastbar, wenn jeder CR eine Zeile bekommt |
| G7 Bindung Blackbox- und Schnittstellen-Tests | Blackbox 103/119, Schnittstelle 160/160 | zu prüfen: Meldet R-19 dieselben 16 offenen Tests, entfällt die Zeile; sonst bleibt sie Messfeld | R-19 (contracts) oder `test-schlupf.ts` | Schreiber des CR |
| T-V4 Kopplung Modell ↔ Code | gedriftet; Bindung 155/156; Grenzmenge FUNC 44/52, SCHEMA 45/46 | wird verortet | Bindung: R-19, R-20 (schon Regel). Grenzmenge: Prüfung für neue Symbole, CR-GC-1195; Altbestand bleibt (Entscheidung 26.12.) | Schreiber des CR |
| G9 Dauer Auswahl gegen Volllauf | Auswahl 1392 s gegen Volllauf 1451 s (Vorwert 976 s); Median über 135 CRs mit Messung 64 % der Volllaufzeit | bleibt Messfeld; statt des jüngsten CR den Median der letzten CRs zeigen | `test-schlupf.ts` | Autor. Geprüft 27.12.: nichts kaputt. Der Wert gehört allein zu CR-GC-1192: `src/kernel/config.ts` wird von 245 der 500 Testdateien geladen, die Auswahl nahm 270 Dateien (96 % der Zeit). CR-GC-1191 und 1193 davor: 86 und 83 Dateien, je 56 %. Sockel: Auch ein CR mit nur Skill-Text und Modell kostet 56 bis 68 %, weil jeder CR den Snapshot ändert (36 Testdateien lesen ihn, eine Skill-Datei rund 40 weitere); dass diese Dateien die Laufzeit tragen, ist aus den Summen geschlossen, nicht je Datei gemessen. 34 CRs über 80 %, 5 unter 20 %; Median erste Hälfte der Reihe 60 %, zweite 69 % |
| T-E8 Werkzeuglatenz | Median 2611 ms, Kriterium unter 200 ms | wird verortet | nicht-funktionale REQ mit TEST am System; Schwelle neu setzen oder Ursache beheben, CR-GC-1167 | Autor des Hosts |
| T-E1 Graph statt Grep | 7 von 20 CRs mit Löschung riefen `graph_impact` | entfällt hier | Werkzeugbericht in aise-bok misst dieselbe Frage über alle Repos (Reihe „CRs mit Löschung ohne graph_impact“); ein Messpfad | Autor des Skills `se-umbau` |
| T-V2 Vertragsrand | BW-02 14 bei 17 Whiteboxes | entfällt als eigene Zeile | in G3 enthalten (BW-02 ist Steuerregel); seit CR-GC-1175 ohne Ziel, das Urteil „nicht bestanden“ widerspricht dem | – |
| T-M4 Kausalität | 12/12 grün | entfällt aus dem Messfeld | bleibt Test `tests/steering.steer-causality.test.ts` in der Suite | CI |
| T-E2 Whitebox-Kontext | 5 von 10 Jobs | bleibt Messfeld, Kriterium prüfen | `scripts/whitebox-messung.mjs` | Autor der Skills `se-bau` und `se-umbau`: In CR-GC-1142 deckte `graph_context` 7 von 7, `graph_impact` 2 von 7 |
| T-H2 Regel-Matrix | Matrix = Katalog | entfällt aus dem Messfeld | bleibt Test `tests/skill-rule-ids.test.ts` in der Suite | CI |
| T-O1 Kettenkennzahlen | 82 von 101 Ketten bewertbar (81 %), Kriterium 90 % | bleibt Messfeld ohne Urteil | `graph_metrics` | keiner, solange der Optimizer ruht (Projektlandkarte 20.12.); mit dem Projekt wieder aufnehmen |
| T-O5 Umbauzüge | 1 Zug, Q −0,072 → −0,072 | entfällt | – | keiner; Optimizer ruht |
| G13 Reichweite der Testauswahl | 44 % der direkt importierenden Tests; 36 % laden die geänderte Datei (Vorwert gleich: 364 von 832 gegen 368 von 840) | bleibt Messfeld | `test-selection-audit.ts` | Schreiber des CR; Entscheidung mit G6 und G9. Geprüft 27.12.: unverändert, nichts kaputt. In 81 von 255 CODE-Zeilen kommt keine Testdatei aus dem Graphen, die Auswahl stammt dann ganz aus der gemessenen Lade-Karte; bei CR-GC-1192 kamen 41 von 270 aus dem Graphen |

Summe des Vorschlags: 7 bleiben Messfeld, 3 werden verortet, 6 entfallen als Zeile, 1 zu prüfen.

Vorschlag zum Weg aus dem Messfeld: Der Nachtlauf in aise-bok führt jede nicht bestandene Größe schon als Maßnahme „kriterien graphcode <ID>“ mit Handelndem „Autor“. Nach „Entdecker = Absteller“ legt er dazu den CR-Entwurf im Repo des Orts an, sobald die Größe in dieser Tabelle einen Ort hat.

Messfehler, die das Review nicht verfälschen sollen: Im abgehängten Arbeitsordner des Nachtlaufs liest T-V4 „Grenzmenge FUNC 0/0, SCHEMA 0/0, 22 Verstöße der Liste“ und T-E1 „nicht gemessen“ (`.graphcode/cr-messung.jsonl` fehlt dort).

## Nicht in diesem CR

- Das Abstellen der 5 nicht bestandenen Größen selbst: je Größe ein eigener CR nach dem Review.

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
