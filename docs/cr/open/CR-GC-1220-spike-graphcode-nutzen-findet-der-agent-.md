# CR-GC-1220: "Spike graphcode-Nutzen: Findet der Agent mit graphcode-Kontext die zu ändernden Stellen besser als mit Stichwortsuche (grep)?"

**Erstellt:** 2026-12-30
**Item:** bok/items/ITEM-2026-2123.json

---

## Befund
Radar-Fund ITEM-2026-1913: In einem öffentlichen Wettbewerb lag Stichwortsuche über Code-Bezeichnern bei der Lokalisierung der zu ändernden Funktionen vor Aufrufgraph und Graph-Embeddings. Das berührt die Kernthese von graphcode (Modellkontext hilft dem Agenten) und damit die Marktfähigkeit.

## Zielbild
Belastbare Aussage, ob und wo graphcode-Kontext gegenüber grep bessere Lokalisierung liefert (Trefferquote in den Top-5, Tokenbedarf), als Argument oder als Korrektur für Adaptive Views und die Kontextauswahl.

## Umfang (Spike, kein Produktivcode)
- 15–25 abgeschlossene CRs aus graphcode und einem weiteren Repo als Aufgaben, die tatsächlich geänderten Dateien/Funktionen als Wahrheit.
- Vergleich: nur grep/Stichworte, nur graphcode-Kontext, beides.
- Messen: Treffer in Top-5, Tokens bis zur Lokalisierung.

## Akzeptanz
- Kurzbericht mit Tabelle je Variante und Empfehlung (Kontextauswahl ändern oder bestätigt).
- Folge-Item nur bei klarer Verbesserungsmöglichkeit.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Teilergebnis (31.12.2026, ohne Modell-Lauf):** Fester Suchlauf über 25 gebaute CRs. Recall@5 Dateien: Stichwort 0,46, Graph 0,42, beides 0,47. Funktionen: 0,34, 0,12 (nachträglich korrigiert 0,22), 0,20. Bericht: `bok/docs/konzept/spike-suche-graph-stichwort.md`.
- **Empfehlung daraus:** Stichwortsuche als Einstieg, Graph zum Erweitern und Prüfen.
- **Bleibt offen:** der Vergleich mit einem suchenden Agenten. Er ist kostenpflichtig und braucht die Freigabe des Autors.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
