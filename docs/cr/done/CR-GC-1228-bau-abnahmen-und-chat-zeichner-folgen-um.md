# CR-GC-1228: Bau: Abnahmen und Chat-Zeichner folgen Umhängen und Kennungen unter eingerollten Kästen

**Erstellt:** 2026-12-30

---

## Befund

Die Unterschiedsrechnung liegt in `@sigloch/graph-api-core`; ihre Regeln stehen hier im Modell. Gemessen am Viewer (graph-view-edit CR-GVE-424): ein nur umgehängtes Element zählte unter eingerollten Kästen als entfällt und neu, ein Element, das zwischen sichtbar und eingerollt wandert, trug selbst neu oder entfällt, und `darunter` trug nur Anzahlen. Die Anforderungen sind geändert: REQ-sicht-unterschied-darunter, REQ-sicht-unterschied-zwei-staende, SCHEMA-sicht-befund. Messung: `/Users/andreas/Developer/strang/sicht/bericht-spez-unterschied-umhaengen.md`.

## Ziel

Abnahmen, Vertragstest und Chat-Zeichner folgen den geänderten Anforderungen.

## Umfang

- Voraussetzung: die veröffentlichte Version von `@sigloch/graph-api-core` mit CR-SM-545 (sigloch-modules), in `package.json` als Untergrenze angehoben. Veröffentlichung nur auf Freigabe des Auftraggebers; ohne sie nicht beginnen (kein `npm link`).
- `tests/sicht-unterschied-darunter.test.ts` und `tests/sicht-unterschied-zwei-staende.test.ts` auf die Texte der Abnahmen ziehen, vor dem Anheben der Version rot gesehen; Hilfen in `tests/helpers/sicht-ausschnitte.ts`.
- `tests/vertrag/SCHEMA-sicht-befund.vertrag.test.ts` neu erzeugen (`npx graphcode vertragstest SCHEMA-sicht-befund`).
- `src/projections/sicht-zeichnen.ts` (`zaehlText`): die Anzahl ist die Länge der Liste. Die Wörter neu, entfällt, geändert bleiben; die Zeichner-Abnahmen mit festen Befunden auf Listen ziehen.
- Keine Ausgleichsrechnung hier: Marken und Listen kommen aus dem Kern.

## Abnahme

- TEST-sicht-unterschied-darunter und TEST-sicht-unterschied-zwei-staende grün mit den neuen Fällen.
- TEST-sicht-bild-marken grün: unverändert derselbe Wortlaut der Zählung.
- Volle Suite grün bis auf benannten Vorbestand, Regelfehler 0.

## Nicht in diesem CR

- Keine Änderung am Kern (CR-SM-545).
- Kein Vergleich von Kantenattributen.
- Viewer (CR-GVE-424).

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Was sieht der Chat-Nutzer nach dem Umhängen? | geändert statt neu und entfällt, an beiden Kästen und am sichtbaren Element. | Das Element gibt es in beiden Ständen; neu und entfällt wären falsch. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Koordinator, nach der Veröffentlichung von graph-api-core 6.4.0: Untergrenze in `package.json` auf `^6.4.0` gehoben, Paket aus der Registry statt aus dem Nachbarordner. Volle Suite gegen das veröffentlichte Paket: 14725 von 14727 grün; die zwei roten behoben (neue Testdateien nachgemessen; `tests/sicht-werkzeug-schritte.test.ts` liest die ausgelieferten Dateien des Kerns statt dessen Quelltext, den das Paket nicht ausliefert).
- Rot der Abnahmen der Unterschiedsrechnung gegen den Kern 6.3.0 gesehen (Vitest-Alias auf das installierte Paket des Hauptordners), weil der Nachbarordner den neuen Kern schon trägt.
- Die festen Befunde der Zeichner-Abnahmen tragen Listen gleicher Länge wie die früheren Anzahlen; der erwartete Wortlaut ist unverändert.
- Zusätzliche `relation`-Kanten des CR auf FUNC-sicht-zeichnen und SCHEMA-sicht-befund: beide Träger ändern sich mit diesem CR.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2326, Tiefe 1, Wurzeln: `FUNC-sicht-unterschied`, `SCHEMA-sicht-befund`._

Reichweite: 5 Elemente (FLOW 3, FUNC 2); Blackbox-Rand 2, nicht geoeffnet.

Dateien (realRef, 2):
- packages/graph-api-core/src/sicht-unterschied.ts
- packages/graph-api-core/src/sicht.ts

Tests (`graph_tests`, 8):
- tests/sicht-unterschied-darunter.test.ts
- tests/sicht-unterschied-ein-stand.test.ts
- tests/sicht-unterschied-eingabe.test.ts
- tests/sicht-unterschied-fehlend.test.ts
- tests/sicht-unterschied-fluesse.test.ts
- tests/sicht-unterschied-zwei-staende.test.ts
- tests/vertrag/SCHEMA-sicht-ausschnitt.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-befund.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
