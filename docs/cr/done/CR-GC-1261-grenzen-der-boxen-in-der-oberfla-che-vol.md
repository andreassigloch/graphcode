# CR-GC-1261: Grenzen der Boxen in der Oberfläche vollständig im Modell

**Erstellt:** 2027-01-01
CR-GC-1257 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2027-01-01, Bau vom Auftraggeber am selben Tag freigegeben. Einer von drei CR, die vor CR-GC-1257 die Grenzen der Boxen im Modell vollständig machen: Kern, dann Schleife und Projektionen, dann Oberfläche. Dieser setzt die CR für Kern sowie Schleife und Projektionen voraus. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12.

## Befund

Gemessen am 2027-01-01 auf `d5a68a61` (grob, Rahmen je Datei, Messung in CR-GC-1257): 21 Symbole in `src/surface` werden außerhalb ihrer Box benutzt oder liegen in einer Datei ohne zugeordneten Block, und das Modell kennt sie weder als Funktion noch als Vertrag.

| Symbol | Art | Genutzt |
|---|---|---|
| `src/surface/audit.ts#bindAuditTools` | Funktion | über eine Blockgrenze |
| `src/surface/emit.ts#registerEmitters` | Funktion | über eine Blockgrenze |
| `src/surface/gve-sessions.ts#isAlive` | Funktion | über eine Blockgrenze |
| `src/surface/gve.ts#PROBE_TIMEOUT_MS` | Konstante oder Objekt | über eine Blockgrenze |
| `src/surface/host.ts#serveHost` | Funktion | über eine Blockgrenze |
| `src/surface/import-doc-tool.ts#bindImportDocTools` | Funktion | über eine Blockgrenze |
| `src/surface/rewind.ts#RewindError` | Fehlerklasse | über eine Blockgrenze |
| `src/surface/scaffold-templates.ts#GUARDRAILS_FILE` | Konstante oder Objekt | Nutzer teils ohne Block |
| `src/surface/scaffold-templates.ts#HOST_ENTRY` | Konstante oder Objekt | über eine Blockgrenze |
| `src/surface/scaffold-templates.ts#PACKAGE_NAME` | Konstante oder Objekt | über eine Blockgrenze |
| `src/surface/service-verbs.ts#CLI_ONLY_TOOLS` | Konstante oder Objekt | über eine Blockgrenze |
| `src/surface/status.ts#compareVersions` | Funktion | über eine Blockgrenze |
| `src/surface/status.ts#eigenerCodeVeraltet` | Funktion | über eine Blockgrenze |
| `src/surface/status.ts#formatStatus` | Funktion | über eine Blockgrenze |
| `src/surface/status.ts#readHostStatus` | Funktion | über eine Blockgrenze |
| `src/surface/status.ts#readRepoInstallVersion` | Funktion | über eine Blockgrenze |
| `src/surface/status.ts#statusIsHealthy` | Funktion | über eine Blockgrenze |
| `src/surface/wissensdatei.ts#KNOWLEDGE_HOOK` | Konstante oder Objekt | Nutzer teils ohne Block |
| `src/surface/wissensdatei.ts#withKnowledgeHooks` | Funktion | ohne Block |
| `src/surface/wissensdatei.ts#withKnowledgeInstruction` | Funktion | ohne Block |
| `src/surface/write.ts#bindWriteTools` | Funktion | über eine Blockgrenze |

Ohne Fluss im Modell, obwohl das Ziel dort eine Funktion ist: `host-shim.ts` nutzt `GraphCodeHarness`, `mcp-server.ts` nutzt `loadGraphcodeConfig` und `paketStand`. Dateien ohne Funktion, die modellierte Funktionen rufen: `scaffold-templates.ts`, `wissensdatei.ts`, `src/cli.ts`.

Zehn Funktionen nehmen mehr als einen Parameter, ihr Vertrag nennt einen: `bindToolsToHarness`, `createToolContext` (je 3), `collectStatus`, `createHarness`, `buildMcpServer`, `attachGve`, `executeImportCode`, `executeInit`, `executeRewind`, `executeUpgrade` (je 2).

Dazu kommen Symbole aus Sammel-Exporten, die die Messung nicht nach Art eingeordnet hat (insgesamt 22, für alle drei CR). Ob ein Symbol wirklich eine Grenze verlässt, wird je Symbol am Code geprüft, nicht aus dieser Tabelle übernommen.

## Ziel

- Was in `src/surface` eine Box verlässt, steht mit Vertrag im Modell. Was nur ein Block nutzt, bleibt frei.
- Jede Datei mit gemeinsam genutztem Code hat eine besitzende Funktion oder gehört erkennbar zu genau einem Block.

## Umfang

Je Symbol gilt die erste Möglichkeit, die passt (Zusammenlegen vor Aufteilen):

1. Kein echter Nutzer außerhalb der Box: nichts zu tun, mit Grund in der Zählung.
2. Umzug des Codes in die Datei des Blocks, der ihn allein nutzt, oder Löschen, wenn ihn niemand nutzt und das Modell ihn nicht verlangt.
3. Eine vorhandene Funktion deckt die Leistung: Nutzer rufen diese, der zweite Weg entfällt.
4. Eigene Funktion mit Anforderung, Testfall und Vertrag für Ein- und Ausgang, samt Fluss je Nutzer. Ähnliche Funktionen mit denselben Nutzern werden eine.
5. Konstante über eine Grenze: Konfiguration mit Fluss je Leser (FAQ `konstante-einmal`). Fester Text oder Katalog: über die Funktion, die ihn liefert.
6. Fehlerklasse über eine Grenze: wie eine Funktion, keine Ausnahme (FAQ `was-ins-modell-code`).

Die Funktionen mit mehr als einem Parameter nehmen danach genau ihre Anfrage aus dem Vertrag; ein zusätzlicher Parameter ist für die Typbindung sonst unsichtbar (A11).

Der alte Import entfällt im selben Zug, ohne Re-Export. Verträge und Typen sind frei. Funktionen werden nicht zwischen Funktionsblöcken umgelagert. `FUNC-goal-steerer` bleibt unverändert.

## Abnahme

- Die Zählung je Symbol steht im CR: gerichtet wie, oder mit Codebeleg keine Grenze. Zählung nach dem Bau für `src/surface`: 0 Symbole über eine Modul- oder Blockgrenze ohne Modelleintrag, 0 gemeinsam genutzte Dateien ohne Besitzer. Keine Ausnahmeliste.
- `node dist/cli.js typbindung`: alle Blatt-Funktionen gebunden, Exit 0.
- Je neuem oder geändertem Vertrag ein Vertragstest, je neuer Funktion ein Testfall, einmal rot gesehen.
- Verhalten unverändert: Ausgaben der betroffenen Werkzeuge und Sichten sind auf demselben Modellstand vorher und nachher gleich, außer wo „Im Bau entschieden“ eine Änderung nennt.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler, RC-08, RC-09, RC-12 und RC-13 ohne Befund. `npm run type-check` und `npm run verify:code` grün.

## Nicht in diesem CR

- Exporte, die niemand oder nur Tests benutzen: kein Verstoß (Entscheidung in CR-GC-1257). Ungenutztes entfernt CR-GC-1222.
- Erlaubnisse für Dateien, Uhr und Umgebung sowie die Sperre selbst: CR-GC-1257.
- Regeln oder `@sigloch/contracts` ändern.

---

## Entscheidungen

keine

## Im Bau entschieden

### Zählung je Symbol

Möglichkeiten 1 bis 6 wie unter „Umfang“.

| Symbol | Weg | Ergebnis und Beleg |
|---|---|---|
| `PACKAGE_NAME`, `HOST_ENTRY`, `GUARDRAILS_FILE`, `KNOWLEDGE_HOOK`, `withKnowledgeHooks`, `withKnowledgeInstruction` | 1 | Nutzer nur in Gerüst, Anlegen, Upgrade und Status, alle im Block Bedienung |
| `compareVersions`, `formatStatus`, `statusIsHealthy`, `readHostStatus`, `readRepoInstallVersion` | 1 | Nutzer `upgrade.ts` und `cli-dispatch.ts`, gleicher Block |
| `bindAuditTools`, `bindWriteTools` | 4 | Werkzeug-Bereitstellung als Fluss an das Register, getragen von `audit_stats` und `graph_merge`, Vertrag „Werkzeug“ |
| `bindImportDocTools` | 4 | wie oben, getragen von der Funktion des Dokumentimports |
| `serveHost` | 3 | steht an den vorhandenen Flüssen zum Start des Hosts |
| `registerEmitters` | 3 | Operation von „Änderungsereignis melden“; der unbenutzte Rückgabewert entfällt |
| `isAlive` | 3 und 4 | zwei gleiche Proben (Sperre, Viewer-Sitzungen) zu einer Funktion „is-alive“ im Kern zusammengelegt |
| `PROBE_TIMEOUT_MS` | 3 und 4 | die doppelte Viewer-Probe ist eine Funktion „viewer-probe“; die Frist bleibt darin |
| `eigenerCodeVeraltet` | 2 | gelöscht, der Host-Start nutzt die Alters-Prüfung |
| `CLI_ONLY_TOOLS` | 5 | Liste kommt über `cliWerkzeuge()` aus den Dienstverben |
| `RewindError` | 6 | eigene Funktion mit Anforderung, Test und Vertrag |
| `GraphCodeHarness` in `host-shim.ts` | 1 | nur `instanceof`-Vergleich über den Prototyp, kein Aufruf |
| `loadGraphcodeConfig` in `mcp-server.ts` | 2 | ungenutzter Import entfernt |
| `paketStand`, `bootStempel` | 1 | vorhandene Flüsse decken die Nutzung |
| Fehlerklassen beim Auffangen (`cli-dispatch.ts`, `mcp-server.ts`) | 6 | Fehlerweg; der Fluss der Fehlerfunktion geht an ihren Erzeuger |

Alle zehn Funktionen mit mehr als einem Parameter nehmen jetzt genau ihre Anfrage.

### Eigene Festlegungen

- `isAlive`: eine Nummer, die keine positive Ganzzahl ist, gilt als lebend (Verhalten der Sperre). Die Viewer-Sitzungen meldeten für eine unlesbare Nummer bisher „beendet“.
- Die Werkzeug-Bereitstellung hat keinen Anfrage-Fluss: Der Vertrag des Werkzeug-Kontexts kennt den Harness nur als Objekt, eine Bindung bräuchte einen Cast. Im Modell steht, was die Box verlässt (die Werkzeuge).
- Zwei ungetypte Aufrufer von `bindToolsToHarness` fand erst die Abnahme: `scripts/messung.mjs` und die Anleitung im Skill `se:import-doc` (jetzt Version 6). Beide nutzen die neue Form.
- Der Vertrag „Harness-Konfiguration“ hatte keinen Fluss mehr und ist mit seinem Vertragstest entfernt; die Anfrage von `createHarness` enthält dieselben Felder.

### Nicht verträgliche Exporte

| Export | vorher | nachher | Bekannte Aufrufer |
|---|---|---|---|
| `bindToolsToHarness` (Paket, `./mcp`) | `(harness, auditLog?, opts?)` | `({harness, auditLog?, template?})` | bok `scripts/aise/test-items.mjs`, `test-cr-close.mjs`; graph-view-edit `tests/edit-mode.test.mjs`, `tests/e2e/genesis-one-node.spec.mjs`, `tests/helpers/repo-host.mjs`; sigloch-modules `packages/cr/tests/hilfe.ts` |
| `buildMcpServer` | `(harness, auditLog?)` | `({harness, auditLog?})` | keine außerhalb |
| `createHarness` mit zweitem Argument | `(config, opts)` | `({...config, ...opts})` | ein Argument bleibt gültig |
| `registerEmitters` | `(hooks, opts)`, gibt eine Hook-Kennung zurück | `({hooks, onEvent?})`, ohne Rückgabe | keine außerhalb |
| Typ `RegisterEmittersOptions` | exportiert | entfällt | keine außerhalb |

Intern ebenso geändert: `createToolContext`, `attachGve`, `collectStatus`, `executeImportCode`, `executeRewind`, `executeInit`, `executeUpgrade`, `CLI_ONLY_TOOLS`.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2629, Tiefe 1, Wurzeln: `MOD-surface`._

Reichweite: 48 Elemente (FUNC 48); Blackbox-Rand 222, nicht geoeffnet.

Dateien (realRef, 32):
- src/surface/audit.ts
- src/surface/cli-dispatch.ts
- src/surface/config-nachziehen.ts
- src/surface/create-harness.ts
- src/surface/emit.ts
- src/surface/gve-sessions.ts
- src/surface/gve.ts
- src/surface/host-shim.ts
- src/surface/host.ts
- src/surface/import-code-verb.ts
- src/surface/import-doc-tool.ts
- src/surface/init-verb.ts
- src/surface/mcp-server.ts
- src/surface/mcp-tools.ts
- src/surface/measured.ts
- src/surface/mit-harness.ts
- src/surface/own-kuzu.ts
- src/surface/read.ts
- src/surface/render-verb.ts
- src/surface/rewind.ts
- src/surface/scaffold-docs.ts
- src/surface/scaffold.ts
- src/surface/service-verbs.ts
- src/surface/session-lifecycle.ts
- src/surface/skill-sync.ts
- src/surface/status.ts
- src/surface/sysml-verbs.ts
- src/surface/tool-context.ts
- src/surface/typbindung-verb.ts
- src/surface/upgrade.ts
- src/surface/vertragstest-verb.ts
- src/surface/write.ts

Tests (`graph_tests`, 294):
- tests/answer-contracts-help-get-node.test.ts
- tests/audit.code-state.test.ts
- tests/audit.origin.test.ts
- tests/audit.rules-passed.test.ts
- tests/audit.skill-und-feuerbild.test.ts
- tests/audit.stats.test.ts
- tests/audit.trail-projection.test.ts
- tests/bootstrap.test.ts
- tests/claude-md-steering-lever3.test.ts
- tests/claude-md-zusammenarbeit-init.test.ts
- tests/claude-md-zusammenarbeit-remove.test.ts
- tests/claude-md-zusammenarbeit-update.test.ts
- tests/cli-args.test.ts
- tests/cli-pipe-ausgabe.test.ts
- tests/cli.scaffold.test.ts
- tests/config-nachziehen.test.ts
- tests/config.test.ts
- tests/contract.live-event.test.ts
- tests/contracts.surface.test.ts
- tests/distribution.test.ts
- tests/flow-vertraege.test.ts
- tests/gate.urteilt-und-speichert.test.ts
- tests/gitignore.test.ts
- tests/graph-version.start-from-snapshot.test.ts
- tests/graphcode-md-kontextgrenze.test.ts
- tests/gve-autostart.test.ts
- tests/gve-supervision.test.ts
- tests/harness-handle.test.ts
- tests/hooks.applied-delta.test.ts
- tests/hooks.inject-graph-slice.test.ts
- tests/hooks.live-view.test.ts
- tests/hooks.prompt-relay.test.ts
- tests/host-ende-sichtbar.test.ts
- tests/host-shim.test.ts
- tests/host.bridge-attach.test.ts
- tests/host.bridge.test.ts
- tests/import-code-befund-element.test.ts
- tests/import-code-umbenennung.test.ts
- tests/import-code-verb.test.ts
- tests/import-doc-grenzen.test.ts
- tests/import-doc-tool.test.ts
- tests/import-modus.test.ts
- tests/import-sysml.test.ts
- tests/init-verb.test.ts
- tests/knowledge-binding.test.ts
- tests/kontextgrenze.scaffold.test.ts
- tests/live-feed.test.ts
- tests/mcp.agent-agnostic.test.ts
- tests/mcp.context.test.ts
- tests/mcp.help.test.ts
- tests/mcp.impact.test.ts
- tests/mcp.member-name.test.ts
- tests/mcp.merge.test.ts
- tests/mcp.mutate-answer.test.ts
- tests/mcp.mutate-input.test.ts
- tests/mcp.readiness.test.ts
- tests/mcp.reseed.test.ts
- tests/mcp.stdio-server.test.ts
- tests/metrics.test.ts
- tests/mit-harness.test.ts
- tests/mutate.ergebnisfelder-gesperrt.test.ts
- tests/mutate.formate-ops.test.ts
- tests/mutate.schema-guard.test.ts
- tests/no-default-policy-when-judging.test.ts
- tests/occ-delta.test.ts
- tests/paket-und-plattenstand.test.ts
- tests/panels.test.ts
- tests/policy-herkunft.test.ts
- tests/rc04.erzeuger-parst-loop-projections.test.ts
- tests/rc04.kern-erzeuger-parst.test.ts
- tests/rc04.surface-erzeuger-parst.test.ts
- tests/readiness.erzeuger-parst.test.ts
- tests/render-sysml.test.ts
- tests/render-verb.test.ts
- tests/repo-lifecycle.integration.test.ts
- tests/rewind.test.ts
- tests/rig-measured.test.ts
- tests/schema-parse-at-interface.test.ts
- tests/service-verbs.test.ts
- tests/session-lifecycle.test.ts
- tests/sitzung-kpi.test.ts
- tests/skill-nennt-parameter.test.ts
- tests/status.test.ts
- tests/store-lock.test.ts
- tests/tool-context.test.ts
- tests/tool-contract.test.ts
- tests/tool-description-params.test.ts
- tests/typbindung.test.ts
- tests/uid-schreibweise.test.ts
- tests/umgebungswerte.test.ts
- tests/upgrade.test.ts
- tests/vertrag/SCHEMA-arbeitsmenge-aus-audit-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-audit-record.vertrag.test.ts
- tests/vertrag/SCHEMA-audit-stats-input.vertrag.test.ts
- tests/vertrag/SCHEMA-audit-stats.vertrag.test.ts
- tests/vertrag/SCHEMA-audit-trail-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-audit-trail-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-aufruf-ohne-daten.vertrag.test.ts
- tests/vertrag/SCHEMA-auto-export-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-auto-export-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-batch-for-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-batch-for-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-bericht-fehlt.vertrag.test.ts
- tests/vertrag/SCHEMA-branch-merge-report.vertrag.test.ts
- tests/vertrag/SCHEMA-cli-command.vertrag.test.ts
- tests/vertrag/SCHEMA-code-facts.vertrag.test.ts
- tests/vertrag/SCHEMA-codestand.vertrag.test.ts
- tests/vertrag/SCHEMA-compute-steering-delta-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-config-error-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-config-error.vertrag.test.ts
- tests/vertrag/SCHEMA-context-input.vertrag.test.ts
- tests/vertrag/SCHEMA-datei-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-datei-text.vertrag.test.ts
- tests/vertrag/SCHEMA-decode-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-decode-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-eigner-prozess.vertrag.test.ts
- tests/vertrag/SCHEMA-eigner-start.vertrag.test.ts
- tests/vertrag/SCHEMA-elements-input.vertrag.test.ts
- tests/vertrag/SCHEMA-emit-trajectory-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-expand-input.vertrag.test.ts
- tests/vertrag/SCHEMA-export-graph-json-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-graph-json-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-export-input.vertrag.test.ts
- tests/vertrag/SCHEMA-export-markdown-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-marke-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-marke.vertrag.test.ts
- tests/vertrag/SCHEMA-extract-code-facts-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-extract-mode-machines-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-fremdaufruf-schritt.vertrag.test.ts
- tests/vertrag/SCHEMA-fremdaufruf-tiefe.vertrag.test.ts
- tests/vertrag/SCHEMA-gate-outcome.vertrag.test.ts
- tests/vertrag/SCHEMA-geladene-config.vertrag.test.ts
- tests/vertrag/SCHEMA-generate-input.vertrag.test.ts
- tests/vertrag/SCHEMA-generation-step.vertrag.test.ts
- tests/vertrag/SCHEMA-get-edges-input.vertrag.test.ts
- tests/vertrag/SCHEMA-get-node-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-get-node-input.vertrag.test.ts
- tests/vertrag/SCHEMA-git-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-git-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-context-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-elements-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-expand-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-get-edges-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-impact-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-merge-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-merge-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-mutate-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-readiness-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-reseed-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-graphcode-config.vertrag.test.ts
- tests/vertrag/SCHEMA-group-violations-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-gve-supervise-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-config.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-health-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-health-report.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-data.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-system-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-system.vertrag.test.ts
- tests/vertrag/SCHEMA-host-alter-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-host-alter.vertrag.test.ts
- tests/vertrag/SCHEMA-host-socket-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-host-socket-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-impact-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-impact-input.vertrag.test.ts
- tests/vertrag/SCHEMA-impact-slice.vertrag.test.ts
- tests/vertrag/SCHEMA-import-code-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-import-doc-limits.vertrag.test.ts
- tests/vertrag/SCHEMA-import-doc-structure-input.vertrag.test.ts
- tests/vertrag/SCHEMA-import-doc-structure-result.vertrag.test.ts
- tests/vertrag/SCHEMA-import-result.vertrag.test.ts
- tests/vertrag/SCHEMA-import-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-import-sysml-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-import-sysml-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-init-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-init-report.vertrag.test.ts
- tests/vertrag/SCHEMA-install-result.vertrag.test.ts
- tests/vertrag/SCHEMA-installierte-contracts-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-installierte-contracts-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-job-scheibe-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-job-scheibe.vertrag.test.ts
- tests/vertrag/SCHEMA-kontextgrenze.vertrag.test.ts
- tests/vertrag/SCHEMA-lebende-sitzungen.vertrag.test.ts
- tests/vertrag/SCHEMA-lock-owner.vertrag.test.ts
- tests/vertrag/SCHEMA-lock-vorhanden.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-text.vertrag.test.ts
- tests/vertrag/SCHEMA-mcp-eintrag.vertrag.test.ts
- tests/vertrag/SCHEMA-mcp-server.vertrag.test.ts
- tests/vertrag/SCHEMA-mcp-tool-registry.vertrag.test.ts
- tests/vertrag/SCHEMA-mcp-tool.vertrag.test.ts
- tests/vertrag/SCHEMA-messaufbau-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-messaufbau.vertrag.test.ts
- tests/vertrag/SCHEMA-metrics-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-metrics-input.vertrag.test.ts
- tests/vertrag/SCHEMA-mitgliedsname.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-extraction.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-of-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-of-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-neueste-aenderung-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-neueste-aenderung-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-offene-punkte-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-offene-punkte.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-own-kuzu-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-own-kuzu-options.vertrag.test.ts
- tests/vertrag/SCHEMA-paketstand-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-paketstand.vertrag.test.ts
- tests/vertrag/SCHEMA-pdf-pfad-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-pdf-text-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-policy-nachziehen-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-policy-nachziehen-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-programm-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-programm-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-proxy-bau-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-proxy-ruf-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-proxy-ruf-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-prozess-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-prozess-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-prozess-im-repo-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-readiness-input.vertrag.test.ts
- tests/vertrag/SCHEMA-record-audit-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-regelbefunde.vertrag.test.ts
- tests/vertrag/SCHEMA-render-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-render-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-render-sysml-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-render-sysml-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-replay-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-status.vertrag.test.ts
- tests/vertrag/SCHEMA-reseed-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-reseed-input.vertrag.test.ts
- tests/vertrag/SCHEMA-rewind-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-rewind-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-scaffold-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-schreibe-config-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-serve-sse-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-serve-sse-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-serve-stdio-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-service-verb-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-service-verb-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-session-lifecycle-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-session-lifecycle.vertrag.test.ts
- tests/vertrag/SCHEMA-shim-request.vertrag.test.ts
- tests/vertrag/SCHEMA-shim-response.vertrag.test.ts
- tests/vertrag/SCHEMA-sitzungsende.vertrag.test.ts
- tests/vertrag/SCHEMA-sitzungsgedaechtnis.vertrag.test.ts
- tests/vertrag/SCHEMA-skill-sync-result.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-stand.vertrag.test.ts
- tests/vertrag/SCHEMA-sperrbesitzer-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-sperrbesitzer.vertrag.test.ts
- tests/vertrag/SCHEMA-steering-delta.vertrag.test.ts
- tests/vertrag/SCHEMA-steering-snapshot.vertrag.test.ts
- tests/vertrag/SCHEMA-store-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-json-comments-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-json-comments-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-violation-context-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-subgraph-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-sync-skills-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-take-steering-snapshot-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-tool-context.vertrag.test.ts
- tests/vertrag/SCHEMA-typbindung-eingabe.vertrag.test.ts
- tests/vertrag/SCHEMA-typbindung-ergebnis.vertrag.test.ts
- tests/vertrag/SCHEMA-typbindung-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-type-of-deleted-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-type-of-deleted-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-update-event.vertrag.test.ts
- tests/vertrag/SCHEMA-update-hook-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-update-hook-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-upgrade-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-upgrade-report.vertrag.test.ts
- tests/vertrag/SCHEMA-vermerkter-viewer.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-bericht.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-verb-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-viewer-adresse.vertrag.test.ts
- tests/vertrag/SCHEMA-viewer-config-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-viewer-config-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-wandler-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-wandler-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-work-order-silent.vertrag.test.ts
- tests/vertrag/SCHEMA-work-order.vertrag.test.ts
- tests/vertrag/SCHEMA-work-set.vertrag.test.ts
- tests/vertrag/SCHEMA-write-slot-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-write-slot-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-bericht.vertrag.test.ts
- tests/vertragstest.test.ts
- tests/vorspann.test.ts
- tests/werkzeug-eingang-geparst.test.ts
- tests/werkzeug-register-typ.test.ts

TEST ohne Bindung (keine testRefs, laeuft in keiner Auswahl): TEST-cache, TEST-capture

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
