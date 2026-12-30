# CR-GC-1214: Bau: Systemtest Änderung sehen

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Der Use Case Änderung sehen hat keine Abnahme, die ihn von außen Schritt für Schritt durchläuft.

## Ziel

Der Use Case Änderung sehen läuft über das Werkzeug eines Wegwerf-Hosts auf einem Wegwerf-Repo durch; seine Anforderung auf Ebene des Use Case ist abgenommen.

## Umfang

Träger und Anforderungen: UC-aenderung-sehen, REQ-systemtest-aenderung-sehen, REQ-aenderung-im-bild; Anforderungen REQ-systemtest-aenderung-sehen, REQ-aenderung-im-bild. Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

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
| Zählt eine reine Attributänderung an einer Kante als Änderung im Bild? | Nein. Ausgezeichnet werden hinzugekommene und weggefallene Kanten. | Der Graph-Kern vergleicht keine Kantenattribute (CR-SM-545); REQ-aenderung-im-bild sagt es jetzt ausdrücklich. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Die drei Züge des Systemtests gehen durch `graph_mutate` des Wegwerf-Hosts, so wie TEST-systemtest-aenderung-sehen sie nennt; der neue Fluss bringt sein SCHEMA mit, weil das Gate ihn sonst ablehnt (R-18).
- Die Frage gibt die Funktionen des Commit-Stands und von heute frei: den alten Stand liest der Test aus der Versionsverwaltung, sonst fehlte das Gelöschte im Bild.
- TEST-aenderung-im-bild vergleicht zwei Commits (nicht Commit und heute) und rechnet den Sollwert aus den beiden Modellen selbst, nicht aus der Rechnung des Graph-Kerns.
- Die Zählzeile unter einem eingerollten Kasten ist mit abgenommen: sie ist dort die einzige Auskunft über die Änderung darunter.
- `committeModell` committet auch einen unveränderten Stand, damit zwei gleiche Stände zwei Commits sind.
- Kein Produktcode geändert; Rot wurde an verstellten Dateien in `dist/` gezeigt.
- Koordinator: REQ-aenderung-im-bild eingeengt auf hinzugekommene und weggefallene Kanten; eine Kante, an der sich nur ein Attribut ändert, wird nicht ausgezeichnet. Grund: Der Graph-Kern 6.4.0 vergleicht keine Kantenattribute (CR-SM-545), und der Text verspricht nur, was die Abnahme prüft.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/dev/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
