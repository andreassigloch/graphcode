# CR-GC-1216: Bau: Systemtest Zum Bild nachfragen

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Der Use Case Zum Bild nachfragen hat keine Abnahme, die ihn von außen Schritt für Schritt durchläuft.

## Ziel

Der Use Case Zum Bild nachfragen läuft über das Werkzeug eines Wegwerf-Hosts auf einem Wegwerf-Repo durch; seine Anforderung auf Ebene des Use Case ist abgenommen.

## Umfang

Träger und Anforderungen: UC-bild-nachfragen, REQ-systemtest-bild-nachfragen, REQ-nachfrage-aus-modell; Anforderungen REQ-systemtest-bild-nachfragen, REQ-nachfrage-aus-modell. Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

Voraussetzung: `@sigloch/graph-api-core` mit den Sicht-Verträgen (`sicht.ts`). Im Strang zeigt der Verweis von Arbeitsordner zu Arbeitsordner (FAQ `link-modus-bedienen`), kein `npm link`; geschlossen wird gegen die veröffentlichte Version, deren Untergrenze derselbe Commit hebt. Verträge nur aus diesem Paket.

Reihenfolge: nach CR-GC-1212 (Kette und Werkzeug); die Meilensteine der Use Cases folgen einander.

## Abnahme

- Jede Abnahme (`verify`) der genannten Anforderungen läuft grün und ist über `testRefs` gebunden (`graph_test_ingest`).
- Der Systemtest startet einen eigenen Host über einem isolierten Repo und beendet ihn; er schreibt nicht in dieses Repo.

## Nicht in diesem CR

Anzeige im Viewer.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Worauf antwortet die Nachfrage zum Bild? | Die Abfrage des Modells antwortet für den Stand heute; eine Kennung, die heute fehlt, liefert keinen Treffer. Dass sie fehlt, sagt das Bild nur, wenn es allein den Stand heute, den Stand heute als Vergleich oder einen Vorschlag auf dem Stand heute zeigt; sonst sagt es die Abfrage. | Stufe 1 liest über die Abfrage keine anderen Stände; eine Auszeichnung heute fehlender Kennungen in Bildern fester Stände wäre neues Verhalten in Befund und Zeichner und wird dem Auftraggeber als Erweiterung vorgelegt. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Zwei Testdateien, je Anforderung eine: `tests/sicht-systemtest-nachfragen.test.ts` (Ablauf als Nutzer, auch der feste Stand) und `tests/sicht-nachfrage-aus-modell.test.ts` (je Kennung ein Treffer oder ausgewiesen, für die drei Bildarten mit Stand heute). Gemeinsam ist der Helfer `tests/helpers/sicht-nachfrage.ts`.
- Die Nachfrage im Test: eine Kennung der Form `A -art-> B` über `graph_get_edges` an A, jede andere über `graph_get_node`. Kein Produktcode.
- REQ- und TEST-Texte nach der Entscheidung oben (Wortlaut der REQ vom Koordinator).

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/dev/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
