# CR-GC-1217: Bau: Systemtest Sicht wieder aufrufen

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Der Use Case Sicht wieder aufrufen hat keine Abnahme, die ihn von außen Schritt für Schritt durchläuft.

## Ziel

Der Use Case Sicht wieder aufrufen läuft über das Werkzeug eines Wegwerf-Hosts auf einem Wegwerf-Repo durch; seine Anforderung auf Ebene des Use Case ist abgenommen.

## Umfang

Träger und Anforderungen: UC-sicht-aufrufen, REQ-systemtest-sicht-aufrufen, REQ-sicht-wieder-aufrufbar; Anforderungen REQ-systemtest-sicht-aufrufen, REQ-sicht-wieder-aufrufbar. Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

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
| Was bleibt an einer festen Sicht mit Vorschlag fest? (Koordinator) | Basisstand und Änderungssatz bleiben fest; ob der Vorschlag offen oder übernommen ist, sagt die Sicht nach dem Stand heute. Die Änderung bleibt nach der Annahme im Bild sichtbar (Marken neu, entfällt, geändert gegen den festen Basisstand). | REQ-sicht-vorschlag-uebernommen nimmt den Graphen des Hosts als Maßstab; der Auftraggeber will an einer festen Sicht die Änderung auch nach der Annahme sehen und erfahren, dass sie angenommen ist. Ein eingefrorenes Merkmal wäre eine Vertragsänderung im Graph-Kern. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- REQ-sicht-wieder-aufrufbar und TEST-sicht-wieder-aufrufbar im Wortlaut des Koordinators; kein Produktcode.
- Zwei Testdateien, je Anforderung eine: `tests/sicht-systemtest-aufrufen.test.ts` (Ablauf als Nutzer mit fester, festgehaltener und folgender Sicht) und `tests/sicht-wieder-aufrufbar.test.ts` (fest, Commit, folgend, zwei feste Sichten mit Vorschlag; der zweite Satz der Festlegung je angelegtem, gelöschtem und geändertem Element).
- `starteSichtHost` bekam `neuStarten()`: Er wartet auf das Prozessende des alten Hosts, sonst hängt sich der neue nur an ihn.
- „Dasselbe Bild“ misst der Test am ersten Aufrufen nach der Ablage, denn `ablegen` liefert selbst kein Bild.
- Rot wurde an verfälschten Dateien in `dist/` gezeigt.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/dev/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
