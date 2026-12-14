# CR-GC-1147: uidsAus liest semanticId: Knoten ohne Kante fehlen in der Kontextmenge der T-E2-Messung

**Erstellt:** 2026-12-14

---

## Befund

`uidsAus` (scripts/whitebox-messung.mjs:136) sammelt `op.id`, `op.sourceId` und `op.targetId` aus `codec.parse(formatE).operations`. Der Format-E-Codec schreibt Knoten-Operationen mit `semanticId` (node_modules/@sigloch/graph-api-core/dist/format-e-codec.js:353, `{ type: 'add_node', semanticId: uid, … }`). `op.id` gibt es dort nicht. Bei Kanten-Operationen ist `semanticId` dagegen `a->b`; `sourceId` und `targetId` stehen dort getrennt. Darum liefert `uidsAus` nur Knoten, die an mindestens einer Kante der Antwort hängen. Ein Knoten ohne Kante in der Antwort fehlt in der Kontextmenge.

Messung im Spike in graphanalyze (60 CR-Commits): 24 von 318 `graph_context`-Antworten betroffen, bei `graph_expand` 0.

Belegter Fall (geprüft am 2026-12-14): `graph_context({id:"MOD-dev-scripts"})` liefert `nodeCount 1`, `edgeCount 0`. Der Knoten steht in der Antwort, ohne dass eine Kante ihn nennt. `uidsAus` liefert dafür die leere Menge. Die Kante dieses Knotens (compose von oben) liegt nicht im Ring der Antwort (satisfy, io, allocate, verify).

Betroffen ist die T-E2-Messung: `messeJob` (Zeile 204) ruft `uidsAus` für `graph_context`; `whiteboxMessung` (Zeile 214) baut darauf auf. In diesem Repo fängt `new Set(seeds)` (Zeile 203) den Saatknoten auf; ein Nicht-Saatknoten ohne Kante in der Antwort ginge verloren. Ob es solche gibt, ist ungeprüft.

Der Autor sagt: „Knoten ohne Kanten sollte es ja eigentlich gar nicht geben." Der CR klärt deshalb zuerst, welche Knoten das sind.

Vorbefund zur Frage Waise oder Eigenheit des Antwortformats:
- `rules_get_violations({scope:"all"})` meldet am 2026-12-14 keinen Error. Welche Regel Waisen meldet, ist ungeprüft; `MOD-dev-scripts` steht in keinem Befund. Der belegte Fall ist damit keine Waise, sondern eine Eigenheit des Antwortformats (Kante liegt außerhalb des Rings).
- Für die übrigen der 24 Fälle ist das ungeprüft.

## Ziel

- Die Knoten ohne Kante in der Antwort sind benannt und je einem Fall zugeordnet: echte Waise im Modell oder Eigenheit des Antwortformats.
- `uidsAus` liefert alle Knoten eines Format-E-Slices, auch die ohne Kante.
- Die T-E2-Messung (`whiteboxMessung`) rechnet mit der vollständigen Kontextmenge.

## Umfang

- `scripts/whitebox-messung.mjs`: `uidsAus` liest bei Knoten-Operationen `semanticId` (Typ `add_node`), bei Kanten-Operationen `sourceId` und `targetId`. Das ungenutzte `op.id` entfällt. Kein zweiter Pfad.
- `tests/whitebox-messung.test.ts`: neuer Test mit einem Format-E-Slice, der einen Knoten ohne Kante enthält. Der Test ist vor der Änderung rot und danach grün (se-test: Rot zuerst sehen).
- Modell: `MOD-dev-scripts` hat keinen FUNC-Knoten für `whitebox-messung.mjs` und `graph_elements` findet keinen Knoten zu `uidsAus` oder `whiteboxMessung`. Der Umfang im Graphen ist darum `MOD-dev-scripts` und `REQ-messstand-nachvollziehbar` (wie bei CR-GC-1126, der dieselbe Messung baute).
- Nur wenn der Befund echte Waisen nennt: Folge-CR für den Modellfehler (siehe Abnahme 3).

## Abnahme

1. Die betroffenen Knoten sind benannt, je mit Zuordnung (echte Waise oder Eigenheit des Antwortformats). Beleg: Lauf von `whiteboxMessung` über die 60 CR-Commits mit einer Zählung der Knoten ohne Kante je `graph_context`-Antwort, Ergebnis im CR-Abschnitt „Im Bau entschieden".
2. `uidsAus` liest bei Knoten-Operationen `semanticId`. Der neue Test in `tests/whitebox-messung.test.ts` mit einem Knoten ohne Kante war vor der Änderung rot und ist danach grün. Beleg: Lauf der Datei vor und nach der Änderung.
3. Sind es echte Waisen, nennt der CR die Regel, die sie meldet (Prüfung mit `rules_get_violations({scope:"all"})`), oder legt einen Folge-CR für den Modellfehler an. Sind es keine Waisen, steht „keine Waisen" mit der Zählung aus 1.
4. `npm run type-check` grün; `npm run verify:code` grün für den Änderungssatz.

## Nicht in diesem CR

- Behebung echter Waisen im Modell: Folge-CR, falls Abnahme 1 welche findet.
- Änderung von `graph_context` (Ring, Ausgabeformat): die Antwort ist wie gebaut; die Messung liest sie falsch.
- Neuberechnung der alten T-E2-Ergebnisse in graphanalyze: eigener Auftrag dort.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
