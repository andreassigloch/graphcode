# CR-GC-1259: Grenzen der Boxen im Kern vollständig im Modell

**Erstellt:** 2027-01-01
CR-GC-1257 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2027-01-01, Bau vom Auftraggeber am selben Tag freigegeben. Einer von drei CR, die vor CR-GC-1257 die Grenzen der Boxen im Modell vollständig machen: Kern, dann Schleife und Projektionen, dann Oberfläche. Dieser kommt zuerst. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12.

## Befund

Gemessen am 2027-01-01 auf `d5a68a61` (grob, Rahmen je Datei, Messung in CR-GC-1257): 20 Symbole in `src/kernel` werden außerhalb ihrer Box benutzt oder liegen in einer Datei ohne zugeordneten Block, und das Modell kennt sie weder als Funktion noch als Vertrag.

| Symbol | Art | Genutzt |
|---|---|---|
| `src/kernel/build-stamp.ts#bootStartedAt` | Konstante oder Objekt | über eine Blockgrenze |
| `src/kernel/build-stamp.ts#bootStempel` | Konstante oder Objekt | über eine Modulgrenze |
| `src/kernel/config.ts#CONFIG_FILENAME` | Konstante oder Objekt | über eine Modulgrenze |
| `src/kernel/config.ts#DEFAULT_CONFIG` | Konstante oder Objekt | über eine Modulgrenze |
| `src/kernel/config.ts#GeltendeConfigSchema` | Konstante oder Objekt | über eine Modulgrenze |
| `src/kernel/config.ts#configDatei` | Konstante oder Objekt | über eine Modulgrenze |
| `src/kernel/element-node.ts#elementToNode` | Funktion | über eine Blockgrenze |
| `src/kernel/evaluation.ts#SKIPPED_RULE_PREFIX` | Konstante oder Objekt | über eine Modulgrenze |
| `src/kernel/export-marker.ts#EXPORT_PENDING_REL` | Konstante oder Objekt | über eine Modulgrenze |
| `src/kernel/measure/focus-set.ts#ABNEHMBAR` | Konstante oder Objekt | über eine Modulgrenze |
| `src/kernel/measure/focus-set.ts#ABNEHMBAR_BEGRUENDET` | Konstante oder Objekt | über eine Modulgrenze |
| `src/kernel/measure/test-selection.ts#MANUELL` | Konstante oder Objekt | über eine Modulgrenze |
| `src/kernel/modell-datei.ts#modellDatei` | Konstante oder Objekt | über eine Modulgrenze |
| `src/kernel/schema-guard.ts#readStoredFingerprint` | Funktion | über eine Blockgrenze |
| `src/kernel/schema-guard.ts#resetKuzuStore` | Funktion | über eine Blockgrenze |
| `src/kernel/schema-guard.ts#writeStoredFingerprint` | Funktion | über eine Blockgrenze |
| `src/kernel/store-lock.ts#StoreOwnershipError` | Fehlerklasse | über eine Modulgrenze |
| `src/kernel/workspace.ts#GRAPHCODE_DIR` | Konstante oder Objekt | über eine Modulgrenze |
| `src/kernel/workspace.ts#KUZU_DIR` | Konstante oder Objekt | über eine Modulgrenze |
| `src/kernel/workspace.ts#TRAJECTORY_FILE` | Konstante oder Objekt | über eine Modulgrenze |

Ohne Fluss im Modell, obwohl das Ziel dort eine Funktion ist: `snapshot-stamp.ts` nutzt `exportMarke`; `measure/fit-advisory.ts` (Datei ohne Funktion) nutzt `toOntologyGraph`.

Dazu kommen Symbole aus Sammel-Exporten, die die Messung nicht nach Art eingeordnet hat (insgesamt 22, für alle drei CR). Ob ein Symbol wirklich eine Grenze verlässt, wird je Symbol am Code geprüft, nicht aus dieser Tabelle übernommen.

## Ziel

- Was in `src/kernel` eine Box verlässt, steht mit Vertrag im Modell. Was nur ein Block nutzt, bleibt frei.
- Jede Datei mit gemeinsam genutztem Code hat eine besitzende Funktion oder gehört erkennbar zu genau einem Block.

## Umfang

Je Symbol gilt die erste Möglichkeit, die passt (Zusammenlegen vor Aufteilen):

1. Kein echter Nutzer außerhalb der Box: nichts zu tun, mit Grund in der Zählung.
2. Umzug des Codes in die Datei des Blocks, der ihn allein nutzt, oder Löschen, wenn ihn niemand nutzt und das Modell ihn nicht verlangt.
3. Eine vorhandene Funktion deckt die Leistung: Nutzer rufen diese, der zweite Weg entfällt.
4. Eigene Funktion mit Anforderung, Testfall und Vertrag für Ein- und Ausgang, samt Fluss je Nutzer. Ähnliche Funktionen mit denselben Nutzern werden eine.
5. Konstante über eine Grenze: Konfiguration mit Fluss je Leser (FAQ `konstante-einmal`). Fester Text oder Katalog: über die Funktion, die ihn liefert.
6. Fehlerklasse über eine Grenze: wie eine Funktion, keine Ausnahme (FAQ `was-ins-modell-code`).


Der alte Import entfällt im selben Zug, ohne Re-Export. Verträge und Typen sind frei. Funktionen werden nicht zwischen Funktionsblöcken umgelagert. `FUNC-goal-steerer` bleibt unverändert.

## Abnahme

- Die Zählung je Symbol steht im CR: gerichtet wie, oder mit Codebeleg keine Grenze. Zählung nach dem Bau für `src/kernel`: 0 Symbole über eine Modul- oder Blockgrenze ohne Modelleintrag, 0 gemeinsam genutzte Dateien ohne Besitzer. Keine Ausnahmeliste.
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

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

Zählung je Symbol am Code (Aufrufstellen in `src`). Die Nummer in „Weg" ist die Möglichkeit aus „Umfang". Nach dem Bau: 0 Symbole über eine Grenze ohne Modelleintrag, 0 gemeinsam genutzte Dateien ohne Besitzer, außer den beiden unten genannten Verträgen bzw. Typlisten.

| Symbol | Weg | Ergebnis, Codebeleg |
|---|---|---|
| `build-stamp.ts#bootStempel`, `bootStartedAt` | 4 | Funktion `bootStempel` (`FUNC-boot-stempel`), liest `store-lock.ts`, `surface/status.ts`. `bootStartedAt` ist lokale Konstante in `store-lock.ts`. |
| `config.ts#DEFAULT_CONFIG` | 5 | Funktion `startwerte` für Leser außerhalb (`harness`, `config-nachziehen`, `measured`, `scaffold-templates`, `scaffold-docs`). Das Barrel reicht `DEFAULT_CONFIG` weiter (öffentliche Fläche, kein Nutzer). |
| `config.ts#CONFIG_FILENAME` | 5 | Leser fragen `arbeitsbereich()`. |
| `config.ts#configDatei`, `modell-datei.ts#modellDatei` | 3 | Instanz entfällt, Nutzer bilden `new ConfigDatei()` bzw. `new ModellDatei()` und rufen die vorhandene Methode. |
| `config.ts#GeltendeConfigSchema` | 1 | Vertrag, frei. |
| `element-node.ts#elementToNode` | 1 | Einziger Nutzer `harness-import.ts`, selber Block. |
| `evaluation.ts#SKIPPED_RULE_PREFIX` | 4 | Funktion `ausgelasseneRegeln` (`projections/verlauf.ts`); die Konstante bleibt im Block. |
| `export-marker.ts#EXPORT_PENDING_REL` | 5 | Leser fragen `arbeitsbereich()`. |
| `focus-set.ts#ABNEHMBAR`, `ABNEHMBAR_BEGRUENDET` | 4 | Funktion `abnehmbareRegeln` (`loop/decisions.ts`, `generate-step-core.ts`, `authoring-example.ts`). |
| `test-selection.ts#MANUELL` | 4 | Funktion `manuellWerkzeug` (`report.ts`, `test-selection-audit.ts`). |
| `schema-guard.ts#readStoredFingerprint`, `writeStoredFingerprint`, `resetKuzuStore` | 2 | Umzug nach `graph-store.ts`, dem einzigen Nutzer. |
| `store-lock.ts#StoreOwnershipError` | 6 | `FUNC-store-ownership-error` mit Anfrage- und Antwortvertrag. |
| `workspace.ts#GRAPHCODE_DIR`, `KUZU_DIR`, `TRAJECTORY_FILE` | 5 | Funktion `arbeitsbereich` (`FUNC-arbeitsbereich`), Fluss je Leser. `KUZU_DIR` bleibt für das Barrel. Damit hat `workspace.ts` einen Besitzer. |
| `measure/readiness.ts` (8 Namen weitergereicht) | 2 | Datei gelöscht, Nutzer importieren aus `@sigloch/graphcode-client`. Das Barrel behält dieselben Namen. |
| `snapshot-stamp.ts` → `exportMarke` | 1 | Liegt im selben Block; Fluss im Modell. |
| `measure/fit-advisory.ts` → `toOntologyGraph` | 1 | Funktion ist modelliert (`FUNC-to-ontology-graph`), die Datei läuft im Block des Aufrufers. |
| `harness-handle-contract.ts#Mitglieder` | 1 | Liste der Vertragsglieder, Teil des Vertrags `HarnessHandle`. |
| `merge.ts#MergeConflictSchema` | 1 | Vertrag, frei. |

Weitere Festlegungen:

- Eine Durchreichung im Barrel `src/index.ts` ist Veröffentlichung, keine Nutzung. Sonst wäre jeder öffentliche Name eine Grenze.
- `FLOW-arbeitsbereich` und die neuen Antwortflüsse tragen `realRef`: Die Leser rufen beim Laden des Moduls, der Aufrufgraph sieht das nicht, und die Typbindung braucht die Richtung.
- `export-marker.ts` fragt den Pfad der Marke in `markerPath` selbst ab, damit der Aufruf im Code steht. `tests/engpass-ein-leser.test.ts` erkennt beide Schreibweisen.
- Neueste Änderung und installierte contracts haben je einen eigenen Antwortfluss an den Boot-Stempel (beim Start), neben dem an `host-alter`.
- Die Abweisung geht im Modell von `store-ownership-error` an `claim-store-lock`, den Erzeuger. Dass `serve-stdio` und `cli-dispatch` sie fangen, ist der Fehlerweg seiner Antwort und kein eigener Fluss.
- R-31 (kein Eingang) bleibt an `arbeitsbereich`, `startwerte`, `abnehmbareRegeln`, `manuellWerkzeug` stehen: reine Auskünfte ohne übergebene Daten, kein erfundener Fluss (FAQ `r31-warnung-bleibt`). MT-04 meldet dadurch zusätzlich als Hinweis an zwei Funktionsblöcken.
- Nicht verträglich nach außen: `StoreOwnershipError` nimmt jetzt `{ owner, lockPath }` statt zweier Argumente. Im Nachbar-Repo `graph-view-edit` nutzt ein Test `createHarness`, `exportMarkdown`, `DEFAULT_CONFIG`; diese bleiben.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2627, Tiefe 1, Wurzeln: `MOD-kernel`, `MOD-kernel-measure`._

Reichweite: 61 Elemente (FUNC 61); Blackbox-Rand 198, nicht geoeffnet.

Dateien (realRef, 28):
- src/kernel/apply-commands.ts
- src/kernel/build-stamp.ts
- src/kernel/call-edges.ts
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
- src/kernel/measure/constraints.ts
- src/kernel/measure/focus-set.ts
- src/kernel/measure/steering-snapshot.ts
- src/kernel/measure/test-selection.ts
- src/kernel/measure/work-order.ts
- src/kernel/measure/working-set.ts
- src/kernel/measure/zug-bericht.ts
- src/kernel/merge.ts
- src/kernel/mode-machines.ts
- src/kernel/modell-datei.ts
- src/kernel/package-version.ts
- src/kernel/schema-guard.ts
- src/kernel/snapshot-stamp.ts
- src/kernel/store-lock.ts

Tests (`graph_tests`, 240):
- tests/apply-commands.kinds.test.ts
- tests/auto-export.shutdown-flush.test.ts
- tests/auto-export.test.ts
- tests/befund-einordnen.test.ts
- tests/boot-stempel-prozess.test.ts
- tests/build-stamp.installierte-contracts.test.ts
- tests/build-stamp.neueste-aenderung.test.ts
- tests/call-edges.test.ts
- tests/codec.roundtrip.test.ts
- tests/codec.validation.test.ts
- tests/config.config-error.test.ts
- tests/config.strip-json-comments.test.ts
- tests/config.test.ts
- tests/conformance.live-test-cases.test.ts
- tests/conformance.test.ts
- tests/conformance.wrapped-symbols.test.ts
- tests/constraint-ein-schreibweg.test.ts
- tests/constraint-grenze-adapter.test.ts
- tests/contract.live-event.test.ts
- tests/contracts.kernel.test.ts
- tests/contracts.surface.test.ts
- tests/engpass-ein-leser.test.ts
- tests/evaluation.near-duplicate.test.ts
- tests/evaluation.reconciliation.test.ts
- tests/evaluation.rule-catalog.test.ts
- tests/evaluation.rule-catalogs-herkunft.test.ts
- tests/evaluation.strip-violation-context.test.ts
- tests/exit-antwort.test.ts
- tests/flow-contracts.test.ts
- tests/flow-vertraege.test.ts
- tests/focus-set.test.ts
- tests/gate.io02-blocks.test.ts
- tests/gate.single-door.test.ts
- tests/gate.testref-fehlende-datei.test.ts
- tests/gate.urteilt-und-speichert.test.ts
- tests/generate.statemachine.test.ts
- tests/graph-store.test.ts
- tests/graph-timetravel.test.ts
- tests/gve-autostart.test.ts
- tests/harness-handle.test.ts
- tests/harness.gate.test.ts
- tests/harness.import-invariant.test.ts
- tests/harness.import-rejected-traces.test.ts
- tests/help-content.test.ts
- tests/help.test.ts
- tests/hooks.extension-points.test.ts
- tests/hooks.inject-graph-slice.test.ts
- tests/host-shim.test.ts
- tests/host.bridge-attach.test.ts
- tests/import-code-verb.test.ts
- tests/kontextgrenze.config.test.ts
- tests/list-elements.search.test.ts
- tests/mcp.authoring-guide.test.ts
- tests/mcp.help.test.ts
- tests/mcp.impact.test.ts
- tests/mcp.merge.test.ts
- tests/mcp.mutate-input.test.ts
- tests/mcp.mutate-klammer-zeilenende.test.ts
- tests/mcp.mutate-violation-grouping.test.ts
- tests/mcp.mutate-violations.test.ts
- tests/mcp.occ.test.ts
- tests/mcp.read-format.test.ts
- tests/mcp.readiness.test.ts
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
- tests/paket-und-plattenstand.test.ts
- tests/panels.test.ts
- tests/perf.batch-seed.test.ts
- tests/policy-herkunft.test.ts
- tests/rc04.erzeuger-parst-loop-projections.test.ts
- tests/rc04.kern-erzeuger-parst.test.ts
- tests/rc04.surface-erzeuger-parst.test.ts
- tests/read-tools.scope.test.ts
- tests/readiness-conformance-skip.test.ts
- tests/readiness.altbestand.test.ts
- tests/readiness.erzeuger-parst.test.ts
- tests/readiness.model.test.ts
- tests/readiness.ontology-sync.test.ts
- tests/readiness.steer.test.ts
- tests/retro-kpi.test.ts
- tests/retro-verlauf.test.ts
- tests/rig-measured.test.ts
- tests/rules-scope.test.ts
- tests/schema-guard.test.ts
- tests/schema-parse-at-interface.test.ts
- tests/security.path-containment.test.ts
- tests/session-lifecycle.test.ts
- tests/snapshot-drift.test.ts
- tests/snapshot-lesen.test.ts
- tests/status.test.ts
- tests/steering-snapshot.test.ts
- tests/steering.measurement-path.test.ts
- tests/store-lock.test.ts
- tests/store-recovery.test.ts
- tests/store-zwei-schreiber.test.ts
- tests/target-profile.test.ts
- tests/test-selection.audit.test.ts
- tests/to-ontology-graph.test.ts
- tests/vertrag/SCHEMA-adapter-befund.vertrag.test.ts
- tests/vertrag/SCHEMA-apply-reseed-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-arbeitsmenge-aus-audit-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-audit-record.vertrag.test.ts
- tests/vertrag/SCHEMA-aufruf-ohne-daten.vertrag.test.ts
- tests/vertrag/SCHEMA-aufrufbereich.vertrag.test.ts
- tests/vertrag/SCHEMA-befund-einordnen-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-befund-einordnung.vertrag.test.ts
- tests/vertrag/SCHEMA-bericht-fehlt.vertrag.test.ts
- tests/vertrag/SCHEMA-branch-merge-report.vertrag.test.ts
- tests/vertrag/SCHEMA-changeset-tests-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-code-facts.vertrag.test.ts
- tests/vertrag/SCHEMA-commit-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-completeness.vertrag.test.ts
- tests/vertrag/SCHEMA-compute-steering-delta-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-config-error-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-config-error.vertrag.test.ts
- tests/vertrag/SCHEMA-datei-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-datei-text.vertrag.test.ts
- tests/vertrag/SCHEMA-decode-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-decode-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-ein-adapter-je-akteur-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-eingaenge-nur-aus-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-eingangs-befund.vertrag.test.ts
- tests/vertrag/SCHEMA-evaluate-all-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-evaluation.vertrag.test.ts
- tests/vertrag/SCHEMA-export-marke-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-marke.vertrag.test.ts
- tests/vertrag/SCHEMA-export-pending.vertrag.test.ts
- tests/vertrag/SCHEMA-extract-code-facts-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-extract-mode-machines-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-focus-violations-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-focus-violations-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-gate-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-gate-outcome.vertrag.test.ts
- tests/vertrag/SCHEMA-geladene-config.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-store-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-graphcode-config.vertrag.test.ts
- tests/vertrag/SCHEMA-grenz-befund.vertrag.test.ts
- tests/vertrag/SCHEMA-grenze-nur-mit-schema-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-group-violations-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-held-back-traces-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-data.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-result.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-system-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-system.vertrag.test.ts
- tests/vertrag/SCHEMA-impact-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-impact-slice.vertrag.test.ts
- tests/vertrag/SCHEMA-impacted-tests.vertrag.test.ts
- tests/vertrag/SCHEMA-import-access.vertrag.test.ts
- tests/vertrag/SCHEMA-import-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-import-doc-limits.vertrag.test.ts
- tests/vertrag/SCHEMA-import-result.vertrag.test.ts
- tests/vertrag/SCHEMA-installierte-contracts-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-installierte-contracts-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-kanten-ohne-muster-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-kanten-ohne-muster.vertrag.test.ts
- tests/vertrag/SCHEMA-konformanz-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-konformanz-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-list-elements-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-list-elements-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-live-test-cases-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-live-test-cases.vertrag.test.ts
- tests/vertrag/SCHEMA-lock-owner.vertrag.test.ts
- tests/vertrag/SCHEMA-lock-vorhanden.vertrag.test.ts
- tests/vertrag/SCHEMA-metric-policy.vertrag.test.ts
- tests/vertrag/SCHEMA-mit-getragenen-req-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-extraction.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-of-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-of-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-result.vertrag.test.ts
- tests/vertrag/SCHEMA-neueste-aenderung-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-neueste-aenderung-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-ontologie-beschreibung.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-paketstand-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-paketstand.vertrag.test.ts
- tests/vertrag/SCHEMA-precommit-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-probe-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-probe-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-readiness-report.vertrag.test.ts
- tests/vertrag/SCHEMA-regelbefunde.vertrag.test.ts
- tests/vertrag/SCHEMA-regellauf-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-regellauf-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-replay-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-reseed-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-catalogs-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-catalogs.vertrag.test.ts
- tests/vertrag/SCHEMA-schema-fingerprint.vertrag.test.ts
- tests/vertrag/SCHEMA-schnitt-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-schnitt-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-schreibe-config-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-schreibe-datei-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-seed-from-json-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-stamp.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-stand.vertrag.test.ts
- tests/vertrag/SCHEMA-sperrbesitzer-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-sperrbesitzer.vertrag.test.ts
- tests/vertrag/SCHEMA-steering-delta.vertrag.test.ts
- tests/vertrag/SCHEMA-steering-snapshot.vertrag.test.ts
- tests/vertrag/SCHEMA-store-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-store-lock-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-store-rebuild-notice.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-json-comments-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-json-comments-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-violation-context-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-subgraph-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-take-steering-snapshot-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-test-impact-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-work-order-silent.vertrag.test.ts
- tests/vertrag/SCHEMA-work-order.vertrag.test.ts
- tests/vertrag/SCHEMA-work-set.vertrag.test.ts
- tests/vertrag/SCHEMA-write-snapshot-stamp-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-bericht.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-entwurf-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-entwurf.vertrag.test.ts
- tests/views.auditor.test.ts
- tests/views.no-fork.test.ts
- tests/work-order.test.ts
- tests/working-set.spezlauf.test.ts
- tests/working-set.test.ts
- tests/zug-entwurf.test.ts
- tests/zug-kennzahlen-danach.test.ts

TEST ohne Bindung (keine testRefs, laeuft in keiner Auswahl): TEST-code-quality, TEST-gate-survives-rule-failure, TEST-steering-delta-in-answer, TEST-measurement-vector-contract, TEST-stage-names-enumerated

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
