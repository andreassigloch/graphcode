# CR-GC-1209: Bau: Ausschnittsrechnung der Sicht

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Die Funktion Ausschnittsrechnung steht im Modell ohne Code. Der Viewer (graph-view-edit) rechnet Platzierung und Verbindungen heute selbst; es soll genau eine Rechnung geben, die jeder Zeichner ruft (Entscheidung 5 des Auftraggebers, 2026-12-30). Messung am echten Modell (graphcode, 2584 Knoten): 190 Elemente mit mehr als einem Elternteil, 45 Flüsse mit mehreren Verbrauchern, Zuordnung zeigt vom Kind zum Elternteil.

## Ziel

Aus Freigabe und Graph je Stand entsteht der Ausschnitt: Elemente mit umgebendem Element, bei einem Gelenk mit seinen Eltern, und Prüfwert, Kanten mit Kennungen, fehlende Kennungen. Der Code der Rechnung liegt im Graph-Kern (`@sigloch/graph-api-core`, Eintritt `./browser`, gebaut in CR-SM-540 von sigloch-modules); graphcode ruft sie aus dem Modul projections und führt hier die Abnahmen gegen das Paket. Die Funktion bekommt im Modell `external: true` und `realRef` auf das Symbol im Paket (Muster FUNC-chain-metrics); einen zweiten Knoten für dasselbe Symbol gibt es nicht.

## Umfang

Träger und Anforderungen: FUNC-sicht-ausschnitt; Anforderungen REQ-sicht-ausschnitt-aus-definition, REQ-sicht-ausschnitt-elemente, REQ-sicht-ausschnitt-fluss, REQ-sicht-ausschnitt-umgebung, REQ-sicht-ausschnitt-nennt-fehlendes, REQ-sicht-ausschnitt-pruefwert, REQ-sicht-ausschnitt-eingabe. Symbol im Paket: `sichtAusschnitt` in `packages/graph-api-core/src/sicht-ausschnitt.ts`. Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

Voraussetzung: `@sigloch/graph-api-core` mit den Sicht-Verträgen (`sicht.ts`) und der Ausschnittsrechnung. Im Strang zeigt der Verweis von Arbeitsordner zu Arbeitsordner (FAQ `link-modus-bedienen`), kein `npm link`; geschlossen wird gegen die veröffentlichte Version, deren Untergrenze derselbe Commit hebt. Verträge nur aus diesem Paket.

## Abnahme

- Jede Abnahme (`verify`) der genannten Anforderungen läuft grün und ist über `testRefs` gebunden (`graph_test_ingest`).
- Ein Testfall je Anforderung zusätzlich am eingefrorenen echten Modell (Fixture), nicht nur an Handbeispielen: Element mit zwei Eltern, Fluss mit mehreren Verbrauchern, Elternteil am Ziel der Kante.
- Gleichheit mit dem Viewer: für die vier Gliederungen des Viewers (Modul, Funktion, Use Case, Anforderung) ergibt die Rechnung am eingefrorenen Modell dieselben Eltern-Kind-Paare wie der Viewer heute (Messung `graphanalyze/werkzeuge/gve/messung-gliederung-als-deklaration.mjs`: gleich bis auf den Rahmen der Wurzel und die Sammelknoten der Anforderungen).
- Vertragstest TEST-vertrag-sicht-ausschnitt gebunden; Integrationstest je berührtem Fluss.

## Nicht in diesem CR

Unterschied zweier Stände, Zeichnen. Der Umbau des Viewers auf diese Rechnung ist ein eigener Auftrag in graph-view-edit.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/dev/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
