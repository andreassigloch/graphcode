# CR-GC-1145: Skill-Texte cr vorlage und ein Commit je CR (2 von 2)

**Erstellt:** 2026-12-13
Nachzug zu CR-SM-524 (sigloch-modules), Auftrag des Autors am 2026-12-13

---

## Befund

- Zweiter Teil von CR-GC-1144 (dort Schnitt 3 + 5 wegen der Grenze von 10 Dateien). Fünf Skills nennen `npx cr new` oder `npx cr close`, ohne `cr vorlage` und ohne den einen Commit je CR: `se-fmea.md:126,196`, `se-plan.md:67,68`, `se-laufzeit.md:116,149`, `se/optimize.md:180,183`, `se/author-req.md:49`.
- `cr` 0.3.0 (CR-SM-524): `cr vorlage` gibt Gliederung und Regeln des CR-Textes aus; `cr close` stellt bereit und committet nicht.

## Ziel

- Skills mit `cr new --` nennen `cr vorlage` und schreiben den Text danach; Skills mit `cr close` sagen: stellt bereit, committet nicht, danach ein Commit je CR (Code, Test, Modell, CR-Datei, CR-Nummer in der Nachricht). Gleiche Sätze wie in CR-GC-1144.
- Jeder geänderte Skill erhöht seine Version um 1.

## Umfang

`se-fmea.md` (18 auf 19), `se-plan.md` (18 auf 19), `se-laufzeit.md` (7 auf 8), `se/optimize.md` (13 auf 14), `se/author-req.md` (14 auf 15); `tests/skill-fmea-automaten.test.ts` (Versionsprüfung); `tests/skill-cr-ueber-aise.test.ts` (neuer Fall); `scripts/model-test-set.json`; diese CR-Datei; `docs/graph/graphcode.graph.json`. 10 Dateien.

## Abnahme

- `tests/skill-cr-ueber-aise.test.ts`: neuer Fall über diese fünf Skills; vorher rot gesehen, danach grün.
- `npm run verify:code` grün.

## Nicht in diesem CR

- `se-bau.md` (CR-GC-1143), `se-conops.md`, `se-irr.md`, `se-trade.md` (CR-GC-1144).

---

## Entscheidungen

keine

## Im Bau entschieden

- `se/author-req.md` nennt `cr new` und `cr close` nur als Schreiber, die die graphVersion weiterzählen. Den Satz zum einen Commit habe ich dort trotzdem ergänzt, weil der Auftrag die Datei unter `cr close` nennt; `cr vorlage` fehlt dort, weil kein `cr new --` als Anweisung steht.
- Die Sätze stehen an der Stelle des Schritts, nicht als neuer Absatz; deutsch in se-laufzeit und se/optimize, englisch in den übrigen.
- `tests/skill-fmea-automaten.test.ts` zieht auf Version 19 mit.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
