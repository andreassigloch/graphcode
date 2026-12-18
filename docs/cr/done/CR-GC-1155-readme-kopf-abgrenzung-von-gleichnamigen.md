# CR-GC-1155: README-Kopf: Abgrenzung von gleichnamigen Projekten und Viewer-Bild vorn

**Erstellt:** 2026-12-18
Rückmeldung eines Lesers des öffentlichen Repos, 2026-12-18

---

## Befund

Rückmeldung eines Lesers des öffentlichen Repos vom 2026-12-18, drei Punkte:

- Die README zeigt den Viewer nicht. Das eine Bild, bei dem ein Leser stehen bleibt, sieht er erst nach der Installation.
- Die GitHub-Suche nach „graphcode“ führt zu einem anderen Projekt. Gemessen am 2026-12-18 mit `gh search repos graphcode`: unser Repo auf Platz 30, 0 Sterne, keine Topics; Platz 1 ist eine macOS-App für Coding-Agenten mit 169 Sternen. Das npm-Paket `graphcode` ohne Scope ist ein fremdes Paket.
- Das Beispiel `graph_impact("FUNC-graph-help")` in `README.md` nannte 15 Knoten und eine CR-Kante. Das Modell (Version 2057) liefert 7 Knoten ohne CR-Kante.

## Ziel

- Der erste Absatz der README nennt `@sigloch/graphcode` und sagt, was es ist.
- Ein Hinweis darunter grenzt das Projekt von den gleichnamigen ab.
- Das Bild des Viewers steht vor dem ersten Abschnitt.
- Das Beispiel `graph_impact` entspricht der Antwort des Modells.

## Umfang

- `README.md`: Kopf neu (Titel klein geschrieben, Identität, Abgrenzung, Bild mit Unterschrift), Abschnitte „Why a graph“ und „What your agent gets“, Beispiel auf `FUNC-graph-impact` (10 Knoten, 5 Kanten, 4 Randelemente), Link auf `docs/views-und-records.md` absolut, Marke `Bau` erklärt, Abschnitt „Dashboard“ nennt, was der Viewer zeigt.
- `docs/img/viewer-module-network.png`: neu, Aufnahme des Modulnetzes von graphcode aus dem laufenden Viewer (8 Knoten, 22 Kanten), eingebunden über die absolute raw-URL.
- Kein Modell-Knoten ändert sich.
- Außerhalb des Repos, am 2026-12-18 gesetzt: Beschreibung und 16 Topics des GitHub-Repos.

## Abnahme

- `npm run verify:model` grün (55 Testdateien, 527 Tests am 2026-12-18).
- `graph_impact("FUNC-graph-impact")` liefert die Kanten und Randelemente, die der Block in `README.md` nennt.
- `gh repo view --json description,repositoryTopics` zeigt die neue Beschreibung und die Topics.

## Nicht in diesem CR

- Ausgabe der CLI und Hilfetexte der Werkzeuge auf Englisch: braucht die Entscheidung des Autors über die Sprache des Produkts.
- Beschriftung des Viewers: liegt in graph-view-edit.
- Ein Test, der das Beispiel in der README gegen das Modell hält: eigene Sitzung vorgeschlagen (FAQ `doku-zahlen-aus-quelle`).
- Beschreibung und Keywords in `package.json`: lösen den Volllauf aus und wirken erst mit dem nächsten Release.
- Katalog und Konsolidierung der Artefakte und die README-Überarbeitung auf dieser Basis: neue Sitzung.

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Das andere Projekt beim Namen nennen? | Nein, nur als „macOS app of the same name“ | Kein Konto eines Dritten im Repo, kein Verweis weg vom eigenen Projekt |
| Zweite Seite des Viewers (Dashboard) in der README beschreiben? | Nein | Laut Autor veraltet, die Regelschleife ersetzt sie |
| Umbenennen wegen der Namensgleichheit? | Nein | Der volle Name `@sigloch/graphcode` steht jetzt im ersten Satz und in der Beschreibung des Repos |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
