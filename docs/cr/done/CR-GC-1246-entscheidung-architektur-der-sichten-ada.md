# CR-GC-1246: Entscheidung: Architektur der Sichten (Adaptive Views, Stufe 1)

**Erstellt:** 2026-12-31

---

## Befund

Die fünf Architekturentscheidungen zu den Sichten (Adaptive Views, Stufe 1) stehen bisher nur im Gesprächsprotokoll und verteilt in Auftragstexten. Im Modell gibt es keinen Auftrag, der sie trägt (FAQ `entscheidung-als-erledigter-cr`).

## Ziel

Die Entscheidungen des Auftraggebers vom 2026-12-29 und 2026-12-30 stehen als erledigter Auftrag im Modell, mit Verweis auf die Funktionen, die sie formen. Dieser Auftrag eröffnet keinen Bau.

## Umfang

Nur dieser Text und der Auftragsknoten mit seinen `relation`-Kanten. Kein Code, kein Test, kein weiterer Modell-Zug.

## Abnahme

Der Auftragsknoten steht mit status done im Modell; `rules_get_violations` (severity error, scope all) meldet keinen neuen Fehler.

## Nicht in diesem CR

Der Use Case „Ausschnitt im Viewer öffnen“ (CR-GC-810, CR-GVE-357) bleibt offener Bau; Entscheidung 4 gilt für ihn.

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| 1. Wo wird eine Sicht gerechnet? | Im gemeinsamen Graph-Kern (`@sigloch/graph-api-core`), ohne neues Paket. Verworfen: Rechnung in graphcode, der Viewer rechnet selbst weiter. | Eine Rechnung für Chat und Viewer (FAQ `berechnung-einmal-im-paket`). Preis: Die Rechnung des Viewers zieht um. |
| 2. Wer zeichnet das Bild im Chat? | Ein eigener schlanker Zeichner in graphcode. Verworfen: Der Viewer zeichnet auch für den Chat. | Sichten ohne laufenden Viewer. Preis: ein zweiter Zeichner; die Optik kann vom Viewer abweichen. |
| 3. Wo liegt eine Sicht auf Dauer? | Die Definition liegt im Repo, das Bild entsteht bei jedem Aufruf neu. Verworfen: abgelegte Bilder. | Kein Bild veraltet. Preis: keine Sammlung zum Blättern am Handy. |
| 4. Wie kommt ein Vorschlag aus dem Chat in den Viewer? | Der Verweis trägt den Vorschlag selbst, höchstens 16000 Zeichen; darüber öffnet er den Ausschnitt ohne Vorschlag und sagt das. Verworfen: Der Verweis nennt eine abgelegte Sicht. | Kein zweiter Speicher, geht ohne Host. 16000 Zeichen decken gut 95 % von 515 gemessenen Vorschlägen (4000 nur 70 %). |
| 5. Wann wird das Sichtkonzept von Viewer und Chat eins? | Jetzt: Der Graph-Kern trägt Definition, Platzierung, Bündelung und Unterschied genau einmal; Viewer und Chat-Zeichner rufen sie beide, verschieden bleiben nur Anordnung und Zeichnen. Verworfen: erst der Chat, der Viewer zieht später nach. | Vorgabe des Auftraggebers: Basismechanismen gelten für beide, nur der letzte Schritt (Zeichnen) unterscheidet sich. Umgesetzt mit Graph-Kern 6.3.0 bis 6.4.0, CR-GVE-423 und CR-GVE-424. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2507, Tiefe 1, Wurzeln: `FUNC-sicht-ausschnitt`, `FUNC-sicht-unterschied`, `FUNC-sicht-zeichnen`, `FUNC-sicht-ablage`, `FUNC-sicht-werkzeug`._

Reichweite: 21 Elemente (FLOW 15, FUNC 6); Blackbox-Rand 7, nicht geoeffnet.

Dateien (realRef, 6):
- packages/graph-api-core/src/sicht-ausschnitt.ts
- packages/graph-api-core/src/sicht-unterschied.ts
- src/kernel/harness.ts
- src/projections/sicht-ablage.ts
- src/projections/sicht-werkzeug.ts
- src/projections/sicht-zeichnen.ts

Tests (`graph_tests`, 52):
- tests/harness-handle.test.ts
- tests/sicht-ablage-fehler.test.ts
- tests/sicht-ablage-fluesse.test.ts
- tests/sicht-ablage-name.test.ts
- tests/sicht-ablage-staende.test.ts
- tests/sicht-aufloesung-staende.test.ts
- tests/sicht-ausschnitt-aus-definition.test.ts
- tests/sicht-ausschnitt-eingabe.test.ts
- tests/sicht-ausschnitt-elemente.test.ts
- tests/sicht-ausschnitt-fluesse.test.ts
- tests/sicht-ausschnitt-fluss.test.ts
- tests/sicht-ausschnitt-gleich-gliederung.test.ts
- tests/sicht-ausschnitt-nennt-fehlendes.test.ts
- tests/sicht-ausschnitt-pruefwert.test.ts
- tests/sicht-ausschnitt-umgebung.test.ts
- tests/sicht-bild-eingabe.test.ts
- tests/sicht-bild-fehlend.test.ts
- tests/sicht-bild-form.test.ts
- tests/sicht-bild-handylesbar.test.ts
- tests/sicht-bild-kantenzeile.test.ts
- tests/sicht-bild-kennung.test.ts
- tests/sicht-bild-marken.test.ts
- tests/sicht-bild-nennt-stand.test.ts
- tests/sicht-bild-nur-ausschnitt.test.ts
- tests/sicht-bild-vorschlag-getrennt.test.ts
- tests/sicht-unterschied-darunter.test.ts
- tests/sicht-unterschied-ein-stand.test.ts
- tests/sicht-unterschied-eingabe.test.ts
- tests/sicht-unterschied-fehlend.test.ts
- tests/sicht-unterschied-fluesse.test.ts
- tests/sicht-unterschied-zwei-staende.test.ts
- tests/sicht-vorschlag-als-stand.test.ts
- tests/sicht-vorschlag-uebernommen.test.ts
- tests/sicht-werkzeug-schritte.test.ts
- tests/sicht-zeichnen-anfrage.test.ts
- tests/sicht-zeichnen-bild.test.ts
- tests/tool-contract.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-mcp-tool.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-ablage-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-aufgeloest.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-ausschnitt.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-befund.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-bild.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-rueckmeldung.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-stand.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-entwurf-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-entwurf.vertrag.test.ts
- tests/werkzeug-register-typ.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
