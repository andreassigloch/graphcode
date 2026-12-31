# CR-GC-1242: Typbindung: Kernel-Funktionen nehmen ihre Anfrage als ein Objekt

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2026-12-31 nach CR-GC-1221. Fünf CR räumen `tests/typbindung/altlast.json` leer, je einer für eine Ursache. Reihenfolge: Gegenstand, Kernel, Projektionen, Verben, Harness. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12.

## Befund

Gemessen am 2026-12-31 auf `850e4c4a`: Altlast-Liste geleert, `node dist/cli.js typbindung`, `npm run type-check`. Ergebnis: 37 Typfehler, 5 weitere Einträge sind nicht prüfbar, ihre Markierung wirkt nicht.

Zehn Funktionen des Kernels nehmen mehrere Argumente, ihr Vertrag nennt nur eines oder keines. Was fehlt, steht damit nirgends im Modell.

| Funktion | Vertrag nennt | im Vertrag fehlt |
|---|---|---|
| FUNC-apply-reseed | Graph-JSON | Ziel, Pfad; auch die Antwort (Zahl der Knoten und Kanten) |
| FUNC-seed-from-json | Graph-JSON | Ziel, Pfad, Optionen; auch die Antwort |
| FUNC-held-back-traces | Graph | Repo-Pfad, System; die Antwort ist eine Liste |
| FUNC-decode | Format-E-Text | Bestand, Vorschau; die Antwort trägt Kommandos und unbenannte Knoten |
| FUNC-arbeitsmenge-schneiden | Arbeitsmenge | die zu schneidende Liste und ihr Elementbezug |
| FUNC-compute-steering-delta | einen Stand | den zweiten Stand (vorher und nachher) |
| FUNC-take-steering-snapshot | Graph | die Schwellen aus der Konfiguration |
| FUNC-ein-adapter-je-akteur | nichts | Graph und Grenze |
| FUNC-eingaenge-nur-aus | nichts | Graph, Element, erlaubte Eingänge |
| FUNC-grenze-nur-mit-schema | nichts | Graph und Grenze |

## Ziel

Jede dieser Funktionen nimmt ihre Anfrage als ein Objekt, so wie ihr Vertrag sie beschreibt, und gibt die Antwort ihres Vertrags. Muster: `extractCodeFacts({ graph, repoRoot })` aus CR-GC-1240.

## Umfang

- Code: die zehn Signaturen und alle Aufrufer in `src`, `scripts` und `tests`. Die alte Signatur entfällt, es gibt keine zweite daneben.
- Modell: je Funktion ein Anfragevertrag, wo er fehlt, und die Antwort als das, was der Code gibt.
- FUNC-arbeitsmenge-schneiden nimmt eine Rückruffunktion und ist generisch. Ein Vertrag beschreibt keine Funktion: Der Aufrufer löst den Elementbezug vorher auf und übergibt Daten.
- FUNC-apply-reseed und FUNC-seed-from-json nehmen als Ziel die lebende Harness. Dafür den vorhandenen Vertrag SCHEMA-harness-handle nutzen oder das schmale Ziel (`ImportTarget`) als Vertrag fassen, nicht beides.
- Die drei Constraint-Prüfungen werden von Tests aufgerufen; ihre Anfrage kommt aus dem Snapshot.

## Abnahme

- Die Einträge dieses CR stehen nicht mehr in `tests/typbindung/altlast.json`; `node dist/cli.js typbindung` meldet jede dieser Funktionen als gebunden, keine als nicht prüfbar.
- `npm run type-check` ohne Fehler, ohne neues `@ts-expect-error`, `as any` oder `as unknown` an diesen Funktionen.
- Rot-Probe: Ein Feld in einem der geänderten Verträge umbenennen, der Typprüfer meldet die Bindung; danach zurück.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler, RC-08, RC-09, RC-12 und RC-13 bleiben bei 0.
- `npm run verify:code` grün.

## Nicht in diesem CR

- Der Store-Zugriff und das Gate selbst: Verhalten bleibt gleich.
- Umlagern von Funktionen zwischen Funktionsblöcken (ITEM-2026-2130, eigener Schritt).
- Neue Regeln oder Elementtypen, Veröffentlichung.
- Die 34 Funktionen, die der Generator als nicht prüfbar meldet und die nicht auf der Liste stehen (17 Richtung offen, 10 nicht exportiert, 6 mehrere Operationen, 1 SCHEMA ohne realRef). Sie sind nicht rot, sondern ungeprüft; das ist ein eigenes Thema.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

- **Ziel von Seed und Reseed:** das schmale `ImportTarget` (SCHEMA-import-access), nicht SCHEMA-harness-handle. Beide Funktionen brauchen nur Wurzel, System, Ersetzen und Leeren.
- **Antwort von Seed und Reseed:** ein gemeinsamer Vertrag SCHEMA-import-result. Beide geben dasselbe zurück.
- **FUNC-arbeitsmenge-schneiden** gibt die Positionen der genommenen Zeilen, nicht die Zeilen. So braucht der Vertrag weder Rückruf noch Typparameter; der Aufrufer wählt seine Zeilen selbst aus.
- **FUNC-decode:** Der Schalter der Vorschau gehört zur Anfrage des Decoders, nicht in den Familienvertrag für Format E. SCHEMA-decode-anfrage übernimmt dessen Felder. Der Vertrag steht als eigenes `z.object`, weil RC-08 ein `.extend` nicht als Zod-Schema erkennt.
- **FUNC-held-back-traces** antwortet mit SCHEMA-kanten-ohne-muster, der Liste, die der Code gibt.
- **Entfallen:** SCHEMA-rejected-trace und SCHEMA-umfang samt Vertragstest. Beide haben keinen eigenen Fluss mehr, sie stehen als Teil in SCHEMA-kanten-ohne-muster, SCHEMA-import-result und SCHEMA-schnitt-antwort und werden dort geprüft.
- **Testbindung:** TEST-mutate-input-formate und TEST-mutate-schema-guard prüfen jetzt auch die beiden Decoder-Verträge. Sonst wären sie bei einer Änderung am Decoder aus der abgeleiteten Testauswahl gefallen.
- **Constraint-Prüfungen:** Aufrufer im Modell ist die Modell-Spur; sie fährt die Tests, die den Snapshot lesen. Der Snapshot geht deshalb an sie, nicht mehr direkt an die drei Prüfungen.
- **Inkompatibel für Nutzer von `@sigloch/graphcode/constraints`:** `eingaengeNurAus`, `grenzeNurMitSchema` und `einAdapterJeAkteur` nehmen ein Objekt statt einzelner Argumente.
- **Rot-Probe:** Ein umbenanntes Vertragsfeld wird rot an Rumpf und Aufrufern (3 bis 9 Typfehler), nicht an der Bindung, weil Funktion und Bindung denselben Vertrag lesen. Die Bindung wird rot, sobald die Funktion mehr verlangt als ihr Vertrag (an `schneide` geprüft: TS2322 in `tests/typbindung/bindungen.ts`).
- **RC-04** steigt von 70 auf 83 Warnungen: 13 neue Verträge, die ihr Erzeuger nicht parst, weil der Typprüfer sie bindet.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2497, Tiefe 1, Wurzeln: `FUNC-apply-reseed`, `FUNC-seed-from-json`, `FUNC-held-back-traces`, `FUNC-decode`, `FUNC-arbeitsmenge-schneiden`, `FUNC-compute-steering-delta`, `FUNC-take-steering-snapshot`, `FUNC-ein-adapter-je-akteur`, `FUNC-eingaenge-nur-aus`, `FUNC-grenze-nur-mit-schema`._

Reichweite: 36 Elemente (FLOW 22, FUNC 14); Blackbox-Rand 17, nicht geoeffnet.

Dateien (realRef, 6):
- src/kernel/format-e-commands.ts
- src/kernel/harness-import.ts
- src/kernel/measure/constraints.ts
- src/kernel/measure/steering-snapshot.ts
- src/kernel/measure/working-set.ts
- src/projections/sicht-ablage.ts

Tests (`graph_tests`, 50):
- tests/codec.roundtrip.test.ts
- tests/codec.validation.test.ts
- tests/constraint-ein-schreibweg.test.ts
- tests/constraint-grenze-adapter.test.ts
- tests/contracts.kernel.test.ts
- tests/evaluation.reconciliation.test.ts
- tests/flow-contracts.test.ts
- tests/harness.import-rejected-traces.test.ts
- tests/mcp.mutate-input.test.ts
- tests/mcp.mutate-klammer-zeilenende.test.ts
- tests/mcp.reseed.test.ts
- tests/metrics.test.ts
- tests/mutate.edge-only-batch.test.ts
- tests/mutate.formate-name.test.ts
- tests/mutate.schema-guard.test.ts
- tests/rc04.erzeuger-parst-loop-projections.test.ts
- tests/rc04.kern-erzeuger-parst.test.ts
- tests/rc04.surface-erzeuger-parst.test.ts
- tests/read-tools.scope.test.ts
- tests/readiness.altbestand.test.ts
- tests/readiness.erzeuger-parst.test.ts
- tests/readiness.steer.test.ts
- tests/schema-parse-at-interface.test.ts
- tests/steering-snapshot.test.ts
- tests/steering.measurement-path.test.ts
- tests/vertrag/SCHEMA-adapter-befund.vertrag.test.ts
- tests/vertrag/SCHEMA-befund-einordnen-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-befund-einordnung.vertrag.test.ts
- tests/vertrag/SCHEMA-eingangs-befund.vertrag.test.ts
- tests/vertrag/SCHEMA-export-pending.vertrag.test.ts
- tests/vertrag/SCHEMA-focus-violations-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-focus-violations-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-format-e.vertrag.test.ts
- tests/vertrag/SCHEMA-grenz-befund.vertrag.test.ts
- tests/vertrag/SCHEMA-kanten-ohne-muster-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-kanten-ohne-muster.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-command.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-rejected-trace.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-stand.vertrag.test.ts
- tests/vertrag/SCHEMA-steering-delta.vertrag.test.ts
- tests/vertrag/SCHEMA-steering-snapshot.vertrag.test.ts
- tests/vertrag/SCHEMA-store-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-umfang.vertrag.test.ts
- tests/vertrag/SCHEMA-work-set.vertrag.test.ts
- tests/vertrag/SCHEMA-write-snapshot-stamp-anfrage.vertrag.test.ts
- tests/working-set.spezlauf.test.ts
- tests/working-set.test.ts

TEST ohne Bindung (keine testRefs, laeuft in keiner Auswahl): TEST-steering-delta-in-answer, TEST-measurement-vector-contract, TEST-stage-names-enumerated

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
