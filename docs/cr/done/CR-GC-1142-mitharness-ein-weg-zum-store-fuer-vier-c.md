# CR-GC-1142: mitHarness: ein Weg zum Store fuer vier CLI-Verben

**Erstellt:** 2026-12-13
Messung graphanalyze docs/messung/regel-optimierung-2026-12-13, Gruppe Host

---

## Befund

Vier Verben der CLI öffnen, füllen und schließen den Store je für sich (Modellstand Commit `ea65b920`, graphVersion 2007).

- Im Code steht die Folge `createHarness` → `initialize` → `seedFromJson` bei leerem Store → `close` dreimal im gleichen Wortlaut: `src/surface/render-verb.ts`, `src/surface/import-code-verb.ts`, `src/surface/sysml-verbs.ts`. Nur `sysml-verbs.ts` hat sie als Funktion (`mitHarness`), für zwei Verben.
- Im Modell sind das 15 Flüsse: je Verb `FLOW-harness-request-…`, `FLOW-store-open-…`, `FLOW-seed-request-…`, `FLOW-store-close-…`.
- `FLOW-store-close-import-code` fehlt im Modell. Der Code schließt den Store.
- `tests/constraint-ein-schreibweg.test.ts` führt je Verb einen eigenen Eingang des Stores, jeder mit eigener Entscheidung des Autors.

Das verletzt die FAQ `vertrag-je-variante`, Punkt 2: keine Funktion je Ziel, wenn alle denselben Weg nehmen.

## Zielbild

Eine Funktion `mitHarness` in `src/surface/mit-harness.ts` (FUNC-mit-harness, MOD-surface). Die Verben `render`, `render sysml`, `import-sysml` und `import-code` rufen sie mit dem Repo und ihrer Arbeit am geöffneten Harness.

| Modell | vorher | nachher |
|---|---|---|
| Flüsse der vier Verben zum Öffnen, Füllen, Schließen | 15 | 8: je Verb ein Auftrag an `FUNC-mit-harness`, von dort je einer an `FUNC-create-harness`, `FUNC-open-store`, `FUNC-seed-from-json`, `FUNC-graph-store` |
| Verbindungen der Gruppe Host am Rand kernel/surface | 27 | 22 (gerechnet, nicht nachgemessen) |
| Eingänge des Stores in `tests/constraint-ein-schreibweg.test.ts` | 10 | 8 |

- Neuer Vertrag `SCHEMA-mit-harness-anfrage` (`MitHarnessAnfrageSchema`: `repoRoot`, `fn`). `mitHarness` parst ihn am Eingang. Die Arbeit `fn` bekommt den Harness und gibt nichts zurück.
- `FUNC-render-verb`, `FUNC-render-sysml-verb` und `FUNC-import-sysml-verb` lesen `FLOW-graph-state`: Sie rufen `harness.getGraph`.
- `FUNC-mit-harness` liest `FLOW-harness-handle`; `FUNC-import-code-verb` liest ihn nicht mehr.
- `FUNC-mit-harness` wird Glied der Ketten, in denen die vier Verben stehen.
- Neue REQ mit TEST: Nach dem Lauf ist der Store geschlossen, auch wenn die Arbeit des Verbs einen Fehler wirft.

Nicht im Umfang: `serveStdio` (hält den Store bis zum Sitzungsende, meldet Anforderungen ohne Test) und `executeRewind` (`reseed` statt Füllen bei leerem Store).

## Umfang

| Datei | Änderung |
|---|---|
| `src/surface/mit-harness.ts` | neu |
| `src/surface/render-verb.ts`, `src/surface/import-code-verb.ts`, `src/surface/sysml-verbs.ts` | rufen `mitHarness`; die eigene Folge und die lokale Funktion entfallen |
| `tests/mit-harness.test.ts` | neu |
| `tests/constraint-ein-schreibweg.test.ts` | drei Eingänge entfallen, einer kommt dazu (10 → 8) |
| `tests/typbindung/bindungen.ts` | neu erzeugt |
| `docs/graph`, `docs/views` | Modell-Zug und Export |

## Abnahme

- `grep -n "seedFromJson()" src/surface` nennt nur `mit-harness.ts` und `mcp-server.ts`.
- `graph_get_edges FUNC-mit-harness` zeigt die 8 Flüsse; die 15 alten Flüsse gibt es nicht mehr.
- `node dist/cli.js typbindung` bindet `FUNC-mit-harness` ohne Eintrag in `tests/typbindung/altlast.json`.
- `npm run verify:code` ist grün; RC-* meldet keinen neuen Befund.

Messung: graphanalyze, `docs/messung/regel-optimierung-2026-12-13/`, Abschnitt „Gruppe Host am Rand kernel/surface".

---

## Entscheidungen

keine

Der CR wendet die FAQ `vertrag-je-variante` an.

## Im Bau entschieden

- **Die Arbeit gibt nichts zurück.** `mitHarness` war zuerst generisch und reichte das Ergebnis der Arbeit durch. Die Typbindung kennt nur `(Anfrage) => Antwort` aus den Verträgen der Flüsse; ein Ergebnis mit je Verb anderem Typ hat keinen Vertrag. Statt eines Eintrags in `tests/typbindung/altlast.json` legt jedes Verb sein Ergebnis in einer eigenen Variablen ab (`let summary!: …`).
- **Typ des Harness im Vertrag.** `HarnessHandle` ist ein offenes Objekt; die Klasse `GraphCodeHarness` passt im Typ nicht darauf. `fn` nimmt deshalb `z.object(HarnessHandle.shape)`: dieselben Mitglieder, eine Definition.
- **Ein Test für Anforderung und Vertrag.** `TEST-mit-harness` verifiziert `REQ-mit-harness-schliesst-store` und `SCHEMA-mit-harness-anfrage` aus einer Datei, wie `tests/constraint-ein-schreibweg.test.ts`.
- **Eltern-Anforderung.** `REQ-mit-harness-schliesst-store` hängt unter `REQ-single-kuzu-owner`: Ein offen gebliebener Store sperrt den nächsten Besitzer.
- **Drei neue Leser von `FLOW-graph-state`.** Bis hierher deckte der Fluss zum Schließen den Aufruf der drei Verben am Store. Ohne ihn meldete RC-13 `harness.getGraph` als Aufruf ohne Fluss.
- **Rand kernel/surface: 22 statt 19.** Die Rechnung im Befund zählte die drei Lese-Verbindungen nicht. `louvain.json` kennt `FUNC-mit-harness` nicht; nachgemessen ist die Zahl nicht.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2012, Tiefe 1, Wurzeln: `FUNC-render-verb`, `FUNC-render-sysml-verb`, `FUNC-import-sysml-verb`, `FUNC-import-code-verb`._

Reichweite: 15 Elemente (FLOW 10, FUNC 5); Blackbox-Rand 8, nicht geoeffnet.

Dateien (realRef, 5):
- src/kernel/harness.ts
- src/kernel/own-kuzu.ts
- src/surface/import-code-verb.ts
- src/surface/render-verb.ts
- src/surface/sysml-verbs.ts

Tests (`graph_tests`, 36):
- tests/cli-pipe-ausgabe.test.ts
- tests/cli.scaffold.test.ts
- tests/contracts.kernel.test.ts
- tests/exporter.test.ts
- tests/gitignore.test.ts
- tests/harness-handle.test.ts
- tests/import-code-befund-element.test.ts
- tests/import-code-umbenennung.test.ts
- tests/import-code-verb.test.ts
- tests/import-modus.test.ts
- tests/import-sysml.test.ts
- tests/knowledge-binding.test.ts
- tests/mcp.mutate-answer.test.ts
- tests/mutate.schema-guard.test.ts
- tests/render-sysml.test.ts
- tests/render-verb.test.ts
- tests/vertrag/SCHEMA-cli-command.vertrag.test.ts
- tests/vertrag/SCHEMA-export-graph-json-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-graph-json-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-export-input.vertrag.test.ts
- tests/vertrag/SCHEMA-extract-mode-machines-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-config.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-import-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-import-sysml-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-import-sysml-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-text.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-view.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-extraction.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-command.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-render-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-render-sysml-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-render-sysml-summary.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
