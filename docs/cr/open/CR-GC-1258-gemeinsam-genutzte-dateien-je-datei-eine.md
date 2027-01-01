# CR-GC-1258: Gemeinsam genutzte Dateien: je Datei eine besitzende Funktion mit Vertrag

**Erstellt:** 2027-01-01

---

Restarbeit aus CR-GC-1256, ITEM-2026-2130. Reihenfolge: vor CR-GC-1257, denn der abgeleitete Rahmen einer Box braucht den Besitzer jeder gemeinsam genutzten Datei. Nur geschnitten, Bau nicht freigegeben.

## Befund

Geteilter veränderlicher Zustand gehört einer eigenen Funktion mit Vertrag, auch wenn er eine Datei ist (FAQ `geteilter-zustand`). Die Zählung in CR-GC-1256 nennt acht Dateien oder Ordner, die mehrere Funktionen nutzen und die im Modell noch keinen Besitzer haben. Die Liste ist aus dem Code zusammengestellt, nicht maschinell:

| Datei | genutzt von |
|---|---|
| `.graphcode/owner.lock` | claim-store-lock, collect-status, upgrade |
| `.graphcode/sessions/` | gve-sessions, gve-supervise |
| `docs/views/dashboard.url` | gve-supervise, collect-status; geschrieben vom Viewer |
| Modell-Snapshot unter `docs/graph` | graph-export-snapshot schreibt; rewind, sicht-ablage, stand-verlauf, vertragstest-verb lesen |
| `.mcp.json` | harness-cli, collect-status |
| `graphcode.config.jsonc` | harness-cli schreibt, load-config liest |
| `.claude/settings.json` | harness-cli, config-nachziehen |
| Audit-Protokoll und Trajektorie unter `.graphcode/` | tool-context, emit-trajectory, audit-trail, audit-stats |

## Ziel

- Jede dieser Dateien hat genau eine Funktion, die ihr Format kennt, mit Vertrag für Lesen und Schreiben.
- Jede andere Funktion erreicht die Datei nur über diese Funktion; der Zugriff steht als Fluss im Modell.

## Umfang

- Die Liste zuerst mit `scripts/aussenzugriffe.mjs` und den Pfaden im Code gegenprüfen; fehlende Dateien ergänzen.
- Je Datei zuerst eine vorhandene Funktion als Besitzer nehmen (Kandidaten: sperrbesitzer, snapshot-pfad, load-config, gve-sessions, vermerkter-viewer), eine neue nur, wo keine passt.
- Den zweiten Zugriffsweg im Code entfernen, nicht daneben stehen lassen. Das Verhalten bleibt gleich.
- Eine Datei, die ein fremdes Programm schreibt oder liest (`dashboard.url`, `.mcp.json`, `.claude/settings.json`), zusätzlich gegen die FAQ `fremdsystem-als-akteur` prüfen.

## Abnahme

- Die Zählung zeigt je Datei der Tabelle nur noch die besitzende Funktion als Zugreifer; Ausnahmen sind im CR mit Grund genannt.
- Jeder neue oder geänderte Vertrag hat seinen Vertragstest; `node dist/cli.js typbindung` bindet jede Funktion.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler, keine neue Warnung.
- `npm run type-check` und `npm run verify:code` grün.

## Nicht in diesem CR

- Dateien, die nur eine Funktion nutzt, sowie Uhr und Zufall: Ihre Form klärt CR-GC-1257.
- Sperren im Hook und in der CI: CR-GC-1257.
- Andere Dateiformate oder Ablageorte: Das wäre eine Verhaltensänderung.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2615, Tiefe 1, Wurzeln: `FUNC-claim-store-lock`, `FUNC-gve-sessions`, `FUNC-gve-supervise`, `FUNC-collect-status`, `FUNC-graph-export-snapshot`, `FUNC-load-config`, `FUNC-config-nachziehen`, `FUNC-emit-trajectory`._

Reichweite: 51 Elemente (FLOW 38, FUNC 13); Blackbox-Rand 28, nicht geoeffnet.

Dateien (realRef, 13):
- src/kernel/config.ts
- src/kernel/harness.ts
- src/kernel/store-lock.ts
- src/projections/export.ts
- src/projections/sicht-ablage.ts
- src/projections/trajectory.ts
- src/surface/config-nachziehen.ts
- src/surface/gve-sessions.ts
- src/surface/gve.ts
- src/surface/import-code-verb.ts
- src/surface/status.ts
- src/surface/sysml-verbs.ts
- src/surface/tool-context.ts

Tests (`graph_tests`, 78):
- tests/boot-stempel-prozess.test.ts
- tests/cli.scaffold.test.ts
- tests/config-nachziehen.test.ts
- tests/config.test.ts
- tests/contracts.kernel.test.ts
- tests/export-graph-guard.test.ts
- tests/exporter.test.ts
- tests/flow-vertraege.test.ts
- tests/gitignore.test.ts
- tests/gve-autostart.test.ts
- tests/gve-supervision.test.ts
- tests/harness-handle.test.ts
- tests/harness.import-rejected-traces.test.ts
- tests/hooks.learning-emit.test.ts
- tests/host-ende-sichtbar.test.ts
- tests/knowledge-binding.test.ts
- tests/kontextgrenze.config.test.ts
- tests/mcp.export-guard.test.ts
- tests/no-default-policy-when-judging.test.ts
- tests/policy-herkunft.test.ts
- tests/rig-measured.test.ts
- tests/smoke.create-harness.test.ts
- tests/status.test.ts
- tests/store-lock.test.ts
- tests/target-profile.test.ts
- tests/tool-contract.test.ts
- tests/trajectory-stamps.test.ts
- tests/trajectory.feed-anchor.test.ts
- tests/upgrade.test.ts
- tests/vertrag/SCHEMA-aufruf-ohne-daten.vertrag.test.ts
- tests/vertrag/SCHEMA-cli-command.vertrag.test.ts
- tests/vertrag/SCHEMA-config-error-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-emit-trajectory-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-export-graph-json-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-graph-json-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-export-input.vertrag.test.ts
- tests/vertrag/SCHEMA-export-markdown-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-marke.vertrag.test.ts
- tests/vertrag/SCHEMA-geladene-config.vertrag.test.ts
- tests/vertrag/SCHEMA-graphcode-config.vertrag.test.ts
- tests/vertrag/SCHEMA-gve-supervise-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-held-back-traces-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-host-alter-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-host-alter.vertrag.test.ts
- tests/vertrag/SCHEMA-import-doc-limits.vertrag.test.ts
- tests/vertrag/SCHEMA-kanten-ohne-muster.vertrag.test.ts
- tests/vertrag/SCHEMA-lebende-sitzungen.vertrag.test.ts
- tests/vertrag/SCHEMA-lock-owner.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-text.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-view.vertrag.test.ts
- tests/vertrag/SCHEMA-mcp-tool.vertrag.test.ts
- tests/vertrag/SCHEMA-metric-policy.vertrag.test.ts
- tests/vertrag/SCHEMA-mitgliedsname.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-paketstand.vertrag.test.ts
- tests/vertrag/SCHEMA-policy-nachziehen-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-policy-nachziehen-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-status.vertrag.test.ts
- tests/vertrag/SCHEMA-session-registry.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-sperrbesitzer-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-sperrbesitzer.vertrag.test.ts
- tests/vertrag/SCHEMA-store-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-store-lock-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-json-comments-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-json-comments-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-trajectory.vertrag.test.ts
- tests/vertrag/SCHEMA-vermerkter-viewer.vertrag.test.ts
- tests/vertrag/SCHEMA-viewer-config-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-viewer-config-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-write-slot-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-write-slot-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-write-snapshot-stamp-anfrage.vertrag.test.ts
- tests/werkzeug-register-typ.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
