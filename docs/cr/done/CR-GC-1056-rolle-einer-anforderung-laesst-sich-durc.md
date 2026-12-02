# CR-GC-1056: Rolle einer Anforderung laesst sich durch das Gate nicht zuruecknehmen (role null faellt an R-08); REQ-graph-snapshot-per-commit traegt mitigation ohne Risiko

**Erstellt:** 2026-12-02
**Item:** bok/items/ITEM-2026-883.json (Lane: graph)

---

## Root Cause

`REQ-graph-snapshot-per-commit` trägt `role: "mitigation"`, hat aber keine Kante auf ein Risiko; das Modell hat keinen
RISK-Knoten. CR-GC-803 (Zeile 41-42) hält den Befund fest. ITEM-2026-883 meldete zudem, dass sich die Rolle durch das
Gate nicht zurücknehmen ließ (`role null` fiel an R-08). Seit CR-SM-444 (contracts 12.18.0) lässt der Parser
`@key null` als Entfernen durch (FAQ `attribut-aendern-entfernen`); ob das Gate den Zug heute annimmt, ist nicht am
echten Gate geprüft.

## Solution

Ein Modellzug im Hauptordner, `skill: "se-bau"`: `~ REQ-graph-snapshot-per-commit` mit `@role null`.
Zuerst als Trockenlauf. Lehnt das Gate ihn ab, ist das ein Befund für contracts oder das Gate: Der CR nennt dann
die Antwort wörtlich, und ein Folge-Item entsteht.

## Impact

Ein Attribut an einem Knoten. Kein Code.

## Akzeptanz

1. `REQ-graph-snapshot-per-commit` trägt kein `role` mehr.
2. `rules_evaluate` meldet am Knoten keinen neuen Befund (R-08 eingeschlossen).

## Entscheidungen

keine

## Ergebnis

Trockenlauf am 2026-12-02 (Modell v1703): `success: true`, keine Befunde, `tier: auto-apply`. Danach angewendet
(Modell v1716), zusammen mit der relation-Kante des CR. `REQ-graph-snapshot-per-commit` trägt `role: null` (Grabstein, FAQ `attribut-aendern-entfernen`);
`rules_get_violations` meldet am Knoten nichts. Das Gate nimmt `@role null` an; kein Folge-Item.

---

## Umfang laut `graph_impact`

Wurzel: REQ-graph-snapshot-per-commit. Braucht eine laufende graphcode-Sitzung.
