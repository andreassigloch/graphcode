# CR-GC-1084: Verben render sysml und import-sysml

**Erstellt:** 2026-12-04
CR-SM-471 Schritt 4, CR-GC-1076

---

## Ausgangslage

CR-GC-1076 legt fest, dass graphcode ein Modell als SysML-v2-Text schreibt und liest. Das Paket `@sigloch/sysml` 0.1.0
(sigloch-modules, CR-SM-471) liefert `exportiereSysml(graph) → {text, nichtExportiert}` und
`importiereSysml(text) → {graph, befunde}`. Dieser CR ist Schritt 4 aus CR-SM-471: die beiden Verben in graphcode.

## Änderung

1. `graphcode render sysml [--out <datei>]` schreibt `docs/views/<name>.sysml` (`<name>` = Name des Repos im Graph).
   Jedes Element, das der Export nicht schreibt, steht mit Grund in der Meldung auf stderr. Das Verb schreibt nichts in den Graphen.
2. `graphcode import-sysml <datei> [--apply]` liest die Datei, bildet sie mit `importiereSysml` ab und legt nur an,
   was im Graphen fehlt (Knoten nach uid, Kanten nach Quelle, Typ, Ziel). Es ändert und löscht nichts, nie Reseed.
   Ohne `--apply` fährt es den Trockenlauf durchs Gate und schreibt nichts (Entscheidung Koordinator 2026-12-04).
   Mit `--apply` schreibt es durch `graph_mutate` (Tool-Schicht, Audit) und danach `graph_export`.
   Die Befunde des Imports und das Urteil des Gates stehen in der Meldung.
3. `@sigloch/sysml ^0.1.0` als dependency. Das Paket bekommt keinen Knoten im Graphen, wie contracts und graph-api-core.

## Modell

Unter `UC-model-exchange`: je Verb eine FCHAIN, eine FUNC (MOD-surface), eine REQ mit TEST, eine FLOW mit SCHEMA der
Zusammenfassung an `ACTOR-auftraggeber`. Die Verträge des Pakets stehen nur im Code: kein modellierter FLOW trägt sie.

## Umsetzung (2026-12-04)

- `src/surface/sysml-verbs.ts`: `executeRenderSysml`, `executeImportSysml`, `fehlendeKommandos`; Verträge
  `RenderSysmlOptionenSchema`, `ImportSysmlOptionenSchema` (Eingang, am Eingang geparst), `RenderSysmlSummarySchema`,
  `ImportSysmlSummarySchema` (Ausgang, vom Erzeuger geparst).
- `src/cli.ts`, `src/surface/cli-args.ts`: `render sysml [--out]`, `import-sysml <datei> [--apply]`.
- Modell: je Verb ein Aufruf-FLOW aus `FUNC-cli-dispatch` mit Optionen-SCHEMA; die Antwort von `graph_mutate` an
  `FUNC-import-sysml-verb` als FLOW (RC-09). Vertragstests der vier SCHEMA aus `graphcode vertragstest`.
- Reparatur: 138 Kanten trugen `weight` als Text `"1"` (Format-E-Codec von graph-api-core bis 6.1.0, behoben in 6.1.1,
  CR-SM-480/sigloch-modules). Per `graph_mutate` auf Zahl gesetzt, graph-api-core auf ^6.1.1 nachgezogen.
  `tests/codec.roundtrip.test.ts` baute seine Erwartung mit `String(weight)`; er hält jetzt die Zahl wie `traceToEdge`.
- Nachgezogen: `tests/rc04.surface-erzeuger-parst.test.ts` (17 Verben), `tests/typbindung/bindungen.ts` und
  `tests/vertrag/SCHEMA-cli-command.vertrag.test.ts` (beide erzeugt).

### Dateigrenze überschritten

17 Dateien statt 10: 10 von Hand (package.json, src/cli.ts, src/surface/cli-args.ts, src/surface/sysml-verbs.ts,
tests/render-sysml.test.ts, tests/import-sysml.test.ts, tests/fixtures/sysml-beispiel.ts,
tests/rc04.surface-erzeuger-parst.test.ts, tests/codec.roundtrip.test.ts, dieser CR) und 7 erzeugt (package-lock.json,
tests/typbindung/bindungen.ts, fünf Vertragstests). Kein Schnitt bleibt grün: Alle Teile tragen ihr Modell in derselben
Snapshot-Datei. Ohne den Code meldet die Konformanz RC-Befunde an den neuen realRef. Ohne die weight-Reparatur ist die
Codec-Rundreise rot, und ohne den Verben-Code fehlt der Test am Selbstmodell (FAQ cr-dateigrenze-ausnahme).

### Vorbestand

`tests/systemmodell-in-bildern.katalog.test.ts` ist rot, auch auf HEAD (c32b761b) ohne diese Änderung. Die Datei nennt
Ontologie 14.0.0, contracts 12.19.0 aus dem Rollout liefert 14.1.0. Nicht Teil dieses CR.

## Akzeptanz

- `render sysml` an einem Beispielgraphen schreibt den Text, den `exportiereSysml` liefert, und nennt jedes nicht exportierte Element.
- `import-sysml` ohne `--apply` ändert die graphVersion nicht; mit `--apply` legt es die fehlenden Knoten an.
- Rundreise: Import der Datei aus `render sysml` desselben Graphen ergibt keine Mutation.
- Rundreise am Selbstmodell (`docs/graph/graphcode.graph.json`): `render sysml`, dann `import-sysml --apply` legt nichts an.

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Schreibt `import-sysml` ohne Schalter? | Nein, Standard ist der Trockenlauf; `--apply` schreibt. | Ein Fremdmodell spielt niemand ohne Blick auf das Urteil ein (Koordinator CR-SM-471, 2026-12-04). |
| Dürfen die SysML-Verben den Store selbst schließen (zwei neue Eingänge in FUNC-graph-store)? | Ja: FLOW-store-close-render-sysml und FLOW-store-close-import-sysml stehen in ERLAUBT von tests/constraint-ein-schreibweg.test.ts. | Entscheidung des Autors 2026-12-04, wie für render am 2026-11-12 (CR-GC-909); die Flüsse schließen nur, sie schreiben keinen Inhalt. |
| Wie steht `@sigloch/sysml` im Graph? | Kein Knoten für das Paket. Ein externes SCHEMA nur dort, wo ein modellierter FLOW einen Vertrag des Pakets trägt. | So führt graphcode contracts und graph-api-core (Koordinator CR-SM-471, 2026-12-04). |

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 1786, Tiefe 1, Wurzeln: `FUNC-render-verb`, `FUNC-import-code-verb`._

Reichweite: 8 Elemente (FLOW 5, FUNC 3); Blackbox-Rand 6, nicht geoeffnet.

Dateien (realRef, 4):
- src/kernel/harness.ts
- src/kernel/own-kuzu.ts
- src/surface/import-code-verb.ts
- src/surface/render-verb.ts

Tests (`graph_tests`, 23):
- tests/cli.scaffold.test.ts
- tests/contracts.kernel.test.ts
- tests/exporter.test.ts
- tests/harness-handle.test.ts
- tests/import-code-befund-element.test.ts
- tests/import-code-umbenennung.test.ts
- tests/import-code-verb.test.ts
- tests/knowledge-binding.test.ts
- tests/mcp.mutate-answer.test.ts
- tests/mutate.schema-guard.test.ts
- tests/render-verb.test.ts
- tests/vertrag/SCHEMA-cli-command.vertrag.test.ts
- tests/vertrag/SCHEMA-export-input.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-config.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-import-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-text.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-view.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-command.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-render-summary.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
