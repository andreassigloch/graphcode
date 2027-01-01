# CR-GC-1254: Typbindung: Methoden von Klassen und Griffen prüfen, Leseanfragen mit Vertrag

**Erstellt:** 2026-12-31
CR-GC-1245 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2026-12-31 nach CR-GC-1245. Fünf CR bringen die 50 Funktionen, die die Typbindung heute nicht prüfen kann, auf null, je einer für eine Ursache. Reihenfolge: Lesewege, indirekte Aufrufe, mehrere Operationen, Methoden, Werkzeuge. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12. Dieser CR nutzt die Zuordnung von Operation zu Symbol aus dem dritten CR.

## Befund

Gemessen am 2026-12-31 auf `10ec2547` mit `node dist/cli.js typbindung`: Neun Funktionen melden „nicht exportiert“. Acht davon sind im Code Methoden, die über ein exportiertes Objekt erreichbar sind. Der Generator sucht nur nach Symbolen auf Dateiebene.

| Funktion | Symbol | Gehört zu |
|---|---|---|
| FUNC-graph-impact | `impact` | Klasse `GraphCodeHarness`, `src/kernel/harness.ts` |
| FUNC-graph-expand | `subgraph` | Klasse `GraphCodeHarness` |
| FUNC-resolve-tests-from-code | `testImpact` | Klasse `GraphCodeHarness` |
| FUNC-reseed | `reseed` | Klasse `GraphCodeHarness` |
| FUNC-open-store | `open` | Klasse `GraphStore`, `src/kernel/graph-store.ts` |
| FUNC-broadcast-diff | `broadcast` | Klasse der Brücke, `src/surface/host.ts:364` |
| FUNC-auto-export-flush | `flush` | Griff des Auto-Exports, `src/projections/auto-export.ts:126` |
| FUNC-auto-export-cancel | `cancel` | derselbe Griff, Zeile 135; gerufen nur in `tests/auto-export.shutdown-flush.test.ts` |
| FUNC-cli-dispatch | `main` | `src/cli.ts`, startet beim Import |

Die Leseanfrage an die Harness (FLOW-read-request) trägt außerdem den Zugang zur Harness als Vertrag, nicht Knoten und Tiefe. `impact(rootId, depth)` und `subgraph(rootId, depth, direction)` nehmen einzelne Argumente.

## Ziel

- Die Typbindung prüft Methoden exportierter Klassen und Griffe wie Funktionen.
- Die Leseanfragen an die Harness haben einen Vertrag, der ihre Eingaben nennt.
- Was nur ein Test benutzt, ist entfernt.
- Von den neun Funktionen sind acht geprüft, eine entfällt.

## Umfang

- Generator `src/projections/typbindung.ts`: Ein Symbol, das Methode einer exportierten Klasse oder eines exportierten Griff-Typs derselben Datei ist, wird über diesen Typ gebunden. Ist der Name in der Datei mehrdeutig, bleibt es bei einer Meldung mit den Fundstellen.
- Je Leseanfrage ein Objekt mit eigenem Vertrag, Aufrufer ziehen mit; die Signaturen mit einzelnen Argumenten entfallen. Zusammenlegen, wo dieselben Rufer dieselben Felder brauchen.
- `cancel` entfällt in Code, Vertrag des Griffs und Modell. Der Test prüft das Herunterfahren über `flush`.
- Der Einsprung der Kommandozeile zieht in eine Datei, die beim Import nichts startet; `src/cli.ts` ruft ihn nur noch auf.

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Methoden als freie Funktionen exportieren? | nein | Sie brauchen den Zustand ihres Objekts; ein Export nur für die Prüfung wäre ein zweiter Weg |

## Abnahme

- `node dist/cli.js typbindung` meldet keine der acht verbliebenen Funktionen als „nicht prüfbar“; keine andere kommt neu hinzu. FUNC-auto-export-cancel steht nicht mehr im Modell.
- Generator-Test, vorher rot gesehen: Methode einer Klasse, Methode eines Griffs, mehrdeutiger Name.
- Rot-Probe: Ein umbenanntes Feld in der Leseanfrage macht `npm run type-check` rot.
- Die gebaute Kommandozeile läuft: `node dist/cli.js status` und ein unbekanntes Verb liefern dieselbe Ausgabe und denselben Exit-Code wie vorher.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler, RC-08, RC-09, RC-12 und RC-13 ohne Befund.
- `npm run type-check` grün, ohne neues `@ts-expect-error` und ohne neues `as any`.
- `npm run verify:code` grün.

## Übernommen aus CR-GC-1253 (2027-01-01)

Vier Funktionen sind dort offen geblieben. Die Ursache ist dieselbe wie hier: Eine Methode nimmt einzelne Argumente, oder die Operation hat kein ansprechbares Symbol. Sie gehören zur Abnahme dieses CR, jede ist danach geprüft:

- **FUNC-graph-store:** Der Konstruktor nimmt `GraphStoreOptions`, das Modell nennt den Harness-Griff; `commit(candidate, delta)` nimmt zwei Argumente. Nötig sind ein Vertrag für die Optionen, eine Anfrage für `commit` und `realRef` je Operation.
- **FUNC-mutate:** Die Rufer der Flüsse `mutate-cmd-*` rufen `harness.mutate` oder `mutateWithStates`, nicht `Gate.apply`. Die Station dazwischen fehlt im Modell. Eine Anfrage je Operation; die Rufer in `src` und `tests` ziehen mit, kein zweiter Weg daneben.
- **FUNC-tool-context:** `recordAudit` und `serializeToolWrite` bekommen je ein Anfrage-Objekt mit Vertrag.
- **FUNC-host-proxy:** Die Operation „Werkzeug rufen“ ist die innere Funktion `dispatch` in `buildProxyRegistry`. Sie wird auf Dateiebene gerufen, mit Anfrage-Objekt.

## Nicht in diesem CR

- CR-GC-1222 (ungenutzte Symbole): eigene Liste; `cancel` steht hier, weil es eine Funktion im Modell ist.
- CR-GC-1168 (graph_reseed ohne Audit-Eintrag): Verhalten, nicht Typbindung.

## Im Bau entschieden

Stand: Nicht prüfbar bleiben nur die MCP-Werkzeuge, FUNC-read-tools und FUNC-guardrails-content (beide CR-GC-1255).

**Unverträgliche Änderungen an Exporten** (wer das Paket direkt ruft, muss die Aufrufform anpassen):

- Harness: `impact`, `subgraph`, `testImpact`, `mutate`, `mutateWithStates`, `probeMany`, `reseed` nehmen je ein Anfrage-Objekt.
- GraphStore: Konstruktor (prüft seine Anfrage jetzt) und `commit`.
- Werkzeug-Kontext: `recordAudit` und `serializeToolWrite` nehmen je ein Anfrage-Objekt.
- `createToolContext` ist gegen den Vertrag des Harness-Griffs getypt.
- `cancel` am Auto-Export entfällt.
- Neu exportiert: `dispatch` im Stellvertreter; der Einsprung der Kommandozeile liegt in `src/surface/cli-dispatch.ts`.

**Entschieden, statt zu fragen:**

- `serializeToolWrite` und `dispatch` haben die Antwort „beliebig“ (`z.unknown()`): Beide reichen durch, was die eingereihte Arbeit oder das gerufene Werkzeug liefert. Die Typprüfung sagt dort nichts über die Antwort.
- `createToolContext` prüft zur Laufzeit nicht, ob der Griff ein Exemplar der Harness-Klasse ist. Der Vertrag nennt die Glieder, ihre Signaturen stehen nur an der Klasse; deshalb eine Typzusage im Code statt eines `instanceof`, das bei zwei Paketkopien bräche. Wer ein unpassendes Objekt übergibt, merkt es erst beim ersten Zugriff.
- Im Vertrag des Werkzeug-Kontexts sind Griff und Protokoll als „Objekt“ getypt. Die Prüfung zur Laufzeit ist unverändert.
- Generator, zwei neue Regeln: Eine Operation, die im Rumpf der Partner-Funktion steht, gehört dem Partner (`beantworte`). Beim Prozesseinstieg (ohne Parameter, ohne Rückgabe) gehören die Flüsse zu Akteuren und externen Funktionen nicht zur Signatur; die Bindung der Kommandozeile sagt deshalb nur „nimmt nichts, gibt nichts“.
- FUNC-mutate zeigt weiter auf die Klasse `Gate`; `apply` wird als ihre Operation gebunden.
- Der Fluss „Audit-Eintrag“ zu den Lesern zeigt auf `createToolContext`: Er wird über den Kontext geliefert, `recordAudit` gibt nichts zurück. Die Typprüfung ist an dieser Stelle schwach.
- Der Vertrag des Stellvertreter-Rufs nennt auch Socket, Neuwahl und eigenes Register, die die Sitzung nicht schickt; er beschreibt die Anfrage an `dispatch`, wie dieser CR sie verlangt.

**Lücke, vorbestehend, übernommen in CR-GC-1255:** graph_mutate und graph_test_ingest nutzen die Schreibkette auch, ihre Anfrage-Flüsse dazu stehen nicht im Modell; die Antwort der Schreibkette ist nur zu den zwei modellierten Rufern gezogen.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2556, Tiefe 1, Wurzeln: `FUNC-graph-impact`, `FUNC-graph-expand`, `FUNC-resolve-tests-from-code`, `FUNC-reseed`, `FUNC-open-store`, `FUNC-broadcast-diff`, `FUNC-auto-export-flush`, `FUNC-auto-export-cancel`, `FUNC-cli-dispatch`._

Reichweite: 50 Elemente (FLOW 36, FUNC 14); Blackbox-Rand 29, nicht geoeffnet.

Dateien (realRef, 8):
- src/cli.ts
- src/kernel/graph-store.ts
- src/kernel/harness.ts
- src/projections/auto-export.ts
- src/projections/sicht-ablage.ts
- src/surface/create-harness.ts
- src/surface/host.ts
- src/surface/mcp-server.ts

Tests (`graph_tests`, 60):
- tests/auto-export.shutdown-flush.test.ts
- tests/auto-export.test.ts
- tests/cli-args.test.ts
- tests/cli.scaffold.test.ts
- tests/contract.live-event.test.ts
- tests/contracts.kernel.test.ts
- tests/flow-vertraege.test.ts
- tests/gitignore.test.ts
- tests/graph-version.start-from-snapshot.test.ts
- tests/harness-handle.test.ts
- tests/hooks.inject-graph-slice.test.ts
- tests/host.bridge.test.ts
- tests/knowledge-binding.test.ts
- tests/mcp.impact.test.ts
- tests/mcp.read-format.test.ts
- tests/mcp.tests-operational.test.ts
- tests/schema-guard.test.ts
- tests/store-lock.test.ts
- tests/store-recovery.test.ts
- tests/test-selection.audit.test.ts
- tests/vertrag/SCHEMA-apply-reseed-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-aufruf-ohne-daten.vertrag.test.ts
- tests/vertrag/SCHEMA-cli-command.vertrag.test.ts
- tests/vertrag/SCHEMA-config-error.vertrag.test.ts
- tests/vertrag/SCHEMA-export-marke.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-system.vertrag.test.ts
- tests/vertrag/SCHEMA-impact-slice.vertrag.test.ts
- tests/vertrag/SCHEMA-impacted-tests.vertrag.test.ts
- tests/vertrag/SCHEMA-import-access.vertrag.test.ts
- tests/vertrag/SCHEMA-import-code-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-import-result.vertrag.test.ts
- tests/vertrag/SCHEMA-import-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-import-sysml-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-init-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-install-result.vertrag.test.ts
- tests/vertrag/SCHEMA-lock-owner.vertrag.test.ts
- tests/vertrag/SCHEMA-ontologie-beschreibung.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-render-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-render-sysml-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-status.vertrag.test.ts
- tests/vertrag/SCHEMA-rewind-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-rewind-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-scaffold-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-schema-fingerprint.vertrag.test.ts
- tests/vertrag/SCHEMA-serve-sse-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-serve-sse-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-serve-stdio-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-skill-sync-result.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-store-rebuild-notice.vertrag.test.ts
- tests/vertrag/SCHEMA-test-impact-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-typbindung-ergebnis.vertrag.test.ts
- tests/vertrag/SCHEMA-typbindung-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-update-event.vertrag.test.ts
- tests/vertrag/SCHEMA-upgrade-report.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-bericht.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-verb-anfrage.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
