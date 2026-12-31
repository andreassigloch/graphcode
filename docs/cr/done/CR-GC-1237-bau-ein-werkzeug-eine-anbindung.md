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

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Ein Werkzeug, eine Anbindung: je Werkzeug eine exportierte Fabrik statt Sammel-Fabriken. Zwölf Funktionen hängen jetzt an ihrer eigenen Fabrik.
- `import-code` und `import-sysml` rufen den Export über denselben Werkzeug-Kontext wie der Host. Ein zweiter Weg zum Export entfällt.
- `openMeasured` weist ein unbekanntes Optionsfeld ab. Bisher blieb ein Tippfehler im Feldnamen ohne Folge.
- FUNC-eingebetteter-server, FUNC-messaufbau und FUNC-import-code-verb stehen auf der Altlast der Typbindung. Bei FUNC-import-code-verb beschreibt der Anfrage-Vertrag das ganze Kommando statt der Optionen; das war vorher „nicht prüfbar“ und ist jetzt sichtbar.
- RD-04 bleibt an FUNC-block-speicherwerk und MOD-surface offen: beide lagen schon über der Grenze, Umlagern ist nicht beauftragt.

---

## Umfang laut `graph_impact`

- Neu: FUNC-eingebetteter-server (REQ-eingebetteter-server-gleiche-werkzeuge), FUNC-messaufbau (REQ-messung-mit-herkunft), SCHEMA-messaufbau-anfrage, SCHEMA-messung-stempel, acht Flüsse.
- Entfallen: FLOW-bind-request-import-sysml, die Sammel-Fabriken der Werkzeuge, die ungenutzte Funktion `rawShapeOf`.
- Angepasst: FLOW-bind-request-import-code geht an FUNC-tool-context; FLOW-tool-context hat fünf weitere Abnehmer.
- RC-13: 42 vorher, 33 nachher. RC-12: 0.
