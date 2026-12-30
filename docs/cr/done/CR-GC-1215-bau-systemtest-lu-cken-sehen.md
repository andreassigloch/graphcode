# CR-GC-1215: Bau: Systemtest Lücken sehen

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Der Use Case Lücken sehen hat keine Abnahme, die ihn von außen Schritt für Schritt durchläuft.

## Ziel

Der Use Case Lücken sehen läuft über das Werkzeug eines Wegwerf-Hosts auf einem Wegwerf-Repo durch; seine Anforderung auf Ebene des Use Case ist abgenommen.

## Umfang

Träger und Anforderungen: UC-luecke-sehen, REQ-systemtest-luecke-sehen, REQ-luecke-im-bild; Anforderungen REQ-systemtest-luecke-sehen, REQ-luecke-im-bild. Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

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

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Kein Produktcode geändert: Werkzeug, Sicht-Ablage und Zeichner leisten den Use Case. Rot gesehen an verstellten Dateien (Systemtest an `dist/`, die Abnahme am Wegwerf-Store an `src/`, weil sie von dort lädt).
- „Was dem Modell fehlt" prüft der Systemtest als hinzukommende und geänderte Elemente. Ein Vorschlag, der löscht, ist nicht abgenommen: nach der Annahme meldet dieselbe Anfrage mit Basis heute `aenderungssatz-ungueltig` statt „übernommen" (offener Punkt zu REQ-systemtest-luecke-sehen).
- „Verwerfen" ist kein eigener Zug: der Vorschlag wird nicht angewendet; geprüft ist, dass Modell und Stand heute danach nichts davon tragen.
- „Getrennt vom Bestand" heißt im Test: Marke `vorschlag`, Markenwort, Hinweiszeile und zweiter Kopf; Bestand ohne Marke.
- Die Basis ist „heute": nur so trägt das Bild nach der Annahme keine Marke (gegen einen Commit als Basis stehen die angenommenen Elemente als hinzugekommen da).
- `elementeImBild` und `kantenImBild` nach `tests/helpers/sicht-befund.ts` gezogen, der Systemtest Zusammenhang importiert sie.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/dev/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
