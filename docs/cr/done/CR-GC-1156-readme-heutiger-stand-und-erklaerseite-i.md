# CR-GC-1156: README: heutiger Stand und Erklaerseite in Bildern

**Erstellt:** 2026-12-18
Leser-Rueckmeldung, Katalog der Artefakte 2026-12-18

---

## Befund

Die README sagt nicht, wo graphcode heute steht, und verweist nicht auf die Erklärseite in Bildern.

- Der generierte Messstand `docs/messung/stand.md` nennt je Kriterium Wert und Urteil und je Woche Marken und Befunde. Die README verlinkt ihn nicht (`README.md`, Abschnitt „Where to read on“).
- „Das Systemmodell in Bildern“ ist auf der Website öffentlich und erklärt Bausteine, Verbindungen, Regeln und Methode für Leser ohne Vorwissen. Die README nennt die Seite nicht.
- Der Abschnitt über den Viewer heißt „Dashboard“ (`README.md:214`). Die Dashboard-Seite des Viewers ist laut Autor veraltet; der Abschnitt beschreibt den Viewer.
- Grundlage: Katalog der 29 Artefakte vom 2026-12-18 (privat, `aise-bok/docs/project/`).

## Ziel

- Ein Leser findet in der README den heutigen Stand, mit dem, was nicht bestanden ist.
- Ein Leser ohne Vorwissen findet von der README zur Erklärseite in Bildern.
- Der Abschnitt über den Viewer heißt nach dem, was er beschreibt.

## Umfang

- `README.md`: neuer Abschnitt „Where it stands“ mit Verweis auf `docs/messung/stand.md`, ohne Zahl als Literal (FAQ `doku-zahlen-aus-quelle`); zwei Zeilen in „Where to read on“; Überschrift „Dashboard“ wird „Viewer“.
- Kein Code, kein Modellknoten außer dem CR-Knoten und seiner Kante zu `MOD-surface`.

## Abnahme

- `npm run verify:model` ist grün (hält `tests/claims.conformance.test.ts` gegen die README).
- Die README enthält im neuen Abschnitt keine Messzahl, nur Verweise auf die generierte Datei.
- Beide neuen Links antworten mit 200.

## Nicht in diesem CR

- Neue Story-Seiten auf der Website (Kontext, Regelschleife, Generieren oder prüfen): Auswahl und Veröffentlichung entscheidet der Autor; Repo `sicon`.
- Schnappschuss der Bildseite und Regelzahl auf der Website nachziehen: Repo `sicon`.
- Messdatei der Kontextmessung öffentlich ablegen: Entscheidung des Autors.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Messzahlen in der README nennen? | Nein, die README verweist auf die generierte Datei `docs/messung/stand.md` | FAQ `doku-zahlen-aus-quelle`: kein Literal, wo eine lebende Quelle existiert |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
