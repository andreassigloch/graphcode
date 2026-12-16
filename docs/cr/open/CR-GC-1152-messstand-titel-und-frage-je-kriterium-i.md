# CR-GC-1152: Messstand: Titel und Frage je Kriterium in stand.json

**Erstellt:** 2026-12-16
aise-bok CR-AB-067, Gespräch 2026-12-16: Tooltip der Kriterien im Dashboard

---

## Befund

- `npm run messung` (`scripts/messung.mjs`) schreibt je Zeile des Messstands `id`, `nr`, `kriterium` (die Schwelle), `wert`, `urteil`, `datum`, `seit`, `stempel` nach `docs/messung/stand.json`. Was ein Kriterium misst, steht dort nicht.
- Die Erklärung steht an zwei Stellen: für die Tests T-… in `docs/graphcode_leitlinie.md`, Tabelle „Test | Frage | Aufbau | Kriterium“ (Spalte 1 `**T-V4** Kopplung Modell ↔ Code`, Spalte 2 die Frage); für die Größen G… in `docs/messung/kennzahlen.md`, Abschnitt `### <nr> · <Name>` mit der Zeile `- **Frage:** …`.
- aise-bok liest `stand.json` für sein Dashboard (Bereich „Kriterien aus dem Messstand“, CR-AB-064, CR-AB-067) und soll je Kriterium Titel und Frage als Tooltip zeigen, wie bei den Regeln die Regelhilfe aus contracts. Der Leser soll die Erklärung aus der Rechenstelle bekommen, nicht selbst Prosa von graphcode lesen.

## Ziel

- Jede Zeile in `stand.json` trägt `titel` (der Name, etwa „Kopplung Modell ↔ Code“) und `frage` (die Frage des Nutzers) aus der Definition in graphcode.
- Eine Quelle: Die Texte kommen zur Messzeit aus `graphcode_leitlinie.md` (Zeilen T-…) beziehungsweise `kennzahlen.md` (Zeilen G…), nicht aus einer Kopie im Skript.
- Fehlt für eine Zeile des Messstands die Definition, endet `npm run messung` mit Fehler und nennt die ID; es schreibt keine Zeile ohne Titel.
- `stand.md` zeigt den Titel neben der ID.

## Umfang

- `scripts/messung.mjs`: Leser der beiden Definitionen, Felder `titel` und `frage` je Zeile, Abbruch bei fehlender Definition.
- Test zu `scripts/messung.mjs` (bestehende Testdatei des Skripts oder neu): Titel und Frage für eine T-Zeile und eine G-Zeile aus den echten Dateien; eine Zeile ohne Definition bricht ab.
- `docs/messung/kennzahlen.md`: ein Satz, dass `stand.json` Titel und Frage aus dieser Datei und der Leitlinie trägt.
- Höchstens 10 Dateien.

## Abnahme

- Test: `titel` und `frage` für T-V4 und für G13 stimmen mit den Dateien überein; vor der Änderung rot gesehen.
- Test: Eine ID ohne Definition lässt den Leser mit Nennung der ID scheitern.
- `npm run messung` läuft durch, jede Zeile in `stand.json` hat `titel` und `frage`.
- Die Tests des Repos grün.

## Nicht in diesem CR

- Der Tooltip im Dashboard: CR-AB-067 (aise-bok).
- Ein SCHEMA für `stand.json` im Modell: graphcode führt den Messstand bisher nicht als SCHEMA.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Woher bekommt ein Leser des Messstands die Erklärung eines Kriteriums? | Aus `stand.json`: je Zeile `titel` und `frage`, die `npm run messung` aus der Leitlinie (T-…) und `kennzahlen.md` (G…) übernimmt. | Eine Definition, eine Rechenstelle (Grundsatz in `kennzahlen.md`); der Leser liest keine Prosa von graphcode (Entscheidung des Autors, 2026-12-16). |

## Im Bau entschieden

- Leser und Verbinder (`leseDefinitionen`, `mitDefinition`) stehen in `scripts/messung-stand.mjs` (rein, wie die übrigen Werte), `messung.mjs` liest nur die beiden Dateien und ruft sie vor `mitVorwert`.
- Titel einer Größe = Name hinter `### <nr> · ` ohne Backticks; Frage = erste Zeile `- **Frage:**` des Abschnitts. Die Nummer je ID kommt aus `NR`.
- `StandZeileSchema` führt `titel` und `frage` als optional, damit der Stand vor diesem CR als Vorwert noch lesbar ist; `alsStand` (Ausgabe) verlangt beide.
- `stand.md` zeigt den Titel in einer eigenen Spalte „Titel“ neben der ID.
- `scripts/model-test-set.json` nachgemessen (`npm run verify:model:messen`) für `tests/messung.test.ts`; `tests/skill-bau.test.ts` stand schon vorher unvermessen und wurde in demselben Lauf mitgemessen.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
