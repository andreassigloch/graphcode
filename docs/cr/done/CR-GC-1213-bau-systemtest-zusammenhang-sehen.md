# CR-GC-1213: Bau: Systemtest Zusammenhang sehen

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Der Use Case Zusammenhang sehen hat keine Abnahme, die ihn von außen Schritt für Schritt durchläuft.

## Ziel

Der Use Case Zusammenhang sehen läuft über das Werkzeug eines Wegwerf-Hosts auf einem Wegwerf-Repo durch; seine Anforderung auf Ebene des Use Case ist abgenommen.

## Umfang

Träger und Anforderungen: UC-zusammenhang-sehen, REQ-systemtest-zusammenhang-sehen, REQ-zusammenhang-im-bild, REQ-systemtest-je-anwendungsfall; Anforderungen REQ-systemtest-zusammenhang-sehen, REQ-zusammenhang-im-bild, REQ-systemtest-je-anwendungsfall. Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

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

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Drei Testdateien, je Abnahme eine (R-29): `sicht-systemtest-zusammenhang`, `sicht-zusammenhang-im-bild`, `sicht-systemtest-je-anwendungsfall`. Kein Produktcode geändert.
- Wegwerf-Host als gemeinsamer Helfer `tests/helpers/sicht-host.ts` (gebautes `dist/cli.js mcp`, Viewer abgeschaltet), damit CR-GC-1214 bis 1217 ihn nutzen.
- Die Schritte des Nutzers laufen nur über Werkzeuge des Hosts: Elemente suchen, Kanten abfragen, ein Ruf `graph_sicht`. Testmodell ist ein erfundener Laden (Kasse, Lager, Versand).
- Probe-Fragen: drei Fragen zum Aufbau, aus den Chat-Protokollen nachformuliert, nicht zitiert (das Repo ist öffentlich): Aufrufer von `graph_suggest`, Schreiber und Leser des Snapshot-Stempels, Zusammenhang der Module.
- Zahlen und Linien zählt der Test selbst aus der eingefrorenen Kopie, nicht mit der Rechnung des Graph-Kerns, sonst prüfte die Rechnung sich selbst.
- `sicht-systemtest-je-anwendungsfall` liest den lebenden Snapshot, weil das Modell sein Gegenstand ist (FAQ `test-kein-live-zustand`, Abgleichtest).

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/dev/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
