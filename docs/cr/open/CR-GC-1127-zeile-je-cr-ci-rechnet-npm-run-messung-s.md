# CR-GC-1127: Zeile je CR: CI rechnet, npm run messung sammelt ein

**Erstellt:** 2026-12-12

---

Entscheidung des Auftraggebers am 2026-12-12: CI fährt die Zeile je CR künftig selbst.

---

## Befund

`npm run schlupf:ci` schreibt je CR eine Zeile nach `docs/messung/testauswahl.jsonl` (CR-GC-1047). Das Skript läuft nur von Hand. Zwischen 2026-12-02 und 2026-12-12 lief es nicht; 55 Zeilen fehlten und sind am 2026-12-12 nachgefahren.

Zwei Mängel des Laufs von Hand:

| Mangel | Beleg |
|---|---|
| Niemand ist zuständig. | Letzte Zeile vor dem Nachfahren: CR-GC-1049 vom 2026-12-02. |
| Das Skript rechnet Auswahl, Zusage und Grenzmenge mit dem Modell des Arbeitsbaums, nicht mit dem Modell des gemessenen Commits. | Dateikopf von `scripts/schlupf-aus-ci.mjs`: „Graph, Zusage und Grenzmenge sind die des Arbeitsbaums". Ein Lauf vom 2026-12-03 wird mit dem Modell vom 2026-12-12 beurteilt. |

Dritter Befund aus dem Nachfahren: 18 CI-Läufe zwischen 2026-12-04 und 2026-12-11 scheiterten am Schritt Type-check. Sie fuhren keinen Test und haben keine Zeile. Die Datei zeigt diese Lücke nicht.

## Auftrag

1. **CI rechnet.** Ein dritter Job in `.github/workflows/ci.yml` läuft nach beiden Hälften, auch bei roter Suite. Er liest beide Berichte des eigenen Laufs, rechnet die Zeilen am Commit des Laufs und lädt sie als Artefakt `schlupf-zeilen` hoch. Rechenweg: `zeilenAusLauf` in `scripts/schlupf-aus-ci.mjs`, kein zweiter.
2. **CI committet nicht.** Ein Commit des Jobs auf master ließe jeden folgenden Push von der Arbeitsmaschine scheitern, bis dort gezogen ist.
3. **`npm run messung` sammelt ein.** Der Lauf holt die Artefakte aller CI-Läufe, deren ID noch nicht in `testauswahl.jsonl` steht, und hängt ihre Zeilen an. `npm run schlupf:ci` als eigener Befehl entfällt; das Nachrechnen mit dem Modell des Arbeitsbaums entfällt mit ihm.
4. **Lauf ohne Test.** Scheitert ein Lauf vor dem Testschritt, schreibt der Job eine Zeile mit `spur: "KEINE"` und dem Grund. `SchlupfZeileSchema` bekommt dafür ein Feld; die Lücke steht in der Datei.

## Akzeptanz

1. Ein Push auf master erzeugt das Artefakt `schlupf-zeilen` mit einer Zeile je CR der Commit-Nachricht.
2. `npm run messung` hängt genau die Zeilen der noch nicht erfassten Läufe an; ein zweiter Lauf hängt nichts an (Test, vorher rot).
3. Eine Zeile aus CI nennt dieselbe Auswahl wie `verify:code --plan` am selben Commit (Test).
4. Ein Lauf, der am Type-check scheitert, hat eine Zeile mit Grund (Test, vorher rot).
5. `package.json`, `CLAUDE.md` und `docs/messung/kennzahlen.md` nennen `schlupf:ci` nicht mehr.

## Abgrenzung

- Die Anzeige im Dashboard gehört zu aise-bok CR-AB-064.
- Die 55 nachgefahrenen Zeilen bleiben, wie sie sind: mit dem Modell vom 2026-12-12 gerechnet.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wer rechnet die Zeile je CR? | Der CI-Job `schlupf-zeilen` je Push auf master; `npm run messung` sammelt die Zeilen ein. | Auftraggeber, 2026-12-12: CI fährt die volle Suite ohnehin und hat deren Berichte. |

## Im Bau entschieden

- **Kein Netz, kein `gh`: `npm run messung` bricht ab** (Exit 1, Meldung von `gh`), kein stiller Erfolg und keine Messung mit veralteter Datei (FAQ `kein-stiller-default`, `nicht-gemessen-sichtbar`). Das Skript `version` (Release) braucht damit Netz; der Release braucht es ohnehin zum Publizieren.
- **Ein Lauf ohne Artefakt ist ein Befund je Lauf, kein Abbruch.** Die Meldung nennt Lauf-ID und Grund („kein Artefakt schlupf-zeilen"). Das betrifft alle Läufe vor diesem CR; sie erscheinen bei jedem Aufruf, solange sie unter den jüngsten 30 liegen, und werden nie erfunden. Ein Artefakt ohne Zeile (Push ohne CR-Kennung, abgebrochener Lauf) wird ebenso gemeldet; seine ID steht nie in der Datei und wird deshalb erneut geholt.
- **Holen und Anhängen getrennt:** `holeArtefakte` (dünn, `gh`) und `haengeAn(ziel, artefakte)` (rein, mit Dateien getestet) in `scripts/messung.mjs`. `haengeAn` prüft alle Artefakte, bevor es schreibt; eine fremde Lauf-ID oder kaputte Zeile bricht ab und lässt die Datei unverändert.
- **Punkt 4:** neues optionales Feld `grund` an `SchlupfZeileSchema`; die Spur `KEINE` gab es schon (Commit ohne Quelldatei), mit `grund` bedeutet sie „Lauf ohne Test". Die Zeile trägt `ausgewaehlt`, `ausGraph`, `gesamt` gleich 0, leere Listen, die Zusage des Commits. Der Grund kommt aus der Job-Liste der GitHub-API (erster Schritt mit Ergebnis failure), sonst „gescheiterter Schritt nicht ermittelt". `zeilenAusLauf` bekommt dafür den Parameter `ohneTestGrund`; kein zweiter Rechenweg. Fehlt eine der zwei Hälften, zählt der ganze Lauf als ohne Test.
- **Basis der Commits:** wie bisher `basisVon`, der Vorlauf mit Urteil (success oder failure) unter den jüngsten 30 Läufen auf master. Ein Lauf, der am Type-check scheiterte, hat ein Urteil; seine CRs bekommen die Zeile `KEINE`. Ein abgebrochener Lauf bekommt eine leere Datei; seine Commits prüft der nächste Lauf. Ohne Vorlauf scheitert der Job.
- **Job nur bei `push`** (nicht bei Pull Request), mit `if: always()`; er baut selbst (`npm ci`, `npm run build`), weil `zeilenAusLauf` `dist` braucht, und lädt beide Berichte mit `download-artifact` (Muster `vitest-*`).
- **Einstieg:** `scripts/schlupf-aus-ci.mjs` bleibt als Datei (das FUNC trägt sie als `realRef`), der Befehl `npm run schlupf:ci` und das Nachrechnen von Hand sind gelöscht. Das Skript läuft nur noch im Job (`--lauf`, `--ergebnis`, `--berichte`, `--aus`).
- **Eine Testdatei:** alle neuen Tests stehen in `tests/test-schlupf.test.ts` (Grenze von 10 Dateien je CR).
- **Akzeptanz 1 bleibt bis zum Push offen:** der Workflow ist lokal nicht ausführbar. Geprüft: YAML lädt, die Rechenstelle lief lokal mit den echten Berichten von Lauf 48994509559 und schrieb drei Zeilen.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
