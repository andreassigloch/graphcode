# CR-GC-1143: Nachzug cr 0.3.0: Abhaengigkeit, CLAUDE.md, se-bau

**Erstellt:** 2026-12-13
Nachzug zu CR-SM-524 (sigloch-modules), Auftrag des Autors am 2026-12-13

---

## Befund

- `package.json:57` lässt `@sigloch/cr` `^0.2.0 || ^0.3.0` zu (CR-GC-1141); die Sperrdatei liegt auf 0.2.1. `cr close` committet dort noch selbst; ab 0.3.0 stellt es nur bereit (CR-SM-524 in sigloch-modules, 2026-12-13).
- `.claude/commands/se-bau.md:45` nennt `npx cr close`, nicht aber, dass danach der eine Commit je CR folgt. Der Auftraggeber will genau einen Commit je CR.
- `CLAUDE.md:7` (CR-Modus graph) nennt weder `cr vorlage` noch den einen Commit je CR. Gemessen in 367 Sitzungsprotokollen: 620 Läufe „CR-Texte lesen" mit 2.374 Zügen, weil Agenten Regeln und Gliederung von Hand suchen.

## Ziel

- Die Abhängigkeit verlangt `^0.3.0`; die Sperrdatei trägt 0.3.0 (Spiegelzeile und Eintrag `node_modules/@sigloch/cr`).
- `se-bau.md` sagt: `cr close` stellt bereit und committet nicht; danach folgt ein Commit je CR mit Code, Test, Modell, CR-Datei und der CR-Nummer in der Nachricht.
- `CLAUDE.md` nennt `cr vorlage` vor `cr new` und den einen Commit je CR, in der bestehenden Zeile „CR-Modus: graph", ohne neuen Abschnitt.

## Umfang

Dateien: `package.json`, `package-lock.json`, `CLAUDE.md`, `.claude/commands/se-bau.md` (Version 18 auf 19), `tests/skill-cr-ueber-aise.test.ts` (zwei neue Fälle), diese CR-Datei, `docs/graph/graphcode.graph.json`. Dazu `tests/skill-bau.test.ts` (Versionsprüfung 18 auf 19) und `scripts/model-test-set.json` (Messung der zwei Testdateien). Das sind 9 Dateien. Die Skill-Texte der übrigen Skills folgen in einem zweiten CR (Schnitt nach der 10-Dateien-Grenze).

## Abnahme

- `tests/skill-cr-ueber-aise.test.ts`: neuer Fall „se-bau nennt den einen Commit je CR" und „CLAUDE.md nennt cr vorlage"; vorher rot gesehen, danach grün (`npm run verify:code`).
- `tests/lockfile-sync.test.ts` grün: Sperrdatei und `package.json` gleich.
- `npm ls @sigloch/cr` nennt 0.3.0.

## Nicht in diesem CR

- Die Skill-Texte von se-fmea, se-conops, se-irr, se-trade, se-plan, se-laufzeit, se/optimize, se/author-req: zweiter CR, damit jeder CR unter 10 Dateien bleibt und je ein Commit entsteht.

---

## Entscheidungen

keine

## Im Bau entschieden

- Sperrdatei von Hand auf 0.3.0 gesetzt (Spiegelzeile und Eintrag), danach `npm install --package-lock-only` und `npm install --ignore-scripts`: beide ließen die Datei unverändert. Grund: Die Links unter `node_modules/@sigloch` sind keine Symlinks, `npm install` ändert nur den Eintrag `cr`.
- `se-bau.md` Version 18 auf 19 (FAQ skill-ablage-und-version), `tests/skill-bau.test.ts` zieht mit.
- Der Test für `CLAUDE.md` prüft den englischen Wortlaut der Zeile, weil sie englisch geschrieben ist.

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
