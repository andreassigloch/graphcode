# CR-GC-1260: Grenzen der Boxen in Schleife und Projektionen vollständig im Modell

**Erstellt:** 2027-01-01
CR-GC-1257 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2027-01-01, Bau vom Auftraggeber am selben Tag freigegeben. Einer von drei CR, die vor CR-GC-1257 die Grenzen der Boxen im Modell vollständig machen: Kern, dann Schleife und Projektionen, dann Oberfläche. Dieser setzt den CR für den Kern voraus. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12.

## Befund

Gemessen am 2027-01-01 auf `d5a68a61` (grob, Rahmen je Datei, Messung in CR-GC-1257): 58 Symbole in `src/loop` und `src/projections` werden außerhalb ihrer Box benutzt oder liegen in einer Datei ohne zugeordneten Block, und das Modell kennt sie weder als Funktion noch als Vertrag.

| Symbol | Art | Genutzt |
|---|---|---|
| `src/loop/channel-rank.ts#winner` | Funktion | ohne Block |
| `src/loop/decisions.ts#decision` | Funktion | ohne Block |
| `src/loop/generate-klauseln.ts#GATE_PROTOCOL` | Konstante oder Objekt | ohne Block |
| `src/loop/generate-klauseln.ts#GENERATION_TEMPLATE` | Konstante oder Objekt | ohne Block |
| `src/loop/generate-klauseln.ts#RULE_CLAUSE` | Konstante oder Objekt | Nutzer teils ohne Block |
| `src/loop/generate-klauseln.ts#SKILL_FOR_STAGE` | Konstante oder Objekt | Nutzer teils ohne Block |
| `src/loop/generate-klauseln.ts#STAGE_FOCUS_TYPES` | Konstante oder Objekt | ohne Block |
| `src/loop/generate-klauseln.ts#TASK_OF_ENTRY` | Konstante oder Objekt | Nutzer teils ohne Block |
| `src/loop/generate-klauseln.ts#TASK_SKILL` | Konstante oder Objekt | Nutzer teils ohne Block |
| `src/loop/generate-klauseln.ts#analyseSkill` | Funktion | Nutzer teils ohne Block |
| `src/loop/generate-klauseln.ts#handoffPrompt` | Funktion | ohne Block |
| `src/loop/stagnation.ts#STEUER_FENSTER` | Konstante oder Objekt | ohne Block |
| `src/loop/stagnation.ts#stepWithMemory` | Funktion | über eine Blockgrenze |
| `src/loop/target-profile.ts#extractIntentAnchors` | Funktion | über eine Blockgrenze |
| `src/loop/target-profile.ts#isIntentTooThin` | Funktion | über eine Blockgrenze |
| `src/loop/target-profile.ts#persistIntentAnchors` | Funktion | über eine Blockgrenze |
| `src/loop/task-artifact.ts#ANALYSE_TASKS` | Konstante oder Objekt | ohne Block |
| `src/loop/umbau-ausloeser.ts#alsBefund` | Funktion | über eine Blockgrenze |
| `src/loop/umbau-ausloeser.ts#offeneAusloeser` | Funktion | über eine Blockgrenze |
| `src/projections/aspice.ts#REQ_EBENEN` | Konstante oder Objekt | ohne Block |
| `src/projections/aspice.ts#ebeneLabel` | Funktion | ohne Block |
| `src/projections/aspice.ts#stufeLabel` | Funktion | ohne Block |
| `src/projections/exporter.ts#byUid` | Funktion | über eine Blockgrenze |
| `src/projections/exporter.ts#cell` | Funktion | über eine Blockgrenze |
| `src/projections/exporter.ts#generatedHeader` | Funktion | über eine Blockgrenze |
| `src/projections/frame-texts.ts#frameTexts` | Funktion | über eine Blockgrenze |
| `src/projections/graphcode.ts#renderChangelog` | Funktion | über eine Blockgrenze |
| `src/projections/graphcode.ts#renderConOps` | Funktion | über eine Blockgrenze |
| `src/projections/graphcode.ts#renderFmea` | Funktion | über eine Blockgrenze |
| `src/projections/graphcode.ts#renderImplPlan` | Funktion | über eine Blockgrenze |
| `src/projections/help-content.ts#HELP_CONTENT` | Konstante oder Objekt | ohne Block |
| `src/projections/help-content.ts#HELP_PANEL_IDS` | Konstante oder Objekt | ohne Block |
| `src/projections/help-content.ts#HELP_VOCAB` | Konstante oder Objekt | ohne Block |
| `src/projections/help-content.ts#METRIC_HELP` | Konstante oder Objekt | ohne Block |
| `src/projections/helpers.ts#adjacency` | Funktion | ohne Block |
| `src/projections/helpers.ts#levelsOfTest` | Funktion | ohne Block |
| `src/projections/helpers.ts#nodeIndex` | Funktion | ohne Block |
| `src/projections/helpers.ts#nodesOfType` | Funktion | ohne Block |
| `src/projections/helpers.ts#ref` | Funktion | ohne Block |
| `src/projections/helpers.ts#refList` | Funktion | ohne Block |
| `src/projections/helpers.ts#reqEbene` | Funktion | ohne Block |
| `src/projections/helpers.ts#reqKinds` | Funktion | ohne Block |
| `src/projections/helpers.ts#reqRole` | Funktion | ohne Block |
| `src/projections/helpers.ts#rolledUpCoverage` | Funktion | ohne Block |
| `src/projections/helpers.ts#status` | Funktion | ohne Block |
| `src/projections/helpers.ts#testLevel` | Funktion | ohne Block |
| `src/projections/helpers.ts#testResult` | Funktion | ohne Block |
| `src/projections/helpers.ts#topoOrderMilestones` | Funktion | ohne Block |
| `src/projections/incose.ts#renderIcd` | Funktion | über eine Blockgrenze |
| `src/projections/incose.ts#renderIntPlan` | Funktion | über eine Blockgrenze |
| `src/projections/incose.ts#renderNfr` | Funktion | über eine Blockgrenze |
| `src/projections/incose.ts#renderTestConcept` | Funktion | über eine Blockgrenze |
| `src/projections/rtm.ts#renderRtm` | Funktion | über eine Blockgrenze |
| `src/projections/srs.ts#renderSrs` | Funktion | über eine Blockgrenze |
| `src/projections/tool-help.ts#TOOL_HELP` | Konstante oder Objekt | ohne Block |
| `src/projections/typbindung.ts#TypbindungNichtPruefbar` | Fehlerklasse | über eine Modulgrenze |
| `src/projections/verification-report.ts#verificationReport` | Funktion | Nutzer teils ohne Block |
| `src/projections/verlauf.ts#VERLAUF_SCHEMA` | Konstante oder Objekt | ohne Block |

Ohne Fluss im Modell, obwohl das Ziel dort eine Funktion ist: `sicht-ablage.ts` nutzt `formatEToCommands`, `trajectory.ts` nutzt `exportMarke`. Dateien ohne Funktion, die modellierte Funktionen rufen: `generate-step-core.ts`, `graphcode.ts`, `incose.ts`, `verlauf.ts`. `verlaufFuerRepo` nimmt zwei Parameter, ihr Vertrag nennt einen.

Dazu kommen Symbole aus Sammel-Exporten, die die Messung nicht nach Art eingeordnet hat (insgesamt 22, für alle drei CR). Ob ein Symbol wirklich eine Grenze verlässt, wird je Symbol am Code geprüft, nicht aus dieser Tabelle übernommen.

## Ziel

- Was in `src/loop` und `src/projections` eine Box verlässt, steht mit Vertrag im Modell. Was nur ein Block nutzt, bleibt frei.
- Jede Datei mit gemeinsam genutztem Code hat eine besitzende Funktion oder gehört erkennbar zu genau einem Block.

## Umfang

Je Symbol gilt die erste Möglichkeit, die passt (Zusammenlegen vor Aufteilen):

1. Kein echter Nutzer außerhalb der Box: nichts zu tun, mit Grund in der Zählung.
2. Umzug des Codes in die Datei des Blocks, der ihn allein nutzt, oder Löschen, wenn ihn niemand nutzt und das Modell ihn nicht verlangt.
3. Eine vorhandene Funktion deckt die Leistung: Nutzer rufen diese, der zweite Weg entfällt.
4. Eigene Funktion mit Anforderung, Testfall und Vertrag für Ein- und Ausgang, samt Fluss je Nutzer. Ähnliche Funktionen mit denselben Nutzern werden eine.
5. Konstante über eine Grenze: Konfiguration mit Fluss je Leser (FAQ `konstante-einmal`). Fester Text oder Katalog: über die Funktion, die ihn liefert.
6. Fehlerklasse über eine Grenze: wie eine Funktion, keine Ausnahme (FAQ `was-ins-modell-code`).

Die Funktionen mit mehr als einem Parameter nehmen danach genau ihre Anfrage aus dem Vertrag.

Der alte Import entfällt im selben Zug, ohne Re-Export. Verträge und Typen sind frei. Funktionen werden nicht zwischen Funktionsblöcken umgelagert. `FUNC-goal-steerer` bleibt unverändert.

## Abnahme

- Die Zählung je Symbol steht im CR: gerichtet wie, oder mit Codebeleg keine Grenze. Zählung nach dem Bau für `src/loop` und `src/projections`: 0 Symbole über eine Modul- oder Blockgrenze ohne Modelleintrag, 0 gemeinsam genutzte Dateien ohne Besitzer. Keine Ausnahmeliste.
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

**Zählung.** Je Symbol am Code gemessen (Nutzer in `src`, ohne Sammel-Exporte und Typen; Rahmen ist die Funktion mit ihrem Funktionsblock und Modul). Vorher 43 Symbole an einer Grenze, davon 14 ohne Modelleintrag; nachher 42, davon 12 vom Messer gemeldet, alle in der Hilfe-Gruppe (unten) und keine echte Grenze. Echte Fälle vorher 2, nachher 0.

| Symbole | Weg | Codebeleg |
|---|---|---|
| `alsBefund` | 2 (gelöscht) | einziger Nutzer `generate.ts`, nicht im Sammel-Export; die Umformung steht jetzt dort |
| `TypbindungNichtPruefbar` | 6 (eigene Funktion `FUNC-typbindung-nicht-pruefbar`) | geworfen in `typbindung.ts` (Grounding), gefangen in `cli-dispatch.ts` (Bedienung); der Fänger ist der Fehlerweg, kein eigener Fluss |
| `verlaufFuerRepo` | 4 (Signatur = Anfrage des Vertrags) | zwei Parameter, der Vertrag nannte nur den Pfad; eigener Vertrag `SCHEMA-verlauf-ohne-host-anfrage` |
| `winner`, `decision`, alle Konstanten und Funktionen aus `generate-klauseln.ts`, `STEUER_FENSTER`, `stepWithMemory`, `extractIntentAnchors`, `isIntentTooThin`, `persistIntentAnchors`, `ANALYSE_TASKS` | 1 | Nutzer nur in `generate-step-core.ts`, `generate.ts`, `generate-klauseln.ts`, `next-step.ts`, `stagnation.ts`, `suggest.ts`, `target-profile.ts`: alle Block Optimierungsgüte |
| `offeneAusloeser` | 1 | Nutzer `suggest.ts`, `umbau-ausloeser.ts`: beide Block Optimierung |
| `REQ_EBENEN`, `ebeneLabel`, `stufeLabel`, `byUid`, `cell`, `generatedHeader`, `frameTexts`, alle `render*` aus `graphcode.ts`, `incose.ts`, `rtm.ts`, `srs.ts`, alle Symbole aus `helpers.ts` | 1 | Nutzer nur in `exporter.ts`, `graphcode.ts`, `incose.ts`, `rtm.ts`, `srs.ts`, `helpers.ts`, `aspice.ts`: alle Block Grounding |
| `verificationReport`, `VERLAUF_SCHEMA` | 1 | Nutzer `testreport.ts`, `verlauf.ts` bzw. `verlauf-cache.ts`, `verlauf.ts`: Block Abfrage |
| `HELP_CONTENT`, `HELP_VOCAB`, `HELP_PANEL_IDS`, `METRIC_HELP`, `TOOL_HELP` (dazu `helpEntry` und Lokale in `help.ts`) | 1 | Nutzer nur `help.ts`, von dort nur `report-help.ts` (`bindGraphHelp`, Block Abfrage). Der zweite Nutzer `helpForRules` hat in `src` keinen Aufrufer (nur Sammel-Export und `tests/help.test.ts`) |

- **Aufrufe ohne Fluss.** Die im Befund genannten Fälle (`formatEToCommands`, `exportMarke`, Dateien ohne Funktion) sind seit CR-GC-1259 geschlossen bzw. liegen innerhalb eines Blocks; nachgemessen 0 ohne Fluss außer dem Fehlerfänger oben.
- **`VIEW_FILENAMES`.** Die Konstante gehört `@sigloch/graphcode-client`; `render-verb.ts` holte sie über `exporter.ts` aus einem fremden Modul. Es importiert sie jetzt direkt vom Paket, wie `scaffold-docs.ts`.
- **`helpForRules` bleibt.** Ungenutzte Exporte entfernt CR-GC-1222. Zählt CR-GC-1257 einen unbenutzten Export als Nutzer, stehen `help-content.ts` und `tool-help.ts` dort als Befund.
- **Parse in `verlaufFuerRepo`.** Die Anfrage wird an der Grenze geprüft (FAQ `rc04-parse-an-der-grenze`). Neu abgewiesen werden ein leerer Pfad, `window` unter 1 und unbekannte Felder.
- **Nicht verträglich nach außen.** `verlaufFuerRepo({ repoRoot, window? })` statt `(repoRoot, window)` (Sammel-Export; Nutzer `scripts/messung.mjs`, `scripts/retro-kpi.mjs` angepasst, Nachbar-Repos ohne Fund). `new TypbindungNichtPruefbar({ faelle })` statt `(faelle)` (nicht im Sammel-Export).
- **Verhalten.** Befunde, Readiness, generate, Metriken, Kontext, Testauswahl und suggest alt gegen neu auf demselben Modellstand gleich bis auf `computedAt`; der Export ließ `docs/views` unverändert; `verlaufFuerRepo` alt gegen neu über 24 Stände gleich.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2628, Tiefe 1, Wurzeln: `MOD-loop`, `MOD-projections`._

Reichweite: 48 Elemente (FUNC 48); Blackbox-Rand 149, nicht geoeffnet.

Dateien (realRef, 32):
- packages/contracts/src/se/chain-metrics.ts
- packages/contracts/src/se/function-criticality.ts
- packages/contracts/src/se/metric-rules.ts
- packages/graph-api-core/src/sicht-ausschnitt.ts
- packages/graph-api-core/src/sicht-unterschied.ts
- packages/graphcode-client/src/readiness.ts
- src/loop/generate.ts
- src/loop/next-step.ts
- src/loop/se-plan.ts
- src/loop/sitzungsgedaechtnis.ts
- src/loop/suggest.ts
- src/loop/target-profile.ts
- src/loop/umbau-ausloeser.ts
- src/projections/auto-export.ts
- src/projections/export.ts
- src/projections/exporter.ts
- src/projections/git.ts
- src/projections/kongruenz.ts
- src/projections/metrics.ts
- src/projections/report-help.ts
- src/projections/report.ts
- src/projections/sicht-ablage.ts
- src/projections/sicht-werkzeug.ts
- src/projections/sicht-zeichnen.ts
- src/projections/test-schlupf.ts
- src/projections/test-selection-audit.ts
- src/projections/testreport.ts
- src/projections/trajectory.ts
- src/projections/typbindung.ts
- src/projections/verification-report.ts
- src/projections/verlauf-repo.ts
- src/projections/vertragstest.ts

Tests (`graph_tests`, 282):
- tests/aenderungsmeldung.test.ts
- tests/answer-contracts-help-get-node.test.ts
- tests/aspice-zuordnung.test.ts
- tests/audit.code-state.test.ts
- tests/auto-export.shutdown-flush.test.ts
- tests/auto-export.test.ts
- tests/channel-model.test.ts
- tests/channel-rank.test.ts
- tests/codec.roundtrip.test.ts
- tests/codec.validation.test.ts
- tests/commit-ruecknahme.test.ts
- tests/contracts.kernel.test.ts
- tests/contracts.surface.test.ts
- tests/evaluation.rule-catalog.test.ts
- tests/export-graph-guard.test.ts
- tests/export.realref-materialize.test.ts
- tests/export.testref-materialize.test.ts
- tests/exporter.test.ts
- tests/flow-vertraege.test.ts
- tests/focus-set.test.ts
- tests/gate.urteilt-und-speichert.test.ts
- tests/generate.statemachine.test.ts
- tests/generate.stufen.test.ts
- tests/generate.task.test.ts
- tests/generate.test.ts
- tests/git-aufruf.test.ts
- tests/graph-integrity.test.ts
- tests/graph-version.start-from-snapshot.test.ts
- tests/harness-handle.test.ts
- tests/harness.import-rejected-traces.test.ts
- tests/harness.import-sys-anchor.test.ts
- tests/hooks.learning-emit.test.ts
- tests/kongruenz.test.ts
- tests/mcp.authoring-guide.test.ts
- tests/mcp.export-guard.test.ts
- tests/mcp.export.test.ts
- tests/mcp.help.test.ts
- tests/mcp.member-name.test.ts
- tests/mcp.mutate-input.test.ts
- tests/mcp.mutate-klammer-zeilenende.test.ts
- tests/mcp.mutate-next-step.test.ts
- tests/mcp.read-format.test.ts
- tests/mcp.suggest.test.ts
- tests/mcp.tests-deduction.test.ts
- tests/metrics.test.ts
- tests/mutate.formate-binding.test.ts
- tests/mutate.formate-ops.test.ts
- tests/mutate.merge-dedupe.test.ts
- tests/mutate.schema-guard.test.ts
- tests/mvp-e2e.test.ts
- tests/panels.test.ts
- tests/rc04.erzeuger-parst-loop-projections.test.ts
- tests/rc04.kern-erzeuger-parst.test.ts
- tests/rc04.surface-erzeuger-parst.test.ts
- tests/readiness-conformance-skip.test.ts
- tests/readiness.completeness.test.ts
- tests/readiness.erzeuger-parst.test.ts
- tests/rtm-ebene.test.ts
- tests/rules-abgenommen-getrennt.test.ts
- tests/rules-scope.test.ts
- tests/schema-parse-at-interface.test.ts
- tests/se-plan.groups.test.ts
- tests/sicht-ablage-fehler.test.ts
- tests/sicht-ablage-fluesse.test.ts
- tests/sicht-ablage-name.test.ts
- tests/sicht-ablage-staende.test.ts
- tests/sicht-aufloesung-staende.test.ts
- tests/sicht-ausschnitt-aus-definition.test.ts
- tests/sicht-ausschnitt-eingabe.test.ts
- tests/sicht-ausschnitt-elemente.test.ts
- tests/sicht-ausschnitt-fluesse.test.ts
- tests/sicht-ausschnitt-fluss.test.ts
- tests/sicht-ausschnitt-gleich-gliederung.test.ts
- tests/sicht-ausschnitt-nennt-fehlendes.test.ts
- tests/sicht-ausschnitt-pruefwert.test.ts
- tests/sicht-ausschnitt-umgebung.test.ts
- tests/sicht-bild-eingabe.test.ts
- tests/sicht-bild-fehlend.test.ts
- tests/sicht-bild-form.test.ts
- tests/sicht-bild-handylesbar.test.ts
- tests/sicht-bild-kantenzeile.test.ts
- tests/sicht-bild-kennung.test.ts
- tests/sicht-bild-marken.test.ts
- tests/sicht-bild-nennt-stand.test.ts
- tests/sicht-bild-nur-ausschnitt.test.ts
- tests/sicht-bild-vorschlag-getrennt.test.ts
- tests/sicht-unterschied-darunter.test.ts
- tests/sicht-unterschied-ein-stand.test.ts
- tests/sicht-unterschied-eingabe.test.ts
- tests/sicht-unterschied-fehlend.test.ts
- tests/sicht-unterschied-fluesse.test.ts
- tests/sicht-unterschied-zwei-staende.test.ts
- tests/sicht-vorschlag-als-stand.test.ts
- tests/sicht-vorschlag-uebernommen.test.ts
- tests/sicht-werkzeug-schritte.test.ts
- tests/sicht-zeichnen-anfrage.test.ts
- tests/sicht-zeichnen-bild.test.ts
- tests/sichten-nicht-in-git.test.ts
- tests/sitzungsgedaechtnis.test.ts
- tests/smoke.create-harness.test.ts
- tests/stagnation.test.ts
- tests/steer-optimum.test.ts
- tests/steering.steer-causality.test.ts
- tests/steuerwert.gleich-nach-r6-entfernung.test.ts
- tests/suggest.add-node.test.ts
- tests/suggest.gleiche-vorschlaege.test.ts
- tests/suggest.merge.test.ts
- tests/suggest.ranks-the-delivered-edit.test.ts
- tests/suggest.rehang.test.ts
- tests/target-profile.test.ts
- tests/task-analysen.test.ts
- tests/test-auswahl.graph-tests-fehlende-datei.test.ts
- tests/test-auswahl.verify-code-fehlende-datei.test.ts
- tests/test-ergebnis.test.ts
- tests/test-schlupf.test.ts
- tests/test-selection.audit.test.ts
- tests/test-selection.geladen.test.ts
- tests/test-von-hand.test.ts
- tests/testreport.ingest-datei-und-faelle.test.ts
- tests/testreport.kopf-bindung.test.ts
- tests/testreport.ruecknahme.test.ts
- tests/testreport.test.ts
- tests/testreport.touched-uids.test.ts
- tests/testreport.ungueltige-testrefs.test.ts
- tests/testuebersicht-folgt-rtm.test.ts
- tests/tool-context.test.ts
- tests/tool-contract.test.ts
- tests/trajectory-stamps.test.ts
- tests/trajectory.feed-anchor.test.ts
- tests/typbindung.test.ts
- tests/umbau-ausloeser.test.ts
- tests/verlauf.test.ts
- tests/vertrag-ausdruck.test.ts
- tests/vertrag/SCHEMA-aufruf-ohne-daten.vertrag.test.ts
- tests/vertrag/SCHEMA-aufrufbereich.vertrag.test.ts
- tests/vertrag/SCHEMA-authoring-guide-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-authoring-guide-input.vertrag.test.ts
- tests/vertrag/SCHEMA-auto-export-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-auto-export-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-batch-for-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-batch-for-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-befund-einordnen-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-befund-einordnung.vertrag.test.ts
- tests/vertrag/SCHEMA-bericht-fehlt.vertrag.test.ts
- tests/vertrag/SCHEMA-chain-metrics.vertrag.test.ts
- tests/vertrag/SCHEMA-changeset-tests-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-code-lane-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-code-lane-plan.vertrag.test.ts
- tests/vertrag/SCHEMA-code-urteil-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-code-urteil.vertrag.test.ts
- tests/vertrag/SCHEMA-codestand.vertrag.test.ts
- tests/vertrag/SCHEMA-completeness.vertrag.test.ts
- tests/vertrag/SCHEMA-cr-groups-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-cr-groups.vertrag.test.ts
- tests/vertrag/SCHEMA-datei-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-datei-text.vertrag.test.ts
- tests/vertrag/SCHEMA-dauer-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-dauer.vertrag.test.ts
- tests/vertrag/SCHEMA-emit-trajectory-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-evaluate-all-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-evaluation.vertrag.test.ts
- tests/vertrag/SCHEMA-export-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-export-graph-json-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-graph-json-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-export-input.vertrag.test.ts
- tests/vertrag/SCHEMA-export-markdown-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-marke.vertrag.test.ts
- tests/vertrag/SCHEMA-focus-violations-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-focus-violations-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-function-criticality.vertrag.test.ts
- tests/vertrag/SCHEMA-gate-outcome.vertrag.test.ts
- tests/vertrag/SCHEMA-geladene-config.vertrag.test.ts
- tests/vertrag/SCHEMA-geladenes-zielprofil.vertrag.test.ts
- tests/vertrag/SCHEMA-generate-input.vertrag.test.ts
- tests/vertrag/SCHEMA-generation-request.vertrag.test.ts
- tests/vertrag/SCHEMA-generation-step.vertrag.test.ts
- tests/vertrag/SCHEMA-git-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-git-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-readiness-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-graph-sicht-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-held-back-traces-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-help-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-help-input.vertrag.test.ts
- tests/vertrag/SCHEMA-hinweis-aus-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-hinweis-aus-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-system.vertrag.test.ts
- tests/vertrag/SCHEMA-impacted-tests.vertrag.test.ts
- tests/vertrag/SCHEMA-intent-coverage-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-intent-coverage-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-kanten-ohne-muster.vertrag.test.ts
- tests/vertrag/SCHEMA-lauf-urteil.vertrag.test.ts
- tests/vertrag/SCHEMA-live-test-cases-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-live-test-cases.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-text.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-view.vertrag.test.ts
- tests/vertrag/SCHEMA-mcp-tool.vertrag.test.ts
- tests/vertrag/SCHEMA-metrics-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-metrics-input.vertrag.test.ts
- tests/vertrag/SCHEMA-mit-getragenen-req-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-module-metrics.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-result.vertrag.test.ts
- tests/vertrag/SCHEMA-offene-punkte-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-offene-punkte.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-probe-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-probe-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-readiness-input.vertrag.test.ts
- tests/vertrag/SCHEMA-readiness-report.vertrag.test.ts
- tests/vertrag/SCHEMA-record-audit-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-regelbefunde.vertrag.test.ts
- tests/vertrag/SCHEMA-regellauf-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-regellauf-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-catalogs-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-catalogs.vertrag.test.ts
- tests/vertrag/SCHEMA-rules-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-rules-get-violations-input.vertrag.test.ts
- tests/vertrag/SCHEMA-schlupf-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-schlupf-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-schnitt-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-schnitt-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-schreibe-datei-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-ablage-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-aufgeloest.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-ausschnitt.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-befund.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-bild.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-rueckmeldung.vertrag.test.ts
- tests/vertrag/SCHEMA-sitzungsgedaechtnis.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-kanonisch-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-kanonisch.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-stand.vertrag.test.ts
- tests/vertrag/SCHEMA-steering-snapshot.vertrag.test.ts
- tests/vertrag/SCHEMA-store-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-violation-context-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-suggest-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-suggest-input.vertrag.test.ts
- tests/vertrag/SCHEMA-take-steering-snapshot-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-target-profile.vertrag.test.ts
- tests/vertrag/SCHEMA-test-impact-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-test-ingest-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-test-ingest-input.vertrag.test.ts
- tests/vertrag/SCHEMA-test-report-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-test-report-input.vertrag.test.ts
- tests/vertrag/SCHEMA-test-selection.vertrag.test.ts
- tests/vertrag/SCHEMA-testauswahl-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-testauswahl-bericht.vertrag.test.ts
- tests/vertrag/SCHEMA-testergebnis-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-testergebnis.vertrag.test.ts
- tests/vertrag/SCHEMA-tests-input.vertrag.test.ts
- tests/vertrag/SCHEMA-tool-context.vertrag.test.ts
- tests/vertrag/SCHEMA-trajectory.vertrag.test.ts
- tests/vertrag/SCHEMA-typbindung-eingabe.vertrag.test.ts
- tests/vertrag/SCHEMA-typbindung-ergebnis.vertrag.test.ts
- tests/vertrag/SCHEMA-unfed-mutations.vertrag.test.ts
- tests/vertrag/SCHEMA-verlauf-request.vertrag.test.ts
- tests/vertrag/SCHEMA-verlauf.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-bericht.vertrag.test.ts
- tests/vertrag/SCHEMA-vitest-bericht-text.vertrag.test.ts
- tests/vertrag/SCHEMA-vitest-dateien.vertrag.test.ts
- tests/vertrag/SCHEMA-vitest-lauf.vertrag.test.ts
- tests/vertrag/SCHEMA-work-set.vertrag.test.ts
- tests/vertrag/SCHEMA-write-slot-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-write-slot-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-write-snapshot-stamp-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-bericht.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-entwurf-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-entwurf.vertrag.test.ts
- tests/vertragstest-paket-export.test.ts
- tests/vertragstest.test.ts
- tests/view-fmea.test.ts
- tests/views.auditor.test.ts
- tests/views.conformance.test.ts
- tests/vitest-bericht-leser.test.ts
- tests/werkzeug-register-typ.test.ts

TEST ohne Bindung (keine testRefs, laeuft in keiner Auswahl): TEST-docs-taxonomy, TEST-loop-round-log, TEST-steering-promise-one-owner

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
