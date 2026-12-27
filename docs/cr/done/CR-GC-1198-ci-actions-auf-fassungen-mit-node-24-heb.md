# CR-GC-1198: CI-Actions auf Fassungen mit Node 24 heben

**Erstellt:** 2026-12-27

---

## Befund

Lauf 52089992945 (graphcode 0.53.0) warnt an allen drei Jobs: `actions/checkout@v4`, `setup-node@v4`, `upload-artifact@v4` und `download-artifact@v4`
sind für das abgelöste Node 20 gebaut und werden nur noch zwangsweise auf Node 24 ausgeführt. Fällt der Zwang weg, steht die CI.

## Ziel

Die CI nutzt Fassungen der vier Actions, die Node 24 selbst nennen; die Warnung ist weg.

## Umfang

`.github/workflows/ci.yml`: checkout v7, setup-node v7, upload-artifact v7, download-artifact v8. Die Node-Version der Suite (22) bleibt.
Kein Modell-Knoten ändert sich.

## Abnahme

- CI-Lauf auf master nach dem Push: drei Jobs grün, keine Node-20-Warnung.
- Job `schlupf-zeilen` lädt beide Berichte und lädt seine Zeilen hoch (deckt upload v7 mit download v8).

## Nicht in diesem CR

- `propstack-mcp` (eigener Publish-Workflow, `node-version: '20'`): anderes Repo.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| keine | keine | Einmalige Hebung von Fassungen. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Brüche der neuen Fassungen geprüft** (Release-Notizen): checkout v7 sperrt nur Fork-PRs unter `pull_request_target`; setup-node ab v5 cacht von selbst nur ohne gesetztes `cache`; download-artifact ab v5 ändert den Pfad nur beim Laden per ID, ab v8 ist ein falscher Hash ein Fehler. Keiner trifft `ci.yml`.
- **Kein neuer Test:** Der Beleg ist der CI-Lauf selbst.

---

## Umfang laut `graph_impact`

Kein Modell-Knoten bildet die CI ab; der CR-Knoten trägt keine Kante auf einen Umfang.
