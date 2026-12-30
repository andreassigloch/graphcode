# CR-GC-1208: Bau: Sicht-Ablage löst Namen und Stände auf

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Die Funktion Sicht-Ablage steht im Modell (Stand 2260) ohne Code: kein realRef, keine Testdatei (R-20, R-19).

## Ziel

Eine Sicht-Anfrage wird abgelegt oder zu Freigabe und Graphen je Stand aufgelöst; jeder Fehlergrund kommt als Rückmeldung zurück.

## Umfang

Träger und Anforderungen: FUNC-sicht-ablage; Anforderungen REQ-sicht-ablage-name, REQ-sicht-ablage-staende, REQ-sicht-aufloesung-staende, REQ-sicht-vorschlag-als-stand, REQ-sicht-vorschlag-uebernommen, REQ-sicht-ablage-fehler. Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

Voraussetzung: `@sigloch/graph-api-core` mit den Sicht-Verträgen (`sicht.ts`). Im Strang zeigt der Verweis von Arbeitsordner zu Arbeitsordner (FAQ `link-modus-bedienen`), kein `npm link`; geschlossen wird gegen die veröffentlichte Version, deren Untergrenze derselbe Commit hebt. Verträge nur aus diesem Paket.

## Abnahme

- Jede Abnahme (`verify`) der genannten Anforderungen läuft grün und ist über `testRefs` gebunden (`graph_test_ingest`).
- Je berührtem Fluss ein Integrationstest: FLOW-sicht-anfrage (Eingang), FLOW-sicht-rueckmeldung und der Fluss zur Ausschnittsrechnung (Ausgang), je gegen das Zod-Schema geparst.
- Vertragstests TEST-vertrag-sicht-anfrage, TEST-vertrag-sicht-aufgeloest, TEST-vertrag-sicht-rueckmeldung gebunden.

## Nicht in diesem CR

Rechnen und Zeichnen (eigene CRs). Werkzeug an der Schnittstelle des Hosts (CR der Kette).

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
