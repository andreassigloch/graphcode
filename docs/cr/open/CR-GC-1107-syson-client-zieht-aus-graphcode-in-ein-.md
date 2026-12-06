# CR-GC-1107: SysON-Client zieht aus graphcode in ein internes Werkzeug um

**Erstellt:** 2026-12-06
Entscheidung des Autors 2026-12-06, CR-GC-1106

---

Entscheidung des Autors, 2026-12-06: SysML ist die offizielle Ausgabe-Schnittstelle und bleibt in graphcode. Der Code, der SysON anspricht, zieht in ein internes Werkzeug um. Das beantwortet die offene Frage in CR-GC-1106 („Bleibt `render sysml --syson` in graphcode?“): Nein.

## Root Cause

CR-GC-1103 hat in `render sysml` den Client für SysON eingebaut. SysON ist nicht Bestandteil von graphcode (CR-GC-1106); die SysML-Datei ist die Systemgrenze. Der Client liegt auf der falschen Seite der Grenze.

## Zug

Das Werkzeug besteht in seinem neuen Ort mit demselben Test (Reihenfolge: dort zuerst). Hier fällt der Code; kein „deprecated, funktioniert aber noch“.

1. Gelöscht: `src/surface/syson-client.ts` (183 Zeilen) und `tests/syson-laden.test.ts` (150 Zeilen).
2. `render sysml`: Flags `--syson` und `--projekt` aus `src/cli.ts` (Hilfetext, Dispatch) und aus `src/surface/cli-args.ts`; Feld `syson` aus `RenderSysmlOptionenSchema` und `RenderSysmlSummarySchema` und der Aufruf in `executeRenderSysml` (`src/surface/sysml-verbs.ts`).
3. Die Vertragstests `tests/vertrag/SCHEMA-render-sysml-{optionen,summary}.vertrag.test.ts` und `scripts/model-test-set.json` werden neu erzeugt.
4. Bleibt, im Verhalten unverändert: `render sysml [--out]` und `import-sysml`.

## Test (rot zuerst)

- `tests/cli-args.test.ts`: `render sysml --syson … --projekt …` ist ein unbekanntes Flag, Exit 1, keine Datei.
- `tests/render-sysml.test.ts`: Der Aufruf mit `syson` wird vom Vertrag abgelehnt; die Zusammenfassung hat genau `out`, `bytes`, `nichtExportiert`.

## Akzeptanz

1. Beide neuen Tests waren vor dem Löschen rot, danach grün.
2. `grep -ri syson` in `src`, `tests`, `docs` (außer `docs/cr`), `README.md`, `GRAPHCODE.md` und `scripts` findet nichts.
3. `npm run type-check`, `npm run verify:model:messen`, volle Suite: grün (Altfehler TS2352 in `tests/readiness.erzeuger-parst.test.ts` ausgenommen).
4. `render sysml --out <datei>` schreibt wie vorher den Text; `import-sysml` ist unverändert.

## Entscheidungen

keine

## Im Bau entschieden

- Die `relation`-Kanten von CR-GC-1103 auf `FUNC-render-sysml-verb` und die beiden SCHEMA bleiben: Sie sagen, welcher CR die Knoten angefasst hat; die Knoten bestehen weiter. Beschreibungen der Knoten nennen SysON nicht (geprüft an allen Knoten, 2026-12-06); der Modellzug ist die Kante dieses CR auf die drei Knoten.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 0, Tiefe 1, Wurzeln: `FUNC-render-sysml-verb`, `SCHEMA-render-sysml-optionen`, `SCHEMA-render-sysml-summary`._

Reichweite: 3 Elemente (FLOW 2, FUNC 1); Blackbox-Rand 1, nicht geoeffnet.

Dateien (realRef, 1):
- src/surface/sysml-verbs.ts

Tests (`graph_tests`, 8):
- tests/contracts.kernel.test.ts
- tests/harness-handle.test.ts
- tests/render-sysml.test.ts
- tests/vertrag/SCHEMA-harness-config.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-render-sysml-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-render-sysml-summary.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.

## Ergebnis (2026-12-06)

- Rot zuerst: `tests/cli-args.test.ts` und `tests/render-sysml.test.ts` je ein Fall rot (`--syson` lief; der Vertrag nahm `syson` an), nach dem Löschen grün.
- Gelöscht: 333 Zeilen in zwei Dateien; geändert: `cli.ts`, `cli-args.ts`, `sysml-verbs.ts`, zwei erzeugte Vertragstests, `model-test-set.json`.
- `npm run type-check`: nur der Altfehler TS2352 in `tests/readiness.erzeuger-parst.test.ts`. Volle Suite: 382 Dateien, 9692 Tests grün.
- `rules_get_violations`: kein Fehler. Modellzug: CR-Knoten und drei `relation`-Kanten.
- `render sysml --out` an einer Kopie eines größeren Repos schreibt den Text (29 Sichten) wie vorher.
