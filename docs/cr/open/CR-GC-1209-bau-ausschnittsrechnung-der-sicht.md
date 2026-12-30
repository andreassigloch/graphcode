# CR-GC-1209: Bau: Ausschnittsrechnung der Sicht

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Die Funktion Ausschnittsrechnung steht im Modell ohne Code. Messung am echten Modell (graphcode, 2584 Knoten): 190 Elemente mit mehr als einem Elternteil, 45 Flüsse mit mehreren Verbrauchern, Zuordnung zeigt vom Kind zum Elternteil.

## Ziel

Aus Freigabe und Graph je Stand entsteht der Ausschnitt: Elemente mit umgebendem Element und Prüfwert, Kanten mit Kennungen, fehlende Kennungen.

## Umfang

Träger und Anforderungen: FUNC-sicht-ausschnitt; Anforderungen REQ-sicht-ausschnitt-aus-definition, REQ-sicht-ausschnitt-elemente, REQ-sicht-ausschnitt-fluss, REQ-sicht-ausschnitt-nennt-fehlendes, REQ-sicht-ausschnitt-pruefwert. Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

Voraussetzung: `@sigloch/graph-api-core` in einer veröffentlichten, gepinnten Version, die die Sicht-Verträge (`sicht.ts`) trägt. Kein `npm link`. Verträge nur aus diesem Paket.

## Abnahme

- Jede Abnahme (`verify`) der genannten Anforderungen läuft grün und ist über `testRefs` gebunden (`graph_test_ingest`).
- Ein Testfall je Anforderung zusätzlich am eingefrorenen echten Modell (Fixture), nicht nur an Handbeispielen: Element mit zwei Eltern, Fluss mit mehreren Verbrauchern, Elternteil am Ziel der Kante.
- Vertragstest TEST-vertrag-sicht-ausschnitt gebunden; Integrationstest je berührtem Fluss.

## Nicht in diesem CR

Unterschied zweier Stände, Zeichnen.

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
