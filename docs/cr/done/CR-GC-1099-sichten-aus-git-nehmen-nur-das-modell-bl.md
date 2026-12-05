# CR-GC-1099: Sichten aus git nehmen, nur das Modell bleibt

**Erstellt:** 2026-12-05
Entscheidung des Autors, 2026-12-05

---

## Befund

Root Cause: graphcode führt `docs/views/*` (17 erzeugte Dateien) in git. Der pre-commit-Hook staget `docs/views` bei jedem Commit mit, und `scripts/commit-ruecknahme.mjs` ebenso.
Impact: Arbeiten zwei Themen parallel in eigenen Arbeitsordnern, kollidieren die Sichten beim Zusammenführen fast immer (eine neue Anforderung ändert 334 bis 638 Zeilen in `srs.md`), obwohl ein neuer Export sie fehlerfrei herstellt. Ein `git add` auf den ignorierten Ordner bricht den Hook ab.

## Zielbild

Von `docs/views/` steht nichts in git (`git ls-files docs/views` ist leer). Die Dateien bleiben auf der Platte: Jeder `graph_export` und jede Mutation erzeugt sie weiter; Hilfetexte und der Viewer lesen sie als Datei. Versioniert bleibt nur `docs/graph/graphcode.graph.json`.

## Umfang

- `.gitignore`: die Einzelzeile `docs/views/dashboard.url` entfällt, dafür `docs/views/`.
- `git rm -r --cached docs/views`: 17 Dateien verlassen den Index, keine wird von der Platte gelöscht.
- `scripts/githooks/pre-commit` und `scripts/commit-ruecknahme.mjs` stagen nur `docs/graph`.
- `docs/views/README.md` (von Hand gepflegt) zieht nach `docs/views-und-records.md`.
- `scripts/regel-matrix.mjs` importiert `stufenRang`, `TASK_SKILL` aus den Dateien, in die CR-GC-1032 sie verschoben hat; der Lauf brach seitdem mit `stufenRang is not a function` ab, die versionierte Matrix war veraltet.
- `scripts/messung.mjs` erzeugt `regel-matrix.md` vor dem Lesen selbst (`scripts/regel-matrix.mjs`; kein `graph_export` schreibt sie).
- `README.md` und `docs/graphcode_regelmatrix_entwurf.md` verweisen nicht mehr auf `docs/views/` als Ort auf GitHub.
- Neuer Test `tests/sichten-nicht-in-git.test.ts`; `tests/commit-ruecknahme.test.ts` prüft, dass der Commit keine Sicht trägt.
- Nicht in diesem CR: die Scaffold-Zeile für Verbraucher-Repos (CR-GC-1098), das Vertragspaket cr (CR-SM-497).

## Akzeptanzkriterien

- `git ls-files docs/views | wc -l` ergibt 0, `docs/views/*.md` liegen nach einem Export auf der Platte.
- Der pre-commit-Hook nennt `docs/views` nicht mehr und committet in einem Repo mit ignoriertem `docs/views/` fehlerfrei.
- Ein Lauf ohne `docs/views` (frischer Klon) ist grün, wo ein Test eine Sicht braucht, erzeugt er sie selbst.
- `messung.mjs` läuft ohne `docs/views/regel-matrix.md`.
- Kein getracktes Markdown verlinkt in `docs/views/`.
- Build und volle Suite sind grün.

## Erwartete Dateien (10)

- `.gitignore`
- `scripts/githooks/pre-commit`
- `scripts/commit-ruecknahme.mjs`
- `scripts/messung.mjs`
- `scripts/regel-matrix.mjs`
- `README.md`
- `docs/graphcode_regelmatrix_entwurf.md`
- `docs/views/README.md` → `docs/views-und-records.md`
- `tests/sichten-nicht-in-git.test.ts` (neu)
- `tests/commit-ruecknahme.test.ts`

Dazu 17 Dateien aus dem Index (keine Änderung am Inhalt, erzeugt).

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Wohin mit dem handgepflegten `docs/views/README.md`? | `docs/views-und-records.md` | Unter einem ignorierten Ordner kann sie nicht versioniert bleiben; Inhalt und Abgrenzung views/records bleiben |
| Wer erzeugt `regel-matrix.{md,csv}` ohne Versionierung? | `scripts/regel-matrix.mjs` bleibt der Erzeuger; `messung.mjs` ruft es vor dem Lesen | Kein `graph_export` schreibt sie; sie fehlte sonst im frischen Klon |
| Bleibt `views` in `isModelLanePath` (Testauswahl)? | Ja | Ein Commit enthält keine Sicht mehr, der Pfad schadet nicht; eine Änderung zwänge zu einer Vollmessung (`--alle`, rund 12 Minuten) ohne Wirkung |
| Verweist `README.md` weiter auf `docs/views/` auf GitHub? | Nein, auf `docs/graph/graphcode.graph.json` | Der Link wäre auf GitHub tot |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
