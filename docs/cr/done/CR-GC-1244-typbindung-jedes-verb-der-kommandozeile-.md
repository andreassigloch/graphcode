# CR-GC-1244: Typbindung: Jedes Verb der Kommandozeile hat eine eigene Anfrage

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2026-12-31 nach CR-GC-1221. Fünf CR räumen `tests/typbindung/altlast.json` leer, je einer für eine Ursache. Reihenfolge: Gegenstand, Kernel, Projektionen, Verben, Harness. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12.

## Befund

Gemessen am 2026-12-31 auf `850e4c4a`: Altlast-Liste geleert, `node dist/cli.js typbindung`, `npm run type-check`. Ergebnis: 37 Typfehler, 5 weitere Einträge sind nicht prüfbar, ihre Markierung wirkt nicht.

Acht Funktionen der Kommandozeile tragen als Anfrage SCHEMA-cli-command. Das ist nur der Name des Verbs (`CliVerbSchema` in `src/surface/cli-args.ts`). Ordner, Git-Stand und Schalter, die sie wirklich nehmen, stehen nicht im Modell.

| Funktion | nimmt im Code |
|---|---|
| FUNC-harness-cli | Aktion (init, update, remove) und Repo-Pfad als zwei Argumente |
| FUNC-init-verb | Repo-Pfad |
| FUNC-import-code-verb | Repo-Pfad, Ordner, Dateien |
| FUNC-rewind | Repo-Pfad, Git-Stand, Erzwingen, Snapshot |
| FUNC-serve-stdio | Repo-Pfad, System; gibt nichts zurück, der Vertrag nennt die Werkzeugliste |
| FUNC-vertragstest-verb | eigene Optionen; gibt die Berichte zurück, der Vertrag nennt keine Antwort |
| FUNC-render-verb | nicht prüfbar: Richtung von FLOW-graph-state offen |
| FUNC-serve-sse | nicht prüfbar: Richtung von FLOW-http-route offen |

## Ziel

Jedes Verb hat einen eigenen Anfragevertrag mit den Angaben, die es braucht. SCHEMA-cli-command bleibt nur dort, wo wirklich der Verbname übergeben wird: vom Akteur an FUNC-cli-dispatch.

## Umfang

- Modell: je Verb ein Anfragevertrag und ein eigener Fluss von FUNC-cli-dispatch statt des gemeinsamen Flusses; die Antworten von FUNC-serve-stdio und FUNC-vertragstest-verb richten.
- Code: Die Options-Typen der Verben werden Zod-Verträge und an der Grenze geparst. `scaffold(action, opts)` nimmt ein Objekt.
- `scaffold` und `serveStdio` sind Exporte von `src/index.ts`: Name und Pfad bleiben. Die neue Signatur von `scaffold` gehört als inkompatible Änderung in den Changelog.
- Rückruffunktionen in den Optionen (`trace`, `run`, `onPath`) gehören nicht in den Vertrag; sie bleiben ein zweites, freiwilliges Argument.
- Bei FUNC-render-verb und FUNC-serve-sse erst im Code nachsehen, wer wen aufruft, dann den Fluss richten.

## Abnahme

- Die Einträge dieses CR stehen nicht mehr in `tests/typbindung/altlast.json`; `node dist/cli.js typbindung` meldet jede dieser Funktionen als gebunden, keine als nicht prüfbar.
- `npm run type-check` ohne Fehler, ohne neues `@ts-expect-error`, `as any` oder `as unknown` an diesen Funktionen.
- Rot-Probe: Ein Feld in einem der geänderten Verträge umbenennen, der Typprüfer meldet die Bindung; danach zurück.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler, RC-08, RC-09, RC-12 und RC-13 bleiben bei 0.
- `npm run verify:code` grün.
- Aufruf und Ausgabe der Verben auf der Kommandozeile bleiben gleich (die vorhandenen CLI-Tests bleiben ohne Änderung ihrer Erwartungen grün).

## Nicht in diesem CR

- Neue Verben oder Schalter.
- Umlagern von Funktionen zwischen Funktionsblöcken (ITEM-2026-2130, eigener Schritt).
- Neue Regeln oder Elementtypen, Veröffentlichung.
- Die 34 Funktionen, die der Generator als nicht prüfbar meldet und die nicht auf der Liste stehen (17 Richtung offen, 10 nicht exportiert, 6 mehrere Operationen, 1 SCHEMA ohne realRef). Sie sind nicht rot, sondern ungeprüft; das ist ein eigenes Thema.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Harness an der Brücke (FUNC-serve-sse):** Der Vertrag nennt die Oberfläche des Harness (`HarnessHandle`); dass dahinter der echte Harness steht, prüft die Brücke beim Anlegen und bricht sonst ab. Grund: So bindet der Typprüfer die Anfrage ohne Typumdeutung.
- **Gesundheitsprüfung ist eine eigene Funktion:** Sie war eine private Methode der Brücke, deshalb war ihr Aufruf nicht erkennbar und die Richtung von FLOW-http-route offen. Jetzt ruft die Brücke sie als eigene Funktion; die Zahl der verbundenen Zuschauer bekommt sie übergeben. Die Antwort ist unverändert.
- **Richtung FLOW-graph-state:** Die Kante zu FUNC-render-verb ist entfallen. Grund: Das Verb holt den Graphen selbst beim Harness.
- **FLOW-tool-surface ist asynchron:** FUNC-serve-stdio gibt nichts zurück; die Werkzeugliste wird vorab bereitgestellt.
- **Antwort der Brücke:** FLOW-host-ready trägt den neuen Vertrag SCHEMA-serve-sse-antwort (Port und Halt) statt des Gesundheitsberichts. Grund: Das ist, was die Kommandozeile zurückbekommt.
- **SCHEMA-cli-command bleibt:** Andere Verben (Status, Dienstverben, Skill-Abgleich, Upgrade) tragen ihn noch; sie sind nicht Teil dieses CR.
- **Inkompatibel für Nutzer der Paket-Exporte** (eine Changelog-Datei gibt es nicht): `scaffold` nimmt ein Objekt aus Aktion und Repo-Pfad. `HostBridgeOptions` ist jetzt der Typ des Anfragevertrags; der Harness darin ist als Oberfläche typisiert, unbekannte Felder werden abgelehnt. Die Rückmeldefunktion `trace` von Code-Import und Rückspulen ist ein zweites Argument.
- **Ein Test geändert:** Er nannte die Datei der Brücke als Beispiel für „kein umhüllter Vertrag“; das gilt nicht mehr. Er nimmt jetzt eine andere Datei, die Erwartung ist gleich.
- **Name des Anfragevertrags:** Der Auftrag des Verbs heißt SCHEMA-vertragstest-verb-anfrage, weil CR-GC-1243 parallel SCHEMA-vertragstest-anfrage für den Erzeuger vergeben hat.
- **Rot-Probe:** Verlangt eine der acht Funktionen mehr als ihr Vertrag, meldet der Typprüfer die Bindung (acht von acht). Ein umbenanntes Vertragsfeld meldet er an der Funktion und an den Aufrufern, nicht in der Bindungsdatei, weil die Funktion ihren Typ aus dem Vertrag nimmt.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2499, Tiefe 1, Wurzeln: `FUNC-harness-cli`, `FUNC-init-verb`, `FUNC-import-code-verb`, `FUNC-rewind`, `FUNC-serve-stdio`, `FUNC-vertragstest-verb`, `FUNC-render-verb`, `FUNC-serve-sse`._

Reichweite: 36 Elemente (FLOW 24, FUNC 12); Blackbox-Rand 24, nicht geoeffnet.

Dateien (realRef, 11):
- src/kernel/harness.ts
- src/kernel/own-kuzu.ts
- src/projections/sicht-ablage.ts
- src/surface/host.ts
- src/surface/import-code-verb.ts
- src/surface/init-verb.ts
- src/surface/mcp-server.ts
- src/surface/render-verb.ts
- src/surface/rewind.ts
- src/surface/scaffold.ts
- src/surface/vertragstest-verb.ts

Tests (`graph_tests`, 72):
- tests/claude-md-steering-lever3.test.ts
- tests/claude-md-zusammenarbeit-init.test.ts
- tests/claude-md-zusammenarbeit-remove.test.ts
- tests/claude-md-zusammenarbeit-update.test.ts
- tests/cli.scaffold.test.ts
- tests/contract.live-event.test.ts
- tests/contracts.kernel.test.ts
- tests/exporter.test.ts
- tests/flow-vertraege.test.ts
- tests/gitignore.test.ts
- tests/harness-handle.test.ts
- tests/host.bridge.test.ts
- tests/import-code-befund-element.test.ts
- tests/import-code-umbenennung.test.ts
- tests/import-code-verb.test.ts
- tests/init-verb.test.ts
- tests/knowledge-binding.test.ts
- tests/kontextgrenze.scaffold.test.ts
- tests/mcp.agent-agnostic.test.ts
- tests/mcp.mutate-answer.test.ts
- tests/mcp.stdio-server.test.ts
- tests/mit-harness.test.ts
- tests/mutate.schema-guard.test.ts
- tests/render-verb.test.ts
- tests/rewind.test.ts
- tests/tool-context.test.ts
- tests/tool-contract.test.ts
- tests/vertrag/SCHEMA-aufruf-ohne-daten.vertrag.test.ts
- tests/vertrag/SCHEMA-cli-command.vertrag.test.ts
- tests/vertrag/SCHEMA-config-error-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-graph-json-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-graph-json-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-export-input.vertrag.test.ts
- tests/vertrag/SCHEMA-export-marke-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-marke.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-config.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-health-report.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-system.vertrag.test.ts
- tests/vertrag/SCHEMA-host-alter-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-host-alter.vertrag.test.ts
- tests/vertrag/SCHEMA-import-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-init-report.vertrag.test.ts
- tests/vertrag/SCHEMA-install-result.vertrag.test.ts
- tests/vertrag/SCHEMA-job-scheibe-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-job-scheibe.vertrag.test.ts
- tests/vertrag/SCHEMA-kontextgrenze.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-text.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-view.vertrag.test.ts
- tests/vertrag/SCHEMA-mcp-tool-registry.vertrag.test.ts
- tests/vertrag/SCHEMA-mitgliedsname.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-command.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-own-kuzu-options.vertrag.test.ts
- tests/vertrag/SCHEMA-paketstand-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-paketstand.vertrag.test.ts
- tests/vertrag/SCHEMA-policy-nachziehen-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-policy-nachziehen-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-render-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-rewind-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-json-comments-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-json-comments-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-tool-context.vertrag.test.ts
- tests/vertrag/SCHEMA-update-event.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-bericht.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-satz.vertrag.test.ts
- tests/vertragstest.test.ts
- tests/werkzeug-register-typ.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
