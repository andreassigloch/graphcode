# CR-GC-1149: Trends Kontextgröße, Nutzlast, Nachladen in Nachtlauf und Cockpit

**Erstellt:** 2026-12-14
Spike graphanalyze 66accf9, Entscheidungen des Autors 2026-12-14

---

## Befund

Ein Spike in graphanalyze (Commit 66accf9, `werkzeuge/spikes/spike-aenderungsmenge-gegen-struktur.mjs`, Bericht `docs/messung/aenderungsmenge-struktur-2026-12-14/README.md`, Abschnitt „Kontext in Token und Nachladen in Aufrufen") misst je CR-Commit drei Größen. Der Lauf liegt einmal vor (60 Commits, graphcode am Commit 483f8e2c). Ein Trend über die Zeit fehlt, die Messung läuft nirgends mit.

- **Kontextgröße:** Zeichen und Knoten der gelieferten Kontextmenge. Token sind nicht gemessen (kein Tokenizer vorhanden); die Einheit ist Zeichen.
- **Nutzlast:** Schnitt / Kontextmenge. Beispiel aus dem Lauf, Ebene 2, 60 Commits, `graph_expand`: 354 von 2 000 Knoten (17,7 %).
- **Nachladen:** Knoten der Änderungsmenge außerhalb der Kontextmenge, dazu Nachladeaufrufe. Der Autor hat diese Bedeutung am 2026-12-14 bestätigt. Beispiel `graph_expand`: 198 von 552 Knoten.

Entscheidungen des Autors vom 2026-12-14:

- Es gibt keinen Schwellwert, nur eine Trendmessung (FAQ `messung-urteilt-nicht`; Memory `messungen-sind-keine-regeln`).
- Bevorzugter Kontext ist `graph_expand` mit Tiefe 1 um die Umfangsknoten plus Nachladen.
- Die Trends laufen im Nachtlauf mit und erscheinen im Cockpit.
- Die Messung beantwortet nur die Facette Stabilität und Änderungsfreundlichkeit, nicht die funktionale Dimension (Antwortzeit, Güte).

**Was „Nachtlauf" und „Cockpit" heute sind (geprüft):**

- Nachtlauf = `~/Developer/dev/aise-bok/scripts/nacht.mjs`, gestartet von launchd (`de.siglochconsulting.aise-bok-abgleich.plist`, täglich 02:30) über die Hülle `aise lauf aise-bok-nacht` (FAQ `zeitgesteuerter-lauf-melden`). Schritt 4 `kriterien-messen.mjs` fährt je Repo `npm run messung` (graphcode: schreibt `docs/messung/stand.json`), Schritt 5 `messung.mjs` liest den Stand. Der letzte Schritt setzt die Kopfzeile „Nachtlauf" in `aise-bok/docs/pflege/dashboard.html`.
- Cockpit: in graphcode, aise-bok, bok-Governance und graph-view-edit gibt es keinen Treffer für ein Produkt dieses Namens (nur ein Wort in Kommentaren und das Immobilien-Cockpit mit eigener plist). Ein Cockpit dieser Familie ist nicht belegt. Kandidaten: das Dashboard von aise-bok (`docs/pflege/dashboard.html`) und das Dashboard von graph-view-edit. Welches gemeint ist, steht unter „Fragen an den Autor".

**Messpfad schon vorhanden:** `npm run messung` (`scripts/messung.mjs`) enthält T-E2 (`scripts/whitebox-messung.mjs`), eine Messung derselben Art (Änderungsmenge gegen Kontext je CR-Commit, mit `graph_impact` und `graph_context`). Der Spike in graphanalyze rechnet dieselbe Frage mit eigenem Code nach. FAQ `messpfad-nur-einer`: eine Funktion, mehrere Aufrufer. Eine Kopie des Spikes in graphcode ist deshalb nicht erlaubt; die Messung wandert an den Ort der einen Funktion.

## Ziel

- Je Nachtlauf stehen die drei Größen mit Vorwert und Trend im Messstand (`stand.json`, `stand.md`), ohne Schwelle und ohne Urteil `bestanden`/`nicht bestanden`.
- Der Kontext ist `graph_expand` Tiefe 1 um die Umfangsknoten, mit der Zahl der Nachladeaufrufe. Dieselbe reine Funktion rechnet im Nachtlauf und im Spike; der Spike ruft sie und rechnet nicht selbst (FAQ `messpfad-nur-einer`, Paritätstest an einem Eingang).
- Das Cockpit zeigt die Trends. Es zeigt nur, was der Messstand liefert, und rechnet nicht nach (FAQ `kennzahl-nur-mit-konsument`: Konsument ist der Autor, der den Trend liest und Maßnahmen ableitet).
- Die Zeile trägt den Hinweis, dass sie nur die Facette Stabilität und Änderungsfreundlichkeit misst.

## Umfang

Je nach Antwort auf Frage 1 (Ort der Messung). Vorläufig, ungeprüft gegen Dateizahl:

- graphcode: `scripts/messung.mjs` (neue Zeile neben T-E2), `scripts/whitebox-messung.mjs` oder eine neue reine Funktion in `src/` (je nach Frage 1), `docs/messung/kennzahlen.md` (Definition), `docs/graphcode_leitlinie.md` (falls die Zählung dort steht), ein Test mit echtem Store und Paritätstest gegen den Spike-Eingang.
- graphanalyze: der Spike ruft die eine Funktion statt eigener Rechnung (eigener Schritt, anderes Repo).
- aise-bok: nur falls das Cockpit dort liegt (`pflege.config.json`, Dashboard). Anderes Repo, eigener CR.
- Modell: Kanten `relation` vom CR auf `MOD-dev-scripts` und `REQ-messstand-nachvollziehbar`, wie CR-GC-1126 und CR-GC-1147. Weitere Knoten erst, wenn Frage 1 beantwortet ist.
- Folgeschritt (nach Entscheidung 1 und 4): Ort ist graphcode, Cockpit ist `aise-bok/docs/pflege/dashboard.html`. Die Anzeige liegt im Repo aise-bok und braucht dort einen eigenen CR (Dashboard, ggf. `pflege.config.json`). Dieser CR legt ihn nicht an; er entsteht, sobald der Messstand die drei Größen liefert. In graphcode bleiben es höchstens 6 Dateien.
- Sind es mehr als 10 Dateien, in zwei CRs schneiden: (a) Messfunktion + Messstand-Zeile in graphcode, (b) Anzeige im Cockpit.

## Fragen an den Autor (alle sieben entschieden am 2026-12-14, Antworten im Abschnitt „Entscheidungen", Zeile je Frage)

1. **Ort der Messung.** _(entschieden, Entscheidungen Zeile 1)_ graphcode (neben T-E2, `npm run messung`, vom Nachtlauf schon gefahren) oder graphanalyze (Analyse-Repo; CR-GC-1035 ließ Messungen, die Produktpfad lesen, in graphcode)? Der Nachtlauf fährt nur graphcodes `npm run messung`; liegt die Messung in graphanalyze, braucht `pflege.config.json` einen zweiten Befehl.
2. **Fenster je Nachtlauf.** _(entschieden, Entscheidungen Zeile 2)_ Wie viele CR-Commits misst ein Lauf? Der Spike lief mit 18 und 60. T-E2 nimmt die jüngsten 10. Dauer eines 60-Commit-Laufs ist nicht gemessen.
3. **Zeichen oder Token.** _(entschieden, Entscheidungen Zeile 3)_ Ein Tokenizer fehlt. Bleibt die Einheit Zeichen, oder soll ein Umrechnungsfaktor je Modell her (dann wer misst ihn)?
4. **Cockpit.** _(entschieden, Entscheidungen Zeile 4)_ Welche Anzeige ist gemeint: `aise-bok/docs/pflege/dashboard.html`, das Dashboard von graph-view-edit, oder ein anderes? Gibt es eine Anzeige mit dem Namen Cockpit, die ich nicht gefunden habe?
5. **Ebene.** _(entschieden, Entscheidungen Zeile 5)_ Ebene 1 (nur FUNC) oder Ebene 2 (alle Typen)? Der Spike rechnet beide; Zeichen der Werkzeuge gibt es nur für Ebene 2.
6. **Nachladeaufrufe.** _(entschieden, Entscheidungen Zeile 6)_ Zählung A (wörtlich), B (eng) oder die Untergrenze? Der Spike führt alle drei.
7. **Kontext ohne Kanten.** _(entschieden, Entscheidungen Zeile 7)_ CR-GC-1147 behebt, dass Knoten ohne Kante in der Kontextmenge der T-E2-Messung fehlen; gilt für diese Messung dieselbe Funktion, und ist CR-GC-1147 vorher zu bauen?

## Abnahme

1. Ein Lauf von `npm run messung` schreibt die drei Größen mit Vorwert in `stand.json` und `stand.md`. Beleg: Lauf plus Diff von `stand.md`.
2. Paritätstest: die Funktion und der Spike liefern am selben Eingang dieselben Zahlen. Beleg: Test, rot gesehen, wenn der Spike eigene Rechnung nutzt.
3. Keine Schwelle, kein Urteilsfeld in der Zeile. Beleg: Test auf das Zeilenformat.
4. Der Nachtlauf (`nacht.mjs`, Schritt `kriterien-messen`) fährt die Messung und meldet Dauer. Beleg: ein Lauf, Zeile in `aise-laeufe.jsonl`.
5. Die Anzeige im Cockpit zeigt die drei Größen aus dem Messstand. Beleg: Screenshot mit Statuszeile (Memory `view-auswertung-immer-mit-bild`).
6. Ungeprüft bleibt, ob die drei Größen auf anderen Repos als graphcode dieselbe Form haben.

## Nicht in diesem CR

- Eine Schwelle, ein Gewinner unter den Kontexten, ein Urteil „zu groß" (Entscheidung des Autors, FAQ `messung-urteilt-nicht`).
- Die funktionale Dimension (Antwortzeit, Güte).
- Eine Kopie des Spikes in graphcode (FAQ `messpfad-nur-einer`).
- Eine Berechnung in contracts: sie wäre nur nötig, wenn ein zweiter Rechner dieselbe Kennzahl braucht (FAQ `kennzahl-in-contracts`); erst nach Frage 1.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| 1 Ort der Messung | graphcode, neben T-E2 (`scripts/messung.mjs`, `scripts/whitebox-messung.mjs`). Der Spike in graphanalyze ruft später diese eine Funktion. | Ein Messpfad; der Nachtlauf fährt dort schon `npm run messung`. |
| 2 Fenster je Lauf | Nur die neuen CR-Commits seit dem letzten Lauf, angehängt an den Trend. Keine Neuberechnung je Nacht. | Entscheidung des Autors 2026-12-14. |
| 3 Einheit | Zeichen. | Autor früher am 2026-12-14: „Zeichen reicht als Vergleich". |
| 4 Cockpit | Das Dashboard von aise-bok (`docs/pflege/dashboard.html`). | Der Nachtlauf schreibt schon dorthin. |
| 5 Ebene | Ebene 2: die ganze Änderungsmenge einschließlich REQ, TEST, FLOW, SCHEMA und MOD. | Entscheidung des Autors 2026-12-14. |
| 6 Nachladeaufrufe | Die Untergrenze. | Hängt nur am Modell, nicht am Verhalten des Agenten; wiederholbar. |
| 7 CR-GC-1147 zuerst | Ja, für die Kandidaten `graph_context` und `graph_impact`. `graph_expand` ist nicht betroffen. | Entscheidung des Autors 2026-12-14. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
