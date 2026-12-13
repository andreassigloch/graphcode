# CR-GC-1140: MOD-kernel nennt vier Tueren statt zwei

**Erstellt:** 2026-12-13
**Item:** bok/items/ITEM-2026-1953.json

---

## Befund

Die Beschreibung von `MOD-kernel` nennt zwei Türen (`apply`, `query`) und sagt: außerhalb des Moduls sieht niemand den Graphen. Modell und Code zeigen etwas anderes (Modellstand Commit `984796d3`).

- Am Rand des Kernels (mit `MOD-kernel-measure`) gehen 26 verschiedene Verträge hinaus. 15 davon gehören zu keiner der zwei Türen.
- In `src/surface`, `src/projections` und `src/loop` steht `harness.getGraph()` 35-mal.
- Die Funktionen unter `src/kernel/measure` öffnen keinen Store. Sie rechnen über einen übergebenen Graphen oder über übergebene Befunde.

## Zielbild

Die Beschreibung von `MOD-kernel` nennt vier Türen. Jeder der 26 Verträge gehört zu genau einer.

| Tür | Verträge |
|---|---|
| Änderung | mutate-command, mutate-result, branch-merge-report, zug-bericht, bericht-fehlt, steering-delta |
| Abfrage | ontology-graph, impact-slice, impacted-tests, rejected-trace, mode-machine-of |
| Messung | rule-violation, grouped-violation, readiness-report, evaluation, steering-snapshot, work-set, umfang, adapter-befund, eingangs-befund, grenz-befund, mode-machine-extraction |
| Host | lock-owner, harness-config, harness-handle, import-doc-limits |

## Umfang

Nur die Beschreibung von `MOD-kernel` im Modell. Kein Code, keine Funktion, kein Vertrag und kein Fluss ändert sich. Die Liste der Dateien und Tests unten stammt aus dem Schnitt beim Anlegen und gilt für diesen CR nicht.

## Abnahme

- `graph_get_node MOD-kernel` nennt die vier Türen und den Satz zum ganzen Graphen nicht mehr.
- `npm run verify:model` ist grün.

Messung und Liste: graphanalyze, `docs/messung/regel-optimierung-2026-12-13/`.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wie viele Türen hat der Kernel nach außen? | Vier: Änderung, Abfrage, Messung, Host. Der Harness-Griff darf den ganzen Graphen herausgeben. | Der Autor wählte am 2026-12-13 diese Variante. Die Alternativen waren ein Code-Umbau an 35 Stellen oder ein eigenes Modul für die Messung. |

## Im Bau entschieden

keine

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 1999, Tiefe 1, Wurzeln: `MOD-kernel`._

Reichweite: 27 Elemente (FUNC 27); Blackbox-Rand 80, nicht geoeffnet.

Dateien (realRef, 16):
- src/kernel/config.ts
- src/kernel/conformance.ts
- src/kernel/element-slice.ts
- src/kernel/evaluation.ts
- src/kernel/export-marker.ts
- src/kernel/format-e-commands.ts
- src/kernel/gate.ts
- src/kernel/graph-store.ts
- src/kernel/harness-import.ts
- src/kernel/harness.ts
- src/kernel/hooks.ts
- src/kernel/merge.ts
- src/kernel/mode-machines.ts
- src/kernel/own-kuzu.ts
- src/kernel/schema-guard.ts
- src/kernel/store-lock.ts

Tests (`graph_tests`, 108):
- tests/apply-commands.kinds.test.ts
- tests/boot-stempel-prozess.test.ts
- tests/call-edges.test.ts
- tests/codec.roundtrip.test.ts
- tests/codec.validation.test.ts
- tests/config.test.ts
- tests/conformance.test.ts
- tests/conformance.wrapped-symbols.test.ts
- tests/contract.live-event.test.ts
- tests/contracts.kernel.test.ts
- tests/contracts.surface.test.ts
- tests/engpass-ein-leser.test.ts
- tests/evaluation.near-duplicate.test.ts
- tests/evaluation.reconciliation.test.ts
- tests/evaluation.rule-catalog.test.ts
- tests/exit-antwort.test.ts
- tests/flow-contracts.test.ts
- tests/flow-vertraege.test.ts
- tests/gate.io02-blocks.test.ts
- tests/gate.single-door.test.ts
- tests/gate.urteilt-und-speichert.test.ts
- tests/graph-store.test.ts
- tests/graph-timetravel.test.ts
- tests/gve-autostart.test.ts
- tests/harness-handle.test.ts
- tests/harness.gate.test.ts
- tests/harness.import-invariant.test.ts
- tests/harness.import-rejected-traces.test.ts
- tests/hooks.extension-points.test.ts
- tests/hooks.inject-graph-slice.test.ts
- tests/host-shim.test.ts
- tests/host.bridge-attach.test.ts
- tests/import-code-verb.test.ts
- tests/list-elements.search.test.ts
- tests/mcp.authoring-guide.test.ts
- tests/mcp.impact.test.ts
- tests/mcp.merge.test.ts
- tests/mcp.mutate-input.test.ts
- tests/mcp.mutate-klammer-zeilenende.test.ts
- tests/mcp.mutate-violation-grouping.test.ts
- tests/mcp.mutate-violations.test.ts
- tests/mcp.occ.test.ts
- tests/mcp.read-format.test.ts
- tests/mcp.reseed.test.ts
- tests/mcp.silent-advisories.test.ts
- tests/mcp.symmetry.test.ts
- tests/mcp.tests-operational.test.ts
- tests/mcp.violation-context.test.ts
- tests/metrics.test.ts
- tests/mode-machines.test.ts
- tests/mutate.edge-only-batch.test.ts
- tests/mutate.formate-name.test.ts
- tests/mutate.schema-guard.test.ts
- tests/mvp-e2e.test.ts
- tests/nd-similarity.test.ts
- tests/no-default-policy-when-judging.test.ts
- tests/perf.batch-seed.test.ts
- tests/policy-herkunft.test.ts
- tests/readiness-conformance-skip.test.ts
- tests/readiness.ontology-sync.test.ts
- tests/readiness.steer.test.ts
- tests/retro-kpi.test.ts
- tests/retro-verlauf.test.ts
- tests/rig-measured.test.ts
- tests/rules-scope.test.ts
- tests/schema-guard.test.ts
- tests/security.path-containment.test.ts
- tests/session-lifecycle.test.ts
- tests/snapshot-drift.test.ts
- tests/status.test.ts
- tests/steering.measurement-path.test.ts
- tests/store-lock.test.ts
- tests/store-recovery.test.ts
- tests/store-zwei-schreiber.test.ts
- tests/target-profile.test.ts
- tests/test-selection.audit.test.ts
- tests/vertrag/SCHEMA-audit-record.vertrag.test.ts
- tests/vertrag/SCHEMA-branch-merge-report.vertrag.test.ts
- tests/vertrag/SCHEMA-evaluation.vertrag.test.ts
- tests/vertrag/SCHEMA-export-pending.vertrag.test.ts
- tests/vertrag/SCHEMA-format-e.vertrag.test.ts
- tests/vertrag/SCHEMA-get-node-input.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-delta.vertrag.test.ts
- tests/vertrag/SCHEMA-graphcode-config.vertrag.test.ts
- tests/vertrag/SCHEMA-grouped-violation.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-config.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-result.vertrag.test.ts
- tests/vertrag/SCHEMA-impact-slice.vertrag.test.ts
- tests/vertrag/SCHEMA-impacted-tests.vertrag.test.ts
- tests/vertrag/SCHEMA-import-access.vertrag.test.ts
- tests/vertrag/SCHEMA-import-doc-limits.vertrag.test.ts
- tests/vertrag/SCHEMA-lock-owner.vertrag.test.ts
- tests/vertrag/SCHEMA-metric-policy.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-extraction.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-of.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-command.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-result.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-own-kuzu-options.vertrag.test.ts
- tests/vertrag/SCHEMA-rejected-trace.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-violation.vertrag.test.ts
- tests/vertrag/SCHEMA-schema-fingerprint.vertrag.test.ts
- tests/vertrag/SCHEMA-store-rebuild-notice.vertrag.test.ts
- tests/vertrag/SCHEMA-test-impact-anfrage.vertrag.test.ts
- tests/views.no-fork.test.ts

TEST ohne Bindung (keine testRefs, laeuft in keiner Auswahl): TEST-code-quality, TEST-gate-survives-rule-failure

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
