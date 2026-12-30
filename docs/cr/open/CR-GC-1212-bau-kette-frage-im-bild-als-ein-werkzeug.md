# CR-GC-1212: Bau: Kette Frage im Bild als ein Werkzeug des Hosts

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Die vier Funktionen der Kette sind einzeln gebaut, aber nicht verbunden und von außen nicht aufrufbar.

## Ziel

Die Ablaufsteuerung erreicht die Kette über genau ein Werkzeug des Hosts: Sicht-Anfrage hinein, Bild oder Rückmeldung heraus.

## Umfang

Träger und Anforderungen: REQ-kette-frage-im-bild-durchlauf, UC-zusammenhang-sehen; Anforderungen REQ-kette-frage-im-bild-durchlauf. Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

Voraussetzung: `@sigloch/graph-api-core` mit den Sicht-Verträgen (`sicht.ts`). Im Strang zeigt der Verweis von Arbeitsordner zu Arbeitsordner (FAQ `link-modus-bedienen`), kein `npm link`; geschlossen wird gegen die veröffentlichte Version, deren Untergrenze derselbe Commit hebt. Verträge nur aus diesem Paket.

Reihenfolge: nach CR-GC-1208, CR-GC-1209, CR-GC-1210 und CR-GC-1211 (die vier Funktionen der Kette; untereinander unabhängig, eine Gruppe).

## Abnahme

- Jede Abnahme (`verify`) der genannten Anforderungen läuft grün und ist über `testRefs` gebunden (`graph_test_ingest`).
- TEST-kette-frage-im-bild-durchlauf: jede Zwischenübergabe gegen ihr Zod-Schema geparst.
- Das Werkzeug steht in der Werkzeugliste des Hosts und in der Anleitung (`graph_help`).

## Nicht in diesem CR

Systemtests je Use Case (eigene CRs).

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
