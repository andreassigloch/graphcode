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

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
