# CR-GC-1173: Engstellen-Ratsche ausbauen — parallele Pfade beim Entstehen verhindern (ITEM-2026-525 aus dem ruhenden Optimizer herauslösen)

**Erstellt:** 2026-12-23
**Item:** bok/items/ITEM-2026-2075.json

---

Konzept: `bok/docs/konzept/engstellen-statt-aehnlichkeit.md`

## Befund
`tests/engpass-ein-leser.test.ts` führt 2 Engstellen. CR-GC-637 nennt 96 Kandidaten (Werte mit mindestens zwei Importeuren).

## Zielbild
Ein zweiter Weg zu einer Engstelle macht den Test in dem CR rot, der ihn anlegt.

## Umfang
1. Kandidatenliste am heutigen Stand neu erzeugen und sichten. Aufgenommen wird nur, wo ein zweiter Aufrufer eine zweite
   Auslegung derselben Sprache, desselben Vertrags oder desselben Speichers wäre. Bloße Wiederverwendung ist keine Engstelle.
2. Die echten Engstellen in die vorhandene Liste `ENGPAESSE` eintragen, je mit `warum`.
3. Kein neues Werkzeug, keine neue Regel, keine Ähnlichkeitssuche.
4. Findet die Sichtung einen bestehenden zweiten Weg: Item anlegen, nicht nebenbei umbauen.

## Akzeptanz
1. Je neuer Engstelle war der Test mit einem eingeschmuggelten zweiten Aufrufer rot.
2. Der CR nennt je Kandidat das Urteil: aufgenommen oder nicht, mit Grund in einem Halbsatz.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

keine

## Im Bau entschieden

**Verfahren.** Kandidaten = jeder benannte Export aus `src/`, `tests/`, `scripts/`, den mindestens zwei Dateien als Wert (nicht `import type`) einbinden. Der Lauf am Stand 2026-12-24 fand 371 Symbole in 207 Zeilen unten (CR-GC-637 nannte 96; anderes Zaehlverfahren, kein Widerspruch). Aufgenommen wird nur ein Speicher, eine Sprache oder ein Vertrag, den ein zweiter Aufrufer ein zweites Mal auslegen koennte. Zusaetzlich suchte ich in `src/` direkt nach Zugriffen ohne Import (`JSON.parse`, `owner.lock`, `new KuzuAdapter`, `docs/graph`, `package.json`, `git`).

**Ergebnis.** 9 Engstellen in `ENGPAESSE` (vorher 2, jetzt 11). Neues Feld `nurSrc`: gezaehlt wird nur `src/`, weil Tests ihre Lage selbst aufbauen (Wegwerf-Store, eigene Lock-Datei). Je neuer Engstelle war der Test mit einem eingeschmuggelten zweiten Aufrufer (`src/zz-schmuggel.ts`) rot; die Datei ist geloescht.

**Bestehende zweite Wege** (bei drei Engstellen steht der zweite Weg schon in der erlaubten Liste, damit die Ratsche gruen startet und nur schrumpfen kann): Lock-Datei-Pfad (status.ts:144, upgrade.ts:208 neben harness.ts:133), Config (wissensdatei.ts:35 neben config.ts:170), Vitest-Bericht (test-schlupf.ts:90 und :208 neben verification-report.ts:244). Nicht umgebaut; Item-Vorschlaege stehen im Abschlussbericht.

**Nicht aufgenommen, bewusst:** Git-Aufrufe (6 Stellen in `src/`, ein externes Werkzeug, keine Auslegung durch graphcode), `package.json`-Leser (status.ts:198, build-stamp.ts:96, vertragstest.ts:911, source-roots.ts:51: lesen verschiedene Pakete), Format-E schreiben (`SE_FORMAT_E_CODEC.serialize` in read.ts und host.ts: derselbe Codec, ein Aufruf ist Wiederverwendung), Snapshot-Pfad und -Leser (`snapshotPathOf` neben `graphSnapshotRel`: Item statt Ratsche, ein Muster haette 6 Dateien erlauben muessen).

**Urteil je Kandidat.**

| Kandidat (Modul: Symbole) | Urteil | Grund |
|---|---|---|
| `scripts/migrate-req-kinds.mjs`: `buildCommands`, `proposeDecisions` | nicht aufgenommen | Skript-Konstante/Funktion zweier Skripte, Wiederverwendung |
| `scripts/model-test-set.mjs`: `INCLUDED` | nicht aufgenommen | Skript-Konstante/Funktion zweier Skripte, Wiederverwendung |
| `src/index`: `bindToolsToHarness`, `createHarness` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/apply-commands`: `applyCommands`, `cloneGraph` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/build-stamp`: `bootStempel`, `installierteContracts`, `neuesteAenderung` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/call-edges`: `extractCallFacts` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/config`: `stripJsonComments` | aufgenommen | Engstelle "Config lesen": jeder Aufrufer liest `graphcode.config.jsonc` selbst; heute 3 Stellen, davon wissensdatei.ts ein bestehender zweiter Weg (Item) |
| `src/kernel/config`: `CONFIG_FILENAME`, `DEFAULT_CONFIG`, `DEFAULT_FOCUS_THRESHOLD` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/kernel/config`: `ConfigError` | nicht aufgenommen | Fehlerklasse, Wiederverwendung |
| `src/kernel/config`: `GraphcodeConfigSchema`, `PolicySourceSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/config`: `loadGraphcodeConfig` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/conformance`: `conformanceEvaluation`, `extractCodeFacts`, `toOntologyGraph` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/element-node`: `elementToNode` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/evaluation`: `EvaluateAllAnfrageSchema`, `EvaluationSchema`, `GroupViolationsByRuleAnfrageSchema`, `GroupViolationsByRuleAntwortSchema`, `GroupedViolationSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/evaluation`: `LOCALLY_EVALUATED_RULE_IDS`, `SKIPPED_RULE_PREFIX` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/kernel/evaluation`: `evaluateAll`, `groupViolationsByRule`, `readinessOf`, `ruleCatalogs`, `stripViolationContext` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/export-marker`: `EXPORT_PENDING_REL` | aufgenommen | Engstelle "Drift-Marke": die Datei oeffnet nur export-marker.ts; der pre-commit-Hook verlaesst sich auf ihre Form |
| `src/kernel/export-marker`: `clearExportPending`, `isExportPending`, `readExportPending`, `setExportPending` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/export-pending-contract`: `ExportPending` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/format-e-commands`: `formatEToCommands` | bereits aufgenommen | Engstelle "Format-E lesen" (CR-GC-634) |
| `src/kernel/gate-modus`: `blocktAmGate` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/graph-store`: `GraphDeltaSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/graph-store`: `GraphStore` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/harness`: `GraphCodeHarness` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/harness-handle-contract`: `HarnessHandle` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/harness-import`: `graphSnapshotRel` | nicht aufgenommen | Pfadfunktion mit einem Eigner, alle vier Importeure rufen sie. Daneben raet `snapshotPathOf` den Pfad (Item), eine Ratsche darauf waere zu unscharf |
| `src/kernel/harness-import`: `ImportTargetSchema`, `OntologyJsonSchema`, `RejectedTraceSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/harness-import`: `applyReseed`, `heldBackTraces`, `seedFromJsonFile` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/hooks`: `HookSystem` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/lock-owner-contract`: `LockOwner` | aufgenommen | Engstelle "Lock-Owner lesen": `owner.lock` wird nur ueber `readLockOwner` gegen den Vertrag geparst; zweite Auslegung waere ein zweiter Leser derselben Datei |
| `src/kernel/measure/constraints`: `AdapterBefund`, `EingangsBefund`, `GrenzBefund`, `einAdapterJeAkteur`, `eingaengeNurAus` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/measure/constraints`: `grenzeNurMitSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/measure/fit-advisory`: `SteerAdvisory` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/measure/fit-advisory`: `steerAdvisoryIsSilent` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/measure/focus-set`: `ABNEHMBAR`, `ABNEHMBAR_BEGRUENDET` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/kernel/measure/focus-set`: `FocusViolationsAnfrageSchema`, `FocusViolationsAntwortSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/measure/focus-set`: `blockingOf`, `focusViolations`, `zaehlt` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/measure/readiness`: `MARK_LABELS` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/kernel/measure/readiness`: `computeMarks`, `computeReadiness`, `getFamilyRuleIds`, `scoreReadiness`, `summarizeReadiness` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/measure/steering-snapshot`: `SteeringDelta`, `SteeringSnapshotSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/measure/steering-snapshot`: `computeSteeringDelta`, `steerSpaceOf`, `takeSteeringSnapshot` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/measure/test-selection`: `CodeLanePlanSchema`, `TestImpactAnfrageSchema`, `TestImpactResultSchema`, `TestSelectionSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/measure/test-selection`: `MANUELL` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/kernel/measure/test-selection`: `impactedTests` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/measure/work-order`: `WorkOrder` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/measure/work-order`: `congruenceWorkOrder`, `workOrderIsSilent` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/measure/working-set`: `ArbeitsmengeAusAuditAnfrageSchema`, `ArbeitsmengeSchema`, `MitGetragenenReqAnfrageSchema`, `UmfangSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/measure/working-set`: `arbeitsmengeAusAudit`, `mitGetragenenReq`, `schneide` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/measure/zug-bericht`: `BerichtFehlt`, `MetricsAfter`, `ZugAnfrage`, `ZugBericht` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/measure/zug-bericht`: `mitBericht`, `zugBericht` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/merge`: `MergeReportSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/merge`: `readBranchLog`, `replayBranchLog` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/mode-machines`: `ExtractModeMachinesAnfrageSchema`, `ModeMachineCoverageSchema`, `ModeMachineExtractionSchema`, `ModeMachineOfAnfrageSchema`, `ModeMachineOfAntwortSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/mode-machines`: `extractModeMachines`, `modeMachineOf` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/package-version`: `packageRootDir`, `readPackageVersion` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/schema-fingerprint-contract`: `SchemaFingerprintSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/schema-guard`: `readStoredFingerprint`, `schemaFingerprint`, `writeStoredFingerprint` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/snapshot-stamp`: `writeSnapshotStamp` | aufgenommen | Engstelle "Snapshot-Stempel": der Stempel `snapshot.sha256` wird nur in snapshot-stamp.ts geoeffnet; Aufrufer rufen die Funktion |
| `src/kernel/snapshot-stamp`: `WriteSnapshotStampAnfrageSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/store-lock`: `StoreLock` | nicht aufgenommen | Wiederverwendung des einen Schlosses; gezaehlt wird, wer die Datei liest (`LockOwner`), nicht wer das Schloss nimmt |
| `src/kernel/store-lock`: `StoreOwnershipError` | nicht aufgenommen | Fehlerklasse, Wiederverwendung |
| `src/kernel/store-rebuild-notice`: `StoreRebuildNoticeSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/store-rebuild-notice`: `formatStoreRebuildNotice` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/kernel/tool-contract`: `MCPToolRegistrySchema`, `strengesSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/kernel/workspace`: `TRAJECTORY_FILE` | aufgenommen | Engstelle "Trajektorie-Datei": Pfad der Lernstrom-Datei, geoeffnet nur in trajectory.ts (scaffold.ts nur Altbestand) |
| `src/kernel/workspace`: `GRAPHCODE_DIR`, `KUZU_DIR` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/loop/channel-rank`: `CHANNEL_ORDER` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/loop/channel-rank`: `rankOf`, `winner` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/loop/decisions`: `decision` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/loop/generate`: `GenerationRequestSchema`, `GenerationStep` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/loop/generate`: `generationStep` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/loop/generate-klauseln`: `GENERATION_TEMPLATE`, `RULE_CLAUSE`, `SKILL_FOR_STAGE`, `STAGE_FOCUS_TYPES`, `TASK_OF_ENTRY`, `TASK_SKILL` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/loop/generate-klauseln`: `analyseSkill`, `handoffPrompt` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/loop/generate-step-core`: `SEED_RULE`, `SEED_STAGES` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/loop/generate-step-core`: `stufenRang` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/loop/next-step`: `OffenerPunktSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/loop/next-step`: `offenePunkteNachAnwendung` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/loop/se-plan`: `CrGroupsAnfrageSchema`, `CrGroupsSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/loop/se-plan`: `crGroups` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/loop/stagnation`: `focusMemoryOf`, `stepWithMemory` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/loop/suggest`: `BatchForAnfrageSchema`, `BatchForAntwortSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/loop/suggest`: `batchFor` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/loop/target-profile`: `TARGET_PROFILE_REL` | aufgenommen | Engstelle "Zielprofil-Datei": Speicher mit einem Eigner (target-profile.ts) |
| `src/loop/target-profile`: `IntentCoverageAnfrageSchema`, `IntentCoverageAntwortSchema`, `TargetProfileSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/loop/target-profile`: `extractIntentAnchors`, `intentCoverage`, `isIntentTooThin`, `loadTargetProfile`, `persistIntentAnchors` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/loop/target-profile-contract`: `TargetProfileSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/loop/umbau-ausloeser`: `HinweisAusAnfrageSchema`, `HinweisAusAntwortSchema`, `UmbauHinweis` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/loop/umbau-ausloeser`: `gedaempft`, `hinweisAus`, `merkeSuggestAufruf` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/aspice`: `REQ_EBENEN`, `VERIFIKATIONSSTUFEN` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/projections/aspice`: `ebeneLabel`, `stufeLabel` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/authoring-example`: `attributesFor`, `formatEExampleFor` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/auto-export`: `registerAutoExport` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/exporter`: `ExportGraphJsonAnfrageSchema`, `ExportGraphJsonAntwortSchema`, `MarkdownTextSchema`, `MarkdownViewSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/projections/exporter`: `MARKDOWN_VIEWS`, `VIEW_FILENAMES` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/projections/exporter`: `cell`, `exportGraphJson`, `exportMarkdown`, `generatedHeader` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/frame-texts`: `frameTexts` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/graphcode`: `renderImplPlan` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/help`: `GraphHelpAnswerSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/projections/help`: `helpEntry` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/help-content`: `HELP_CONTENT`, `HELP_PANEL_IDS`, `HELP_VOCAB`, `METRIC_HELP` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/projections/helpers`: `adjacency`, `nodeIndex`, `nodesOfType`, `ref`, `refList`, `reqEbene`, `reqKinds`, `reqRole`, `status`, `testLevel`, `testResult`, `topoOrderMilestones` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/incose`: `renderTestConcept`, `renderTestMatrix` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/kongruenz`: `CodeVerdictSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/projections/metrics`: `GraphMetricsAnswerSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/projections/panels`: `ARTIFACT_CATALOG` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/projections/report`: `RulesGetViolationsInputSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/projections/rtm`: `renderRtm` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/srs`: `SRS_OUTLINE` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/projections/test-schlupf`: `LaufUrteilSchema`, `SchlupfZeileSchema`, `VitestLaufSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/projections/test-schlupf`: `laufUrteil`, `schlupfVon` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/test-selection-audit`: `snapshotPathOf` | nicht aufgenommen | bestehender zweiter Weg zum Snapshot-Pfad (rät aus dem Verzeichnisnamen); Item-Vorschlag statt Ratsche |
| `src/projections/test-selection-audit`: `snapshotToGraph` | nicht aufgenommen | Abbildung Snapshot zu Graph mit einem Eigner; die Aufrufer lesen die Datei selbst (Item-Vorschlag Snapshot-Pfad) |
| `src/projections/test-selection-audit`: `buildContext`, `fileToNodes`, `modPaths`, `planCodeLane`, `selectForChange` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/testreport`: `GraphTestReportAnswerSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/projections/tool-help`: `TOOL_HELP` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/projections/trajectory`: `countUnfedMutations`, `materializeTrajectory` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/typbindung`: `TypbindungEingabeSchema`, `TypbindungErgebnisSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/projections/typbindung`: `typbindungen` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/verification-report`: `parseVitestJson` | aufgenommen | Engstelle "Vitest-Bericht lesen": gemeinsam mit test-schlupf.ts, das den Bericht ein zweites Mal liest (Item) |
| `src/projections/verification-report`: `planIngest`, `resultOf`, `verificationReport` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/verlauf`: `VerlaufSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/projections/verlauf`: `rechneVerlauf` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/verlauf-repo`: `VerlaufAmRepoEingabeSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/projections/verlauf-repo`: `verlaufAmRepo` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/vertrag-ausdruck`: `liesAusdruck` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/projections/vertragstest`: `VertragstestBerichtSchema`, `VertragstestSatzSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/projections/vertragstest`: `erzeugeFaelle` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/artifact-io`: `removeArtifact`, `writeArtifact` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/audit`: `AuditTrailInputSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/audit`: `projectAuditEntries` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/audit-stats`: `AuditStatsSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/audit-stats`: `aggregateAuditEntries` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/aufruf-ohne-daten-contract`: `AufrufOhneDatenSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/cli-args`: `CliVerbSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/cli-args`: `checkVerbArgs` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/config-nachziehen`: `PolicyNachziehenAnfrageSchema`, `PolicyNachziehenAntwortSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/config-nachziehen`: `policyNachziehen` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/create-harness`: `createHarness` | aufgenommen | Engstelle "Store oeffnen": die eine Tuer zu Kuzu-Store und Harness; ein zweites `new KuzuAdapter`/`new GraphCodeHarness` in src/ ist eine zweite Oeffnung desselben Speichers |
| `src/surface/emit`: `registerEmitters` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/gve`: `attachGve`, `ensureViewer` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/gve-session-contract`: `SessionEntrySchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/gve-sessions`: `isAlive`, `liveSessions`, `registerSession`, `rememberViewer`, `rememberedViewerPid`, `unregisterSession` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/health`: `HealthPayloadSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/host`: `HostBridge`, `serveHost` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/host-shim`: `HOST_SOCK_BASENAME` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/surface/host-shim`: `buildProxyRegistry`, `promoteNurMitAktuellemCode`, `startHostSocket` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/import-code-verb`: `executeImportCode`, `reseedTransport` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/import-doc-tool`: `ImportDocStructureResultSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/import-doc-tool`: `importDocStructure` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/init-verb`: `InitReportSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/init-verb`: `executeInit`, `formatInit` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/live-feed`: `LiveFeed` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/mcp-server`: `buildMcpServer`, `deriveMemberName`, `serveStdio` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/mcp-tools`: `bindToolsToHarness`, `bindToolsWithContext` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/measured`: `openMeasured` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/mit-harness`: `MitHarnessAnfrageSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/mit-harness`: `mitHarness` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/mutate-answer`: `GraphMutateAnswerSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/read`: `GraphGetNodeAnswerSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/read`: `buildJobSlice` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/render-verb`: `RenderSummarySchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/render-verb`: `RenderToolMissingError` | nicht aufgenommen | Fehlerklasse, Wiederverwendung |
| `src/surface/render-verb`: `executeRender` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/repo-pfad-contract`: `RepoPfadSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/rewind`: `RewindError` | nicht aufgenommen | Fehlerklasse, Wiederverwendung |
| `src/surface/rewind`: `RewindSummarySchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/rewind`: `executeRewind` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/scaffold`: `InstallResultSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/scaffold`: `scaffold` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/scaffold-docs`: `guardrailsContent` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/scaffold-templates`: `COMMANDS_DIR`, `GUARDRAILS_FILE`, `HOST_ENTRY`, `OPENCODE_PLUGIN`, `PACKAGE_NAME`, `STEERING_FILE` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/surface/scaffold-templates`: `deriveHostPort`, `mergedSettingsContent`, `packagedSkillsDir`, `parseSkillFrontmatter`, `shippedHookFiles`, `shippedSkillFiles`, `skillNames` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/service-verbs`: `CLI_ONLY_TOOLS` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/surface/service-verbs`: `ServiceVerbError` | nicht aufgenommen | Fehlerklasse, Wiederverwendung |
| `src/surface/service-verbs`: `ServiceVerbSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/service-verbs`: `executeServiceVerb` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/session-end-contract`: `SITZUNGSENDE_SIGNALE` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/surface/session-end-contract`: `SitzungsendeSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/session-lifecycle`: `SessionLifecycle` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/skill-sync`: `SkillSyncResultSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/skill-sync`: `syncSkills` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/status`: `RepoStatusSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/status`: `collectStatus`, `formatStatus`, `readHostStatus`, `statusIsHealthy` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/sysml-verbs`: `RenderSysmlOptionenSchema`, `RenderSysmlSummarySchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/sysml-verbs`: `executeImportSysml`, `executeRenderSysml` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/tool-context`: `beginProxiedCall`, `createToolContext`, `endProxiedCall` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/tool-context-contract`: `ToolContext` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/typbindung-verb`: `TypbindungOptionenSchema` | nicht aufgenommen | Vertrag/Typ mit einem Eigner; die Importeure verwenden denselben Vertrag, kein zweiter |
| `src/surface/typbindung-verb`: `executeTypbindung` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/upgrade`: `UpgradeError` | nicht aufgenommen | Fehlerklasse, Wiederverwendung |
| `src/surface/upgrade`: `executeUpgrade`, `formatUpgrade` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/vertragstest-verb`: `VertragstestAufrufFehler` | nicht aufgenommen | Fehlerklasse, Wiederverwendung |
| `src/surface/vertragstest-verb`: `executeVertragstest` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `src/surface/wissensdatei`: `KNOWLEDGE_HOOK` | nicht aufgenommen | Konstante mit einem Eigner, Wiederverwendung |
| `src/surface/write`: `mutiereAmGate` | nicht aufgenommen | Funktion/Wert mit einem Eigner; Aufrufer rufen sie, keine zweite Auslegung |
| `tests/fixtures/divergence-graph`: `DIVERGENCE_FIXTURE` | nicht aufgenommen | Testlage/Testhilfe, Wiederverwendung |
| `tests/fixtures/steering-graphs`: `ARCH_FIXTURE`, `makeSteeringConfig`, `parseFocusKey`, `scriptedActor` | nicht aufgenommen | Testlage/Testhilfe, Wiederverwendung |
| `tests/fixtures/sysml-beispiel`: `BEISPIEL`, `legeRepoAn` | nicht aufgenommen | Testlage/Testhilfe, Wiederverwendung |
| `tests/helpers/antwort`: `mitFeld`, `nurBefunde` | nicht aufgenommen | Testlage/Testhilfe, Wiederverwendung |
| `tests/helpers/format-e`: `alsEingabe` | nicht aufgenommen | Testhilfe ueber den einen Leser, Wiederverwendung |
| `tests/helpers/format-e`: `alsFormatE` | nicht aufgenommen | Testhilfe; ruft `commandsToFormatE` und den einen Leser (CR-GC-632), 44 Importeure sind Wiederverwendung |
| `tests/helpers/format-e`: `kantenAus` | nicht aufgenommen | Testhilfe ueber den einen Leser, Wiederverwendung |
| `tests/helpers/format-e`: `knotenAus` | nicht aufgenommen | Testhilfe ueber den einen Leser, Wiederverwendung |
| `tests/helpers/modell-kopie`: `MODELL_KOPIE`, `ladeModellKopie` | nicht aufgenommen | Testlage/Testhilfe, Wiederverwendung |
| `tests/helpers/store`: `KuzuAdapter` | nicht aufgenommen | Tests bauen ihre Lage selbst im Wegwerf-Store auf (126 Importeure); die Engstelle zaehlt nur src/ (`nurSrc`) |
| `tests/setup/git-env`: `bereinigeGitUmgebung` | nicht aufgenommen | Testlage/Testhilfe, Wiederverwendung |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
