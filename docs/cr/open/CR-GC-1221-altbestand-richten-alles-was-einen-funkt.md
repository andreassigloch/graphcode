# CR-GC-1221: Altbestand richten – alles, was einen Funktionsblock oder ein Modul verlässt, steht mit Vertrag im Modell; ähnliche Funktionen werden zusammengelegt

**Erstellt:** 2026-12-30
**Item:** bok/items/ITEM-2026-2126.json

---

Konzept: `bok/docs/konzept/blackboxx.md` (§4 Punkt 10 und 11, §6, §10). Entscheidung des Auftraggebers im Concept Talk vom 30.12.2026. Gehört zu ITEM-2026-2118.
Ersetzt die am 26.12.2026 als Altbestand verworfenen CR-GC-1180 bis 1183 und 1185. Zu groß für einen Bau: zuerst schneiden (se-plan), je Schnitt ein CR.

## Befund
- Gemessen wird mit RC-13 (seit CR-GC-1226): `rules_get_violations` mit `scope: "all"`. Stand 31.12.2026: 60 Befunde, davon 39 Ziele über eine Modulgrenze ohne FUNC, 14 über
  eine Blockgrenze im selben Modul, 7 Aufrufer ohne FUNC. Offen aus CR-GC-1226: der Fluss von `FUNC-test-ingest` zu `FUNC-live-test-cases` liegt vier Aufrufe tief und fehlt im Modell; `FUNC-extract-code-facts` und `FUNC-live-test-cases` stehen in `tests/typbindung/altlast.json`.
- Die frühere Zählung (30 Funktionen, davon 22 auf einer Ausnahmeliste) ist überholt: `scripts/grenzmenge.mjs` misst nur noch SCHEMA, die Ausnahmeliste ist gelöscht.
- 17 modellierte Funktionen gehören zu keinem Funktionsblock.

## Zielbild
1. Was die Grenze eines Funktionsblocks oder eines Moduls verlässt, ist eine FUNC mit Vertrag, oder seine Elternfunktion deckt es ab.
2. Tun mehrere Funktionen Ähnliches und werden sie von denselben Nutzern gebraucht, wird daraus eine Funktion mit einem Vertrag. Ein paar ungenutzte Felder sind in
   Ordnung. Ausnahmen: zeitkritischer Aufruf oder Dinge, die fachlich nicht zusammengehören.
3. Jede Funktion gehört zu genau einem Funktionsblock.

## Umfang, Vorschlag zum Schnitt
- Eigene FUNC: Paketversion lesen, Snapshot-Pfad, Besitzer der Sperre, Testfälle einer Datei, Sitzungsgedächtnis (`focusMemoryOf`).
- Zusammenlegen zu „Befund einordnen“: `zaehlt`, `blockingOf`, `abgenommenIn`, `stufenRang`.
- Von vorhandener FUNC gedeckt, es fehlt der Fluss: `readExportPending`, `isExportPending`, `gateViolations`, `messeDavor`, `mitBericht`, `gedaempft`.
- `blocktAmGate`: Das Gate nennt in seiner Antwort, welche Fehler es im Import durchgelassen hat; dann entfällt der zweite Rechenweg.
- Die übrigen Symbole beim Schneiden einzeln einordnen: eigene FUNC, zusammenlegen, Elternfunktion oder Schnitt ändern.

## Akzeptanz
- RC-13 meldet keinen Befund, ohne Ausnahmeliste.
- Keine FUNC ohne Funktionsblock.
- Je zusammengelegter Funktion ist genannt, welche Verträge dadurch entfallen.
- Ein schlechterer Steuerwert ist kein Grund zur Ablehnung.

## Nicht im Umfang
Umlagern bestehender Funktionen zwischen den Blöcken (eigener Schritt danach). Feste Werte (Leitlinie §2). Die Rollenteilung in `se-bau` (CR-GC-1219, gestoppt).

## Schnitt

Ein Teil-CR je Thema, gebaut in der Reihenfolge der Nummern. `CR -relation-> CR` ist nach R-18 nicht zulässig, darum steht die Reihenfolge hier.

| CR | Thema |
|---|---|
| CR-GC-1230 | Jede Funktion gehört zu einem Funktionsblock |
| CR-GC-1231 | Befund einordnen |
| CR-GC-1232 | Steuerwert und Zug-Bericht |
| CR-GC-1233 | Sitzungsgedächtnis |
| CR-GC-1234 | Gate-Antwort und Züge auf einer Kopie |
| CR-GC-1235 | Snapshot und Export-Marke |
| CR-GC-1236 | Paket, Sperre, Name, Viewer |
| CR-GC-1237 | Ein Werkzeug, eine Anbindung |
| CR-GC-1238 | Harness, Hook-System, Host-Brücke |
| CR-GC-1239 | Verlauf, Testauswahl, Protokoll-Leser |
| CR-GC-1240 | Offene Reste aus CR-GC-1226 |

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
