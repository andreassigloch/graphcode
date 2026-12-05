# CR-GC-1098: init und upgrade ignorieren docs/views

**Erstellt:** 2026-12-05
Entscheidung des Autors, 2026-12-05

---

## Befund

Root Cause: `graphcode init` und `graphcode upgrade` schreiben keine `.gitignore`-Zeile für `docs/views/`. Ein Verbraucher-Repo trägt die erzeugten Sichten deshalb in git.
Impact: Arbeiten zwei Themen parallel in eigenen Arbeitsordnern, kollidieren die Sichten beim Zusammenführen fast immer (eine neue Anforderung ändert 334 bis 638 Zeilen in `srs.md`). Ein neuer Export stellt sie fehlerfrei her. Ohne die Zeile committen Verbraucher-Repos die Sichten weiter, sobald `cr close` sie nicht mehr committet (CR-SM-497).

## Zielbild

Jedes Repo nach `graphcode init` oder `graphcode upgrade` ignoriert `docs/views/`. Versioniert bleibt nur das Modell `docs/graph/<name>.graph.json`. Die Sichten entstehen weiter auf der Platte durch `graph_export` und jede Mutation.

## Umfang

- Neue Funktion `gitignoreSichern(repoRoot, res)` in `src/surface/gitignore.ts`: legt `.gitignore` an oder ergänzt die Zeile `docs/views/`, idempotent.
- `scaffold('init')` und `scaffold('update')` rufen sie auf. `scaffold('remove')` lässt die Zeile stehen.
- Die Steering-Doku sagt, dass `docs/views/` nicht in git steht und `graph_export` sie nach einem Klon erzeugt.

## Akzeptanzkriterien

- `graphcode init` in einem Repo ohne `.gitignore` legt sie mit `docs/views/` an.
- `graphcode init` und `graphcode upgrade` in einem Repo mit `.gitignore` ohne die Zeile hängen sie an und lassen alles andere unverändert.
- Ein zweiter Lauf ändert nichts (Meldung `preserved`).
- Eine vorhandene Form (`docs/views`, `/docs/views/`, `docs/views/`) zählt als vorhanden.
- Eine `.gitignore` ohne Zeilenende am Ende bekommt kein verklebtes Zeilenpaar.
- `git check-ignore docs/views/srs.md` meldet den Pfad als ignoriert.
- Build und volle Suite sind grün.

## Erwartete Dateien (4)

- `src/surface/gitignore.ts` (neu)
- `src/surface/scaffold.ts`
- `src/surface/scaffold-docs.ts`
- `tests/gitignore.test.ts` (neu)

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Wer sorgt in Verbraucher-Repos für die Ignorier-Zeile? | `graphcode init` und `graphcode upgrade` | Kleinster Weg; `dashboard.url` liegt dann schon darunter |
| Entfernt `graphcode remove` die Zeile? | Nein | Die Zeile gehört dem Repo. Die Sichten bleiben auf der Platte, das Ignorieren bleibt richtig |
| Nimmt `upgrade` schon verfolgte Sichten aus dem Index? | Nein | Ein Eingriff in den Index gehört dem Autor des Repos; der Bericht nennt `git rm -r --cached docs/views` |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
