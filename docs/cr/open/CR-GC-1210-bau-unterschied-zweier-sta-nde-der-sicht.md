# CR-GC-1210: Bau: Unterschied zweier Stände der Sicht

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Die Funktion Unterschied steht im Modell ohne Code.

## Ziel

Aus ein oder zwei Ausschnitten entsteht der Befund: je Element und Kante unverändert, hinzugekommen, weggefallen oder geändert; fehlend nur bei Fehlen in jedem Stand.

## Umfang

Träger und Anforderungen: FUNC-sicht-unterschied; Anforderungen REQ-sicht-unterschied-ein-stand, REQ-sicht-unterschied-zwei-staende, REQ-sicht-unterschied-fehlend. Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

Voraussetzung: `@sigloch/graph-api-core` in einer veröffentlichten, gepinnten Version, die die Sicht-Verträge (`sicht.ts`) trägt. Kein `npm link`. Verträge nur aus diesem Paket.

## Abnahme

- Jede Abnahme (`verify`) der genannten Anforderungen läuft grün und ist über `testRefs` gebunden (`graph_test_ingest`).
- Vertragstest TEST-vertrag-sicht-befund gebunden; Integrationstest je berührtem Fluss.

## Nicht in diesem CR

Zeichnen der Marken.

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
