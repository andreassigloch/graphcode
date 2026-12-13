# CR-GC-1144: Skill-Texte cr vorlage und ein Commit je CR (1 von 2)

**Erstellt:** 2026-12-13
Nachzug zu CR-SM-524 (sigloch-modules), Auftrag des Autors am 2026-12-13

---

## Befund

- `cr` 0.3.0 hat zwei Neuerungen (CR-SM-524, sigloch-modules): `cr vorlage` gibt Gliederung und Regeln des CR-Textes aus, und `cr close` committet nicht mehr, es stellt bereit. Der Nachzug der Abhängigkeit und von se-bau ist CR-GC-1143.
- Drei Skills nennen `npx cr new` und `npx cr close`, ohne eine der beiden Neuerungen: `se-conops.md:55,58`, `se-irr.md:34,36`, `se-trade.md:16,19`.
- Gemessen über 367 Sitzungsprotokolle: 620 Läufe „CR-Texte lesen" mit 2.374 Zügen, weil Agenten Regeln und Gliederung von Hand suchen.

## Ziel

- Jeder dieser Skills sagt bei `cr new`: `cr vorlage` gibt Gliederung und Regeln aus, der CR-Text wird danach geschrieben.
- Jeder sagt bei `cr close`: es stellt bereit und committet nicht; danach folgt ein Commit je CR (Code, Test, Modell, CR-Datei, Nachricht mit CR-Nummer).
- Die Sätze lauten in allen Skills gleich. Jeder geänderte Skill erhöht seine Version um 1 (FAQ skill-ablage-und-version).

## Umfang

Der Auftrag „übrige Skill-Texte" (8 Skills) liegt über der Grenze von 10 Dateien je CR (FAQ cr-dateigrenze-zahl). Ein Schnitt, der je für sich grün bleibt, ist bekannt; darum greift die Ausnahme für mechanische Änderungen nicht (FAQ cr-dateigrenze-ausnahme, Punkt 1). Schnitt in zwei CRs:

- Dieser CR: `se-conops.md` (17 auf 18), `se-irr.md` (9 auf 10), `se-trade.md` (6 auf 7); `tests/skill-automaten.test.ts` und `tests/skill-irr-fremde-quellen.test.ts` (Versionsprüfung); `tests/skill-cr-ueber-aise.test.ts` (neuer Fall); `scripts/model-test-set.json`; diese CR-Datei; `docs/graph/graphcode.graph.json`. 9 Dateien.
- Folge-CR: `se-fmea.md`, `se-plan.md`, `se-laufzeit.md`, `se/optimize.md`, `se/author-req.md` mit ihren Tests.

## Abnahme

- `tests/skill-cr-ueber-aise.test.ts`: neuer Fall „Skills mit `cr new --` nennen `cr vorlage`, Skills mit `cr close` nennen den einen Commit" über die Liste der Skills dieses CR; vorher rot gesehen, danach grün.
- `npm run verify:code` grün.

## Nicht in diesem CR

- Die fünf Skills des Folge-CR.

---

## Entscheidungen

keine

## Im Bau entschieden

- Die Sätze stehen am Ende der bestehenden Schritte „Text“ und „Close“, nicht als neuer Absatz: gleicher Wortlaut in allen drei Skills.
- Die Versionsprüfungen in `tests/skill-automaten.test.ts` (conops 17 auf 18) und `tests/skill-irr-fremde-quellen.test.ts` (irr 9 auf 10) ziehen mit.
- Der Schnitt von acht Skills ist 3 + 5, nicht 8 in einem CR: ein Schnitt, der je grün bleibt, ist bekannt (FAQ cr-dateigrenze-ausnahme). Der Folge-CR trägt 5 Skills mit 10 Dateien.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
