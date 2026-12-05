# CR-GC-1105: Verben render sysml und import-sysml reichen die Automaten (state def)

**Erstellt:** 2026-12-05

---

## Befund

`@sigloch/sysml` bildet `state def` ab (CR-SM-499 Import, CR-SM-509 Export, CR-SM-510 Sicht): Der Export nimmt `automaten` am Eingang, der Import liefert sie im Ergebnis. Die Verben `render sysml` und `import-sysml` kennen das Feld nicht.

**Root Cause:** `executeRenderSysml` reicht nur `toExportedGraph(graph)` an `exportiereSysml`; die Tabelle steht nach FAQ `modus-automat-tabelle` nicht im Graphen, sondern im Vertrag der Realisierung, und den liest der Lieferant `extractModeMachines` (CR-GC-1090) aus dem Code. `executeImportSysml` liest nur `ergebnis.graph` und verwirft `ergebnis.automaten` ohne Meldung.

**Impact:** `render sysml` schreibt keinen Automaten, also zeigt SysON keinen (State Transition View, CR-SM-510); `import-sysml` legt das SCHEMA einer fremden `state def` an und verschweigt, dass die Tabelle nirgends landet. Nicht betroffen: Modell, Gate, MA-Regeln.

## Zielbild

- `render sysml` reicht die Automaten, die `extractModeMachines` aus dem Code liest, als `automaten` an den Export. Ohne Tabelle im Code bleibt der Text, wie er war.
- `import-sysml` nennt jeden Automaten des Textes als Befund der Zusammenfassung (Ort, `state def`, Grund: Die Tabelle steht nicht im Modell, nur das SCHEMA entsteht; die Tabelle gehört in den Vertrag der Realisierung). Kein neues Feld in `ImportSysmlSummarySchema`: Der Befund ist die bestehende Form für „keine Abbildung".

## Umfang

`src/surface/sysml-verbs.ts`, `tests/render-sysml.test.ts`, `tests/import-sysml.test.ts`, diese CR-Datei. Dazu `docs/graph/*` (Kanten des CR).

Erwartete Dateien (4).

Gemessen im Bau: `toExportedGraph` reicht `realRef` nicht an den Export (Stand vor diesem CR, nicht Gegenstand); der Lieferant liest die Bindung aus dem Graphen des Stores, nicht aus dem Export.

## Akzeptanzkriterien

- [x] Test rot zuerst (2 von 3 neuen Tests rot gegen den alten Stand; der dritte hatte einen Fehler in der Erwartung und wurde im selben Lauf berichtigt): ein Repo mit einem SCHEMA, das per `realRef` an eine Aufzählung mit `ModeTable` im Code gebunden ist; `render sysml` schreibt eine `state def`; der Import des Textes liefert dieselbe Tabelle wie der Lieferant (Rundreise über die Verben).
- [x] Test: ohne Tabelle im Code ist der Text der von `exportiereSysml` ohne `automaten`.
- [x] Test: `import-sysml` einer fremden `state def` meldet den Automaten als Befund und legt das SCHEMA an (`--apply`).
- [x] Abnahme an sirail (nur gelesen; Kopie in einem Wegwerf-Repo, weil der Snapshot von sirail das `realRef` der beiden SCHEMA noch nicht trägt): `render sysml` schreibt beide Automaten (`BlockStateSchema`, `RouteStateSchema`) und beide Sichten, `sysml-validate@0.59.3 --strict` meldet nichts.

---

## Entscheidungen

keine

## Im Bau entschieden

- **Der Automat des Textes ist ein Befund der Zusammenfassung, kein neues Feld.** `ImportSysmlSummarySchema` ist ein Vertrag mit erzeugtem Vertragstest (Hash); ein Befund ist die bestehende Form für „keine Abbildung".
- **`extractModeMachines(graph, repoRoot, [])` mit leerer Dateiliste:** Gelesen werden nur die Dateien, die ein SCHEMA per `realRef` bindet; die Konformanz-Suche über alle Quelldateien ist für den Export nicht nötig.
- **sirail trägt `realRef` an den beiden SCHEMA noch nicht:** Mit dem Snapshot von sirail findet `render sysml` heute keinen Automaten. Das Binden gehört in sirail (nicht Teil dieses Strangs).

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 5, Tiefe 1, Wurzeln: `FUNC-render-sysml-verb`, `FUNC-import-sysml-verb`._

Reichweite: 5 Elemente (FLOW 3, FUNC 2); Blackbox-Rand 2, nicht geoeffnet.

Dateien (realRef, 1):
- src/surface/sysml-verbs.ts

Tests (`graph_tests`, 17):
- tests/contracts.kernel.test.ts
- tests/harness-handle.test.ts
- tests/import-modus.test.ts
- tests/import-sysml.test.ts
- tests/mcp.mutate-answer.test.ts
- tests/mutate.schema-guard.test.ts
- tests/render-sysml.test.ts
- tests/vertrag/SCHEMA-export-input.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-config.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-import-sysml-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-import-sysml-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-command.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-render-sysml-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-render-sysml-summary.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
