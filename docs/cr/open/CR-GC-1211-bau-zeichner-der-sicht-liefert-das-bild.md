# CR-GC-1211: Bau: Zeichner der Sicht liefert das Bild

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Die Funktion Zeichner steht im Modell ohne Code. Messung am echten Modell: Namen bis 1145 Zeichen, längstes Wort 60 Zeichen, ein ganzer Use Case bis 197 Elemente.

## Ziel

Aus dem Befund entsteht ein SVG-Bild, 390 px breit, mit Kennungen, Marken, Kopfzeile der Stände und den fehlenden Kennungen.

## Umfang

Träger und Anforderungen: FUNC-sicht-zeichnen; Anforderungen REQ-sicht-bild-form, REQ-sicht-bild-handylesbar, REQ-sicht-bild-kennung, REQ-sicht-bild-nur-ausschnitt, REQ-sicht-bild-nennt-stand, REQ-sicht-bild-fehlend, REQ-sicht-bild-marken, REQ-sicht-bild-vorschlag-getrennt, REQ-sicht-bild-kantenzeile, REQ-sicht-bild-eingabe. Neu: eine reine Funktion `sichtZeichnen(befund: unknown): SichtBild` in `src/projections/sicht-zeichnen.ts`; sie parst den Befund gegen `SichtBefundSchema`, ein Verstoß wirft, und sie liest weder Dateien noch die Uhr. Farben, Größe des Einzugs und Schriftart sind Gestaltung des Baus innerhalb der drei Invarianten (`SichtBildbreiteSchema`, `SichtSchriftgroesseSchema`, `SichtRahmenbreiteSchema`). Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

Voraussetzung: `@sigloch/graph-api-core` mit den Sicht-Verträgen (`sicht.ts`). Im Strang zeigt der Verweis von Arbeitsordner zu Arbeitsordner (FAQ `link-modus-bedienen`), kein `npm link`; geschlossen wird gegen die veröffentlichte Version, deren Untergrenze derselbe Commit hebt. Verträge nur aus diesem Paket.

## Abnahme

- Jede Abnahme (`verify`) der genannten Anforderungen läuft grün und ist über `testRefs` gebunden (`graph_test_ingest`).
- Die Abnahme der Lesbarkeit läuft zusätzlich mit einem Namen von 1145 Zeichen und einem Wort von 60 Zeichen (Werte der Messung).
- Bildprüfung nach `se-test-ui`: geprüft wird das gezeichnete Bild, nicht nur das Vorhandensein von Knoten im SVG.
- Vertragstest TEST-vertrag-sicht-bild gebunden; Integrationstest für FLOW-sicht-bild.

## Nicht in diesem CR

Ein Größenziel für das Bild (Stufe 1 hat keines; die Höhe wächst). Anzeige im Viewer (graph-view-edit).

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
