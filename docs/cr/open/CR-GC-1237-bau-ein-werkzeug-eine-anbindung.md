# CR-GC-1237: Bau: Ein Werkzeug, eine Anbindung

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Teil von CR-GC-1221 (Altbestand richten). Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12, §10.

## Befund

Je Modul bindet eine Sammelfunktion mehrere Werkzeuge an (`bindReportTools`, `bindSuggestTools`, `bindTestReportTools`, `bindExportTools`, `bindMetricsTools`, `bindSichtTools`). Sie steht nicht im Modell, ebenso wenig `ToolPort`, `handler`, `strengesSchema`, `bindToolsWithContext`, `buildMcpServer`, `openMeasured`.

## Ziel

Jedes Werkzeug hat eine eigene Anbindung, die seine Funktion im Modell realisiert; Kommandos gehen denselben Weg.

## Umfang

Sammelfunktionen aufteilen und die Werkzeug-FUNC daran verankern; Werkzeug-Umgebung mit Vertrag; ein Einstieg für das Anbinden.

## Abnahme

RC-13 nennt keine der genannten Funktionen. Werkzeugliste und Antworten unverändert.

## Nicht in diesem CR

Umlagern bestehender Funktionen zwischen Blöcken (ITEM-2026-2130, eigener Schritt). Neue Regeln oder Elementtypen. Veröffentlichung.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/strang/altbestand/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
