# CR-GC-1229: Bau: Löschender Vorschlag gilt nach der Annahme als übernommen

**Erstellt:** 2026-12-30

---

## Befund

Der Systemtest „Lücken sehen" (CR-GC-1215) hat eine Abweichung des Produkts von zwei Anforderungen gezeigt. REQ-luecke-im-bild und REQ-systemtest-luecke-sehen versprechen: Derselbe Vorschlag erscheint nach seiner Annahme über das Gate als übernommen, ohne Marken. Für einen Vorschlag, der etwas löscht, gilt das nicht: Nach der Annahme antwortet `graph_sicht` auf dieselbe Anfrage (Basis heute) mit `art: fehler`, `grund: aenderungssatz-ungueltig` statt mit einem Bild.

Nachgestellt vom Umsetzer von CR-GC-1215 an der Sicht-Ablage mit einem kleinen Modell:
- Knoten löschen: `Format-E: delete rejected — node "FUNC-b" does not exist; a deletion must name a node the store holds.`
- Kante löschen, deren Quellknoten mit wegfällt: `Cannot resolve type of source "FUNC-b"`.
- Nicht einzeln geprüft: Kante löschen, deren beide Enden bleiben.

## Ziel

Ein Vorschlag, dessen Löschzüge im Stand heute schon vollzogen sind, gilt als übernommen: `graph_sicht` liefert das Bild des Stands heute ohne Marken und meldet „übernommen", wie bei einem Vorschlag, der nur hinzufügt oder ändert.

## Umfang

- Sicht-Ablage (Anwenden eines Vorschlags auf die Kopie des Stands): Ein Löschzug auf ein Element oder eine Kante, die der Stand nicht mehr hat, ist kein Fehler des Änderungssatzes, sondern schon vollzogen.
- Ein Vorschlag, der ein Element löscht, das es in keinem Stand je gab, bleibt unterscheidbar nur, soweit die Ablage das ohne zweite Quelle erkennen kann; der Umsetzer nennt im Bericht, wie er den Fall behandelt.
- Keine Änderung am Gate: Die Regel „eine Löschung nennt ein Element, das der Store hält" gilt für `graph_mutate` weiter. Die Duldung gilt nur für die Vorschau der Sicht.

## Abnahme

- Abnahme an der Sicht-Ablage: Vorschlag mit Löschzug für Knoten, für Kante mit wegfallendem Ende, für Kante mit bleibenden Enden; vor der Annahme zeigt das Bild die Marke „entfällt", nach der Annahme über das Gate liefert dieselbe Anfrage ein Bild ohne Marken und meldet übernommen. Rot gesehen am heutigen Stand.
- Der Systemtest „Lücken sehen" bekommt den löschenden Vorschlag als weiteren Schritt.
- Die Abnahmen von REQ-luecke-im-bild bleiben grün.

## Nicht in diesem CR

- Verwerfen als eigener Zug.
- Vorschläge mit neuem Fluss oder Modul.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wann ist ein löschender Vorschlag übernommen? (Koordinator) | „Übernommen" heißt, der Stand heute entspricht schon dem Ziel des Vorschlags. Ein Löschzug auf etwas, das heute fehlt, ist damit vollzogen, gleich aus welchem Grund. | Die Vorschau der Sicht liest keine Historie. Die Annahme ist unverändert: `graph_mutate` lehnt die Löschung eines fehlenden Knotens und einer Kante mit fehlendem Ende weiter ab. Die Löschung einer fehlenden Kante zwischen zwei vorhandenen Knoten nimmt es wie bisher ohne Wirkung an (Vorbestand, nicht Teil dieses CR). |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Die Duldung ist ein Schalter `vorschau` am einen Übersetzungsweg `formatEToCommands`, kein zweiter Weg. Nur die Sicht-Ablage setzt ihn; das Gate ruft ohne ihn.
- Ein Löschzug ist in der Vorschau nur dann ein Fehler, wenn das Gelöschte im Basisstand fehlt und im Stand heute steht. Grund: REQ-sicht-ablage-fehler (Text im Bau angepasst, Auftrag des Koordinators). Folge: Ein Löschzug auf etwas, das es nie gab, gilt als übernommen.
- Nennt der Vorschlag nur eine Kantenlöschung und fehlt ein Ende inzwischen, kann der Parser den Typ nicht auflösen. In der Vorschau bekommt er einen Platzhaltertyp über die vorhandene Option `resolveType`; die Existenzprüfungen rechnen weiter gegen den echten Bestand, `+` und `~` an fehlenden Enden bleiben Fehler. Keine Änderung im Graph-Kern.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2409, Tiefe 1, Wurzeln: `REQ-luecke-im-bild`._

Reichweite: 0 Elemente (); Blackbox-Rand 0, nicht geoeffnet.

Dateien (realRef, 0):
- (keine)

Tests (`graph_tests`, 1):
- tests/sicht-luecke-im-bild.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
