# CR-GC-1253: Typbindung: Funktionen mit mehreren Operationen je Operation prüfen

**Erstellt:** 2026-12-31
CR-GC-1245 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2026-12-31 nach CR-GC-1245. Fünf CR bringen die 50 Funktionen, die die Typbindung heute nicht prüfen kann, auf null, je einer für eine Ursache. Reihenfolge: Lesewege, indirekte Aufrufe, mehrere Operationen, Methoden, Werkzeuge. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12. Dieser CR setzt die bereinigten Lesewege voraus.

## Befund

Gemessen am 2026-12-31 auf `10ec2547` mit `node dist/cli.js typbindung`: Sieben Funktionen melden „mehrere Operationen“. Der Generator kennt je Funktion eine Anfrage und eine Antwort. Diese Funktionen haben im Modell mehrere Anfragen:

| Funktion | Anfragen im Modell | Lage |
|---|---|---|
| FUNC-health-endpoint | Anfrage des Dashboards und Aufruf des Routers | eine Operation, zweimal beschrieben |
| FUNC-graph-mutate-tool | Text des Agenten, Eingabe des Registers, Kommandos von Socket und Import | ein Kern, mehrere Beschreibungen derselben Änderung |
| FUNC-auto-export | Einrichten beim Start, Rückruf je Änderung, sofortiger Export | Einrichten und spätere Aufrufe |
| FUNC-emit-update-event | Einrichten beim Bau der Harness, Rückruf je Änderung | Einrichten und spätere Aufrufe |
| FUNC-gve-supervise | Anhängen der Sitzung, Abmelden | Einrichten und spätere Aufrufe |
| FUNC-host-proxy | Register bauen, Werkzeug aufrufen | Einrichten und spätere Aufrufe |
| FUNC-claim-store-lock | Bau der Klasse, Anspruch, zwei Freigaben | Einrichten und spätere Aufrufe |

Es sind zwei Fälle: Dieselbe Operation ist mehrfach beschrieben (2), oder die Funktion richtet etwas ein, das später gerufen wird (5).

## Ziel

- Eine Operation hat im Modell eine Anfrage, auch wenn mehrere sie rufen.
- Hat eine Funktion mehrere Operationen, prüft die Typbindung jede gegen ihr eigenes Symbol im Code.
- Die sieben Funktionen und die übernommenen sechs sind geprüft.

## Umfang

- FUNC-health-endpoint und FUNC-graph-mutate-tool: eine Anfrage mit einem Vertrag; mehrere Rufer teilen den Vertrag, nicht den Fluss. Entfallende Verträge nennt der Abschnitt „Im Bau entschieden“.
- Die übrigen fünf: Anfrage- und Antwort-Fluss einer Operation tragen als `realRef` das Symbol, das der Rufer anspricht (Methode des Griffs oder der Klasse). Der Fluss ohne eigene `realRef` meint das Symbol der Funktion.
- Generator `src/projections/typbindung.ts`: gruppiert Flüsse nach diesem Symbol und schreibt je Operation eine Zeile. „Mehrere Operationen“ bleibt nur als Meldung, wenn zwei Anfragen dasselbe Symbol nennen.
- Abweichende Signaturen werden nach dem Muster von CR-GC-1242 gerichtet.

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Je Operation eine eigene Funktion im Modell? | nein | Punkt 11: Zusammenlegen vor Aufteilen; Einrichten und Aufruf teilen einen Zustand und einen Besitzer |
| Woher kennt der Generator die Operation? | aus der `realRef` am Fluss | vorhandenes Feld, FAQ `fluss-nur-mit-codebeleg` Punkt 4; kein neues Merkmal in der Ontologie |

## Abnahme

- `node dist/cli.js typbindung` meldet keine der sieben Funktionen mehr als „nicht prüfbar“; keine andere kommt neu hinzu.
- Generator-Test, vorher rot gesehen: Funktion mit zwei Operationen ergibt zwei Zeilen; zwei Anfragen mit demselben Symbol ergeben die Meldung.
- Rot-Probe: Ein umbenanntes Feld in der Anfrage der zweiten Operation macht `npm run type-check` rot.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler, RC-08, RC-09, RC-12 und RC-13 ohne Befund.
- `npm run type-check` grün, ohne neues `@ts-expect-error` und ohne neues `as any`.
- `npm run verify:code` grün.

## Übernommen aus CR-GC-1251 und CR-GC-1252 (2027-01-01)

Beide CR haben ihre Abnahme nur zum Teil erreicht. Der Rest hat dieselbe Ursache, mehrere Operationen an einer Funktion, und gehört zur Abnahme dieses CR:

- **FUNC-graph-store, FUNC-tool-context, FUNC-mutate, FUNC-import:** geprüft. Der Import schreibt den Speicher über dessen Operation `replace`; FLOW-imported-graph bleibt, und die Erlaubnisliste des einen Schreibwegs wird nicht geändert.
- **FUNC-host-socket:** geprüft. Eingänge sind der weitergeleitete Aufruf und das Register beim Start; die Richtung der Dashboard-Flüsse ist zu belegen.
- **FUNC-session-shutdown:** geprüft. Seit CR-GC-1251 fehlt der Kette Sitzungsende der Auslöser; er ist am Code zu belegen.
- **Ketten ohne Auslöser (FC-06):** höchstens 5 statt 12. Die Aufrufe in FUNC-harness werden je Operation modelliert, damit die Glieder dahinter erreichbar sind.

## Nicht in diesem CR

- FUNC-read-tools, ebenfalls „mehrere Operationen“: Dort fehlen Antwortverträge der Werkzeuge, letzter CR dieses Schnitts.
- `flush` und `cancel` des Auto-Exports als eigene Funktionen im Modell: nächster CR (Methoden).

## Im Bau entschieden

**Stand:** Typbindung 123 gebunden, 31 nicht prüfbar (Start 114 und 40). 0 Fehler, RC-08/09/12/13 ohne Befund, FC-06 4 statt 12.

**Offen aus der Abnahme** (9 der 13 Funktionen sind geprüft, 4 nicht); übernommen in CR-GC-1254):

| Funktion | Meldung | Grund am Code |
|---|---|---|
| FUNC-graph-store | mehrere Operationen: graph-delta, harness-handle | Der Konstruktor nimmt `GraphStoreOptions`, nicht den Harness-Griff; `commit(candidate, delta)` hat zwei Parameter. Nötig: Optionen-Vertrag, Anfrage-Vertrag für `commit`, `realRef` je Operation. |
| FUNC-host-proxy | mehrere Operationen: graph-mutate-anfrage, mcp-tool-registry | Die Operation „Werkzeug rufen“ ist die innere Funktion `dispatch` in `buildProxyRegistry` und hat kein ansprechbares Symbol; das Register verträgt kein zusätzliches Glied. |
| FUNC-mutate | mehrere Operationen: gate-anfrage, mutate-command | Die Rufer der Flüsse `mutate-cmd-*` rufen `harness.mutate`/`mutateWithStates` mit Positionsargumenten, nicht `Gate.apply`: Den Flüssen fehlt eine Station. |
| FUNC-tool-context | mehrere Operationen: audit-record, export-answer, harness-handle, mutate-command | `recordAudit` und `serializeToolWrite` sind Positions-Operationen mit vielen Rufern. |

| Entschieden | Grund |
|---|---|
| Ein Fluss mit `channelRank`, dessen SCHEMA keine `realRef` trägt, ist keine Signatur (Generator) | Der Steuerungskanal fährt als Text auf einer anderen Antwort mit (CR-GC-573). |
| Aufrufe in FUNC-harness je Operation als eigener Fluss (`getGraph`, `evaluateRules`, `close`, `getRepoRoot`), Antworten als eigene Flüsse | Nur mit Codebeleg; ein Erzeuger je Fluss. |
| `SCHEMA-mutate-input` entfällt; `graph-mutate-anfrage` und `health-anfrage` sind die eine Anfrage je Operation | Eine Operation, eine Anfrage. |
| `FUNC-graph-store` hat `replace`; der Import schreibt darüber | Ein Schreibweg, Erlaubnisliste unverändert. |

**Inkompatible Exporte:** Konstruktor `StoreLock({lockPath, onLockLost})`, `registerAutoExport({harness, graphExport, opts})`, `makeUpdateEventHook({onEvent})`, `startHostSocket({registry, socketPath, feed})`, `health({harness, sseClients})`, `mutiereAmGate({ctx, eingabe, modus})`.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2555, Tiefe 1, Wurzeln: `FUNC-health-endpoint`, `FUNC-graph-mutate-tool`, `FUNC-auto-export`, `FUNC-emit-update-event`, `FUNC-gve-supervise`, `FUNC-host-proxy`, `FUNC-claim-store-lock`._

Reichweite: 50 Elemente (FLOW 39, FUNC 11); Blackbox-Rand 33, nicht geoeffnet.

Dateien (realRef, 12):
- src/kernel/harness.ts
- src/kernel/hooks.ts
- src/kernel/store-lock.ts
- src/projections/auto-export.ts
- src/surface/emit.ts
- src/surface/gve.ts
- src/surface/host-shim.ts
- src/surface/host.ts
- src/surface/import-code-verb.ts
- src/surface/mcp-server.ts
- src/surface/sysml-verbs.ts
- src/surface/write.ts

Tests (`graph_tests`, 70):
- tests/auto-export.shutdown-flush.test.ts
- tests/auto-export.test.ts
- tests/boot-stempel-prozess.test.ts
- tests/bootstrap.test.ts
- tests/contract.live-event.test.ts
- tests/contracts.surface.test.ts
- tests/flow-vertraege.test.ts
- tests/gate.urteilt-und-speichert.test.ts
- tests/gve-supervision.test.ts
- tests/harness-handle.test.ts
- tests/hooks.live-view.test.ts
- tests/host-ende-sichtbar.test.ts
- tests/host-shim.test.ts
- tests/host.bridge.test.ts
- tests/live-feed.test.ts
- tests/mcp.mutate-answer.test.ts
- tests/mcp.mutate-input.test.ts
- tests/mutate.ergebnisfelder-gesperrt.test.ts
- tests/mutate.schema-guard.test.ts
- tests/rc04.erzeuger-parst-loop-projections.test.ts
- tests/rc04.kern-erzeuger-parst.test.ts
- tests/rc04.surface-erzeuger-parst.test.ts
- tests/readiness.erzeuger-parst.test.ts
- tests/schema-parse-at-interface.test.ts
- tests/store-lock.test.ts
- tests/tool-contract.test.ts
- tests/vertrag/SCHEMA-audit-record.vertrag.test.ts
- tests/vertrag/SCHEMA-aufruf-ohne-daten.vertrag.test.ts
- tests/vertrag/SCHEMA-bericht-fehlt.vertrag.test.ts
- tests/vertrag/SCHEMA-compute-steering-delta-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-decode-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-decode-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-export-input.vertrag.test.ts
- tests/vertrag/SCHEMA-format-e.vertrag.test.ts
- tests/vertrag/SCHEMA-group-violations-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-health-report.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-system.vertrag.test.ts
- tests/vertrag/SCHEMA-lebende-sitzungen.vertrag.test.ts
- tests/vertrag/SCHEMA-lock-owner.vertrag.test.ts
- tests/vertrag/SCHEMA-mcp-tool-registry.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-command.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-input.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-result.vertrag.test.ts
- tests/vertrag/SCHEMA-offene-punkte-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-offene-punkte.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-paketstand.vertrag.test.ts
- tests/vertrag/SCHEMA-regelbefunde.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-violation.vertrag.test.ts
- tests/vertrag/SCHEMA-session-registry.vertrag.test.ts
- tests/vertrag/SCHEMA-shim-request.vertrag.test.ts
- tests/vertrag/SCHEMA-sitzungsgedaechtnis.vertrag.test.ts
- tests/vertrag/SCHEMA-sperrbesitzer-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-sperrbesitzer.vertrag.test.ts
- tests/vertrag/SCHEMA-steering-delta.vertrag.test.ts
- tests/vertrag/SCHEMA-steering-snapshot.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-violation-context-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-take-steering-snapshot-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-type-of-deleted-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-type-of-deleted-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-update-event.vertrag.test.ts
- tests/vertrag/SCHEMA-vermerkter-viewer.vertrag.test.ts
- tests/vertrag/SCHEMA-work-order-silent.vertrag.test.ts
- tests/vertrag/SCHEMA-work-order.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-bericht.vertrag.test.ts
- tests/werkzeug-register-typ.test.ts

TEST ohne Bindung (keine testRefs, laeuft in keiner Auswahl): TEST-capture

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
