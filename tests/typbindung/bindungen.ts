// erzeugt aus dem Modell (graphcode typbindung) — je Blatt-FUNC die Signatur gegen Anfrage- und Antwort-SCHEMA.
// Nicht von Hand ändern, neu erzeugen. Der Typprüfer (npm run type-check) meldet jede Abweichung (CR-GC-1026).
import { z } from 'zod/v4';
import { ZugEntwurfAnfrageSchema as ZugEntwurfAnfrageSchema_SCHEMA_zug_entwurf_anfrage, ZugEntwurfSchema as ZugEntwurfSchema_SCHEMA_zug_entwurf, entwurfAus as fn_FUNC_zug_entwurf } from '../../src/kernel/apply-commands.js';
import { BootStempelSchema as BootStempelSchema_SCHEMA_boot_stempel, InstallierteContractsAnfrageSchema as InstallierteContractsAnfrageSchema_SCHEMA_installierte_contracts_anfrage, InstallierteContractsAntwortSchema as InstallierteContractsAntwortSchema_SCHEMA_installierte_contracts_antwort, NeuesteAenderungAnfrageSchema as NeuesteAenderungAnfrageSchema_SCHEMA_neueste_aenderung_anfrage, NeuesteAenderungAntwortSchema as NeuesteAenderungAntwortSchema_SCHEMA_neueste_aenderung_antwort, bootStempel as fn_FUNC_boot_stempel, installierteContracts as fn_FUNC_installierte_contracts, neuesteAenderung as fn_FUNC_neueste_aenderung } from '../../src/kernel/build-stamp.js';
import { AufrufbereichSchema as AufrufbereichSchema_SCHEMA_aufrufbereich, readCallScope as fn_FUNC_aufrufbereich } from '../../src/kernel/call-edges.js';
import { ConfigDatei as fn_FUNC_config_datei, ConfigError as fn_FUNC_config_error, ConfigErrorAnfrageSchema as ConfigErrorAnfrageSchema_SCHEMA_config_error_anfrage, ConfigErrorSchema as ConfigErrorSchema_SCHEMA_config_error, ContextLimitTokensSchema as ContextLimitTokensSchema_SCHEMA_kontextgrenze, GeltendeConfigSchema as GeltendeConfigSchema_SCHEMA_geltende_config, LoadedConfigSchema as LoadedConfigSchema_SCHEMA_geladene_config, SchreibeConfigAnfrageSchema as SchreibeConfigAnfrageSchema_SCHEMA_schreibe_config_anfrage, StripJsonCommentsAnfrageSchema as StripJsonCommentsAnfrageSchema_SCHEMA_strip_json_comments_anfrage, StripJsonCommentsAntwortSchema as StripJsonCommentsAntwortSchema_SCHEMA_strip_json_comments_antwort, loadGraphcodeConfig as fn_FUNC_load_config, startwerte as fn_FUNC_startwerte, stripJsonComments as fn_FUNC_strip_json_comments } from '../../src/kernel/config.js';
import { ExtractCodeFactsAnfrageSchema as ExtractCodeFactsAnfrageSchema_SCHEMA_extract_code_facts_anfrage, KonformanzAnfrageSchema as KonformanzAnfrageSchema_SCHEMA_konformanz_anfrage, KonformanzAntwortSchema as KonformanzAntwortSchema_SCHEMA_konformanz_antwort, LiveTestCasesAnfrageSchema as LiveTestCasesAnfrageSchema_SCHEMA_live_test_cases_anfrage, LiveTestCasesSchema as LiveTestCasesSchema_SCHEMA_live_test_cases, conformanceEvaluation as fn_FUNC_check_code_conformance, extractCodeFacts as fn_FUNC_extract_code_facts, liveTestCases as fn_FUNC_live_test_cases, toOntologyGraph as fn_FUNC_to_ontology_graph } from '../../src/kernel/conformance.js';
import { DateiPfadSchema as DateiPfadSchema_SCHEMA_datei_pfad, DateiTextSchema as DateiTextSchema_SCHEMA_datei_text, SchreibeDateiAnfrageSchema as SchreibeDateiAnfrageSchema_SCHEMA_schreibe_datei_anfrage } from '../../src/kernel/datei.js';
import { ListElementsAnfrageSchema as ListElementsAnfrageSchema_SCHEMA_list_elements_anfrage, ListElementsAntwortSchema as ListElementsAntwortSchema_SCHEMA_list_elements_antwort, listElements as fn_FUNC_list_elements } from '../../src/kernel/element-slice.js';
import { AusgelasseneRegelnAnfrageSchema as AusgelasseneRegelnAnfrageSchema_SCHEMA_ausgelassene_regeln_anfrage, AusgelasseneRegelnAntwortSchema as AusgelasseneRegelnAntwortSchema_SCHEMA_ausgelassene_regeln_antwort, EvaluateAllAnfrageSchema as EvaluateAllAnfrageSchema_SCHEMA_evaluate_all_anfrage, EvaluationSchema as EvaluationSchema_SCHEMA_evaluation, GroupViolationsByRuleAntwortSchema as GroupViolationsByRuleAntwortSchema_SCHEMA_group_violations_antwort, RuleCatalogsAnfrageSchema as RuleCatalogsAnfrageSchema_SCHEMA_rule_catalogs_anfrage, RuleCatalogsSchema as RuleCatalogsSchema_SCHEMA_rule_catalogs, StripViolationContextAntwortSchema as StripViolationContextAntwortSchema_SCHEMA_strip_violation_context_antwort, ausgelasseneRegeln as fn_FUNC_ausgelassene_regeln, evaluateAll as fn_FUNC_evaluate_all, groupViolationsByRule as fn_FUNC_group_violations, readinessOf as fn_FUNC_compute_readiness, ruleCatalogs as fn_FUNC_rule_catalogs, stripViolationContext as fn_FUNC_strip_violation_context } from '../../src/kernel/evaluation.js';
import { ExportMarkeAnfrageSchema as ExportMarkeAnfrageSchema_SCHEMA_export_marke_anfrage, ExportMarkeSchema as ExportMarkeSchema_SCHEMA_export_marke, clearExportPending as fn_FUNC_export_marker_clear, exportMarke as fn_FUNC_export_marke_lesen, setExportPending as fn_FUNC_export_marker } from '../../src/kernel/export-marker.js';
import { DecodeAnfrageSchema as DecodeAnfrageSchema_SCHEMA_decode_anfrage, DecodeAntwortSchema as DecodeAntwortSchema_SCHEMA_decode_antwort, formatEToCommands as fn_FUNC_decode } from '../../src/kernel/format-e-commands.js';
import { Gate as fn_FUNC_mutate, GateAnfrageSchema as GateAnfrageSchema_SCHEMA_gate_anfrage, GateOutcomeSchema as GateOutcomeSchema_SCHEMA_gate_outcome, RegellaufAnfrageSchema as RegellaufAnfrageSchema_SCHEMA_regellauf_anfrage, RegellaufAntwortSchema as RegellaufAntwortSchema_SCHEMA_regellauf_antwort, gateViolations as fn_FUNC_evaluate_rules } from '../../src/kernel/gate.js';
import { CommitAnfrageSchema as CommitAnfrageSchema_SCHEMA_commit_anfrage, GraphStore as fn_FUNC_graph_store, GraphStore as traeger_FUNC_open_store, GraphStoreAnfrageSchema as GraphStoreAnfrageSchema_SCHEMA_graph_store_anfrage } from '../../src/kernel/graph-store.js';
import { ChangesetTestsAnfrageSchema as ChangesetTestsAnfrageSchema_SCHEMA_changeset_tests_anfrage, HarnessAnfrageSchema as HarnessAnfrageSchema_SCHEMA_harness_anfrage, HarnessHandle as HarnessHandle_SCHEMA_harness_handle, ImpactAnfrageSchema as ImpactAnfrageSchema_SCHEMA_impact_anfrage, MutateAnfrageSchema as MutateAnfrageSchema_SCHEMA_mutate_anfrage, ProbeAnfrageSchema as ProbeAnfrageSchema_SCHEMA_probe_anfrage, ProbeAntwortSchema as ProbeAntwortSchema_SCHEMA_probe_antwort, ReseedAnfrageSchema as ReseedAnfrageSchema_SCHEMA_reseed_anfrage, SubgraphAnfrageSchema as SubgraphAnfrageSchema_SCHEMA_subgraph_anfrage } from '../../src/kernel/harness-handle-contract.js';
import { ApplyReseedAnfrageSchema as ApplyReseedAnfrageSchema_SCHEMA_apply_reseed_anfrage, HeldBackTracesAnfrageSchema as HeldBackTracesAnfrageSchema_SCHEMA_held_back_traces_anfrage, ImportAnfrageSchema as ImportAnfrageSchema_SCHEMA_import_anfrage, ImportResultSchema as ImportResultSchema_SCHEMA_import_result, ImportTargetSchema as ImportTargetSchema_SCHEMA_import_access, KantenOhneMusterAnfrageSchema as KantenOhneMusterAnfrageSchema_SCHEMA_kanten_ohne_muster_anfrage, KantenOhneMusterSchema as KantenOhneMusterSchema_SCHEMA_kanten_ohne_muster, OntologyJsonSchema as OntologyJsonSchema_SCHEMA_ontology_json, SeedFromJsonAnfrageSchema as SeedFromJsonAnfrageSchema_SCHEMA_seed_from_json_anfrage, SnapshotPfadAnfrageSchema as SnapshotPfadAnfrageSchema_SCHEMA_snapshot_pfad_anfrage, SnapshotPfadSchema as SnapshotPfadSchema_SCHEMA_snapshot_pfad, SnapshotStandSchema as SnapshotStandSchema_SCHEMA_snapshot_stand, applyReseed as fn_FUNC_apply_reseed, heldBackTraces as fn_FUNC_held_back_traces, importOntologyGraph as fn_FUNC_import, kantenOhneMuster as fn_FUNC_kanten_ohne_muster, leseSnapshot as fn_FUNC_snapshot_lesen, seedFromJsonFile as fn_FUNC_seed_from_json, snapshotPfad as fn_FUNC_snapshot_pfad } from '../../src/kernel/harness-import.js';
import { GraphCodeHarness as fn_FUNC_harness, GraphCodeHarness as traeger_FUNC_graph_expand, GraphCodeHarness as traeger_FUNC_graph_impact, GraphCodeHarness as traeger_FUNC_reseed, GraphCodeHarness as traeger_FUNC_resolve_tests_from_code } from '../../src/kernel/harness.js';
import { HookDataSchema as HookDataSchema_SCHEMA_hook_data, HookErgebnisseSchema as HookErgebnisseSchema_SCHEMA_hook_result, HookSystem as fn_FUNC_hook_system, HookSystemAnfrageSchema as HookSystemAnfrageSchema_SCHEMA_hook_system_anfrage, HookSystemHandle as HookSystemHandle_SCHEMA_hook_system, PreCommitAnfrageSchema as PreCommitAnfrageSchema_SCHEMA_precommit_anfrage, runPreCommitHooks as fn_FUNC_precommit_hooks } from '../../src/kernel/hooks.js';
import { AdapterBefund as AdapterBefund_SCHEMA_adapter_befund, EinAdapterJeAkteurAnfrageSchema as EinAdapterJeAkteurAnfrageSchema_SCHEMA_ein_adapter_je_akteur_anfrage, EingaengeNurAusAnfrageSchema as EingaengeNurAusAnfrageSchema_SCHEMA_eingaenge_nur_aus_anfrage, EingangsBefund as EingangsBefund_SCHEMA_eingangs_befund, GrenzBefund as GrenzBefund_SCHEMA_grenz_befund, GrenzeNurMitSchemaAnfrageSchema as GrenzeNurMitSchemaAnfrageSchema_SCHEMA_grenze_nur_mit_schema_anfrage, einAdapterJeAkteur as fn_FUNC_ein_adapter_je_akteur, eingaengeNurAus as fn_FUNC_eingaenge_nur_aus, grenzeNurMitSchema as fn_FUNC_grenze_nur_mit_schema } from '../../src/kernel/measure/constraints.js';
import { AbnehmbareRegelnSchema as AbnehmbareRegelnSchema_SCHEMA_abnehmbare_regeln, BefundEinordnenAnfrageSchema as BefundEinordnenAnfrageSchema_SCHEMA_befund_einordnen_anfrage, BefundEinordnungSchema as BefundEinordnungSchema_SCHEMA_befund_einordnung, FocusViolationsAnfrageSchema as FocusViolationsAnfrageSchema_SCHEMA_focus_violations_anfrage, FocusViolationsAntwortSchema as FocusViolationsAntwortSchema_SCHEMA_focus_violations_antwort, abnehmbareRegeln as fn_FUNC_abnehmbare_regeln, befundEinordnen as fn_FUNC_befund_einordnen, focusViolations as fn_FUNC_fokusmenge_bilden } from '../../src/kernel/measure/focus-set.js';
import { ComputeSteeringDeltaAnfrageSchema as ComputeSteeringDeltaAnfrageSchema_SCHEMA_compute_steering_delta_anfrage, SteeringDelta as SteeringDelta_SCHEMA_steering_delta, SteeringSnapshotSchema as SteeringSnapshotSchema_SCHEMA_steering_snapshot, TakeSteeringSnapshotAnfrageSchema as TakeSteeringSnapshotAnfrageSchema_SCHEMA_take_steering_snapshot_anfrage, computeSteeringDelta as fn_FUNC_compute_steering_delta, takeSteeringSnapshot as fn_FUNC_take_steering_snapshot } from '../../src/kernel/measure/steering-snapshot.js';
import { CodeLanePlanSchema as CodeLanePlanSchema_SCHEMA_code_lane_plan, ManuellWerkzeugSchema as ManuellWerkzeugSchema_SCHEMA_manuell_werkzeug, TestImpactAnfrageSchema as TestImpactAnfrageSchema_SCHEMA_test_impact_anfrage, TestImpactResultSchema as TestImpactResultSchema_SCHEMA_impacted_tests, TestSelectionSchema as TestSelectionSchema_SCHEMA_test_selection, impactedTests as fn_FUNC_select_tests, manuellWerkzeug as fn_FUNC_manuell_werkzeug } from '../../src/kernel/measure/test-selection.js';
import { WorkOrder as WorkOrder_SCHEMA_work_order, WorkOrderSilentSchema as WorkOrderSilentSchema_SCHEMA_work_order_silent, workOrderIsSilent as fn_FUNC_work_order_is_silent } from '../../src/kernel/measure/work-order.js';
import { ArbeitsmengeAusAuditAnfrageSchema as ArbeitsmengeAusAuditAnfrageSchema_SCHEMA_arbeitsmenge_aus_audit_anfrage, ArbeitsmengeSchema as ArbeitsmengeSchema_SCHEMA_work_set, MitGetragenenReqAnfrageSchema as MitGetragenenReqAnfrageSchema_SCHEMA_mit_getragenen_req_anfrage, SchnittAnfrageSchema as SchnittAnfrageSchema_SCHEMA_schnitt_anfrage, SchnittAntwortSchema as SchnittAntwortSchema_SCHEMA_schnitt_antwort, arbeitsmengeAusAudit as fn_FUNC_arbeitsmenge_ableiten, mitGetragenenReq as fn_FUNC_arbeitsmenge_erweitern, schneide as fn_FUNC_arbeitsmenge_schneiden } from '../../src/kernel/measure/working-set.js';
import { BerichtFehlt as BerichtFehlt_SCHEMA_bericht_fehlt, ZugAnfrage as ZugAnfrage_SCHEMA_zug_anfrage, ZugBericht as ZugBericht_SCHEMA_zug_bericht, zugBericht as fn_FUNC_zug_bericht } from '../../src/kernel/measure/zug-bericht.js';
import { MergeReportSchema as MergeReportSchema_SCHEMA_branch_merge_report, ReplayAnfrageSchema as ReplayAnfrageSchema_SCHEMA_replay_anfrage, replayBranchLog as fn_FUNC_merge_nodes } from '../../src/kernel/merge.js';
import { ExtractModeMachinesAnfrageSchema as ExtractModeMachinesAnfrageSchema_SCHEMA_extract_mode_machines_anfrage, ModeMachineExtractionSchema as ModeMachineExtractionSchema_SCHEMA_mode_machine_extraction, ModeMachineOfAnfrageSchema as ModeMachineOfAnfrageSchema_SCHEMA_mode_machine_of_anfrage, ModeMachineOfAntwortSchema as ModeMachineOfAntwortSchema_SCHEMA_mode_machine_of_antwort, extractModeMachines as fn_FUNC_extract_mode_machines, modeMachineOf as fn_FUNC_mode_machine_of } from '../../src/kernel/mode-machines.js';
import { ModellDatei as fn_FUNC_modelldatei } from '../../src/kernel/modell-datei.js';
import { PaketStandAnfrageSchema as PaketStandAnfrageSchema_SCHEMA_paketstand_anfrage, PaketStandSchema as PaketStandSchema_SCHEMA_paketstand, paketStand as fn_FUNC_paketstand } from '../../src/kernel/package-version.js';
import { RepoPfadSchema as RepoPfadSchema_SCHEMA_repo_pfad } from '../../src/kernel/repo-pfad-contract.js';
import { OntologieBeschreibungSchema as OntologieBeschreibungSchema_SCHEMA_ontologie_beschreibung, SchemaFingerprintSchema as SchemaFingerprintSchema_SCHEMA_schema_fingerprint } from '../../src/kernel/schema-fingerprint-contract.js';
import { schemaFingerprint as fn_FUNC_schema_guard } from '../../src/kernel/schema-guard.js';
import { WriteSnapshotStampAnfrageSchema as WriteSnapshotStampAnfrageSchema_SCHEMA_write_snapshot_stamp_anfrage, writeSnapshotStamp as fn_FUNC_write_snapshot_stamp } from '../../src/kernel/snapshot-stamp.js';
import { IsAliveAnfrageSchema as IsAliveAnfrageSchema_SCHEMA_is_alive_anfrage, IsAliveAntwortSchema as IsAliveAntwortSchema_SCHEMA_is_alive_antwort, LockVorhandenSchema as LockVorhandenSchema_SCHEMA_lock_vorhanden, SperrbesitzerAnfrageSchema as SperrbesitzerAnfrageSchema_SCHEMA_sperrbesitzer_anfrage, SperrbesitzerSchema as SperrbesitzerSchema_SCHEMA_sperrbesitzer, StoreLock as fn_FUNC_claim_store_lock, StoreLockAnfrageSchema as StoreLockAnfrageSchema_SCHEMA_store_lock_anfrage, StoreOwnershipError as fn_FUNC_store_ownership_error, StoreOwnershipErrorAnfrageSchema as StoreOwnershipErrorAnfrageSchema_SCHEMA_store_ownership_error_anfrage, StoreOwnershipErrorSchema as StoreOwnershipErrorSchema_SCHEMA_store_ownership_error, isAlive as fn_FUNC_is_alive, lockVorhanden as fn_FUNC_claim_store_lock__lockVorhanden, readLockOwner as fn_FUNC_claim_store_lock__readLockOwner } from '../../src/kernel/store-lock.js';
import { MCPToolRegistrySchema as MCPToolRegistrySchema_SCHEMA_mcp_tool_registry } from '../../src/kernel/tool-contract.js';
import { ArbeitsbereichSchema as ArbeitsbereichSchema_SCHEMA_arbeitsbereich, arbeitsbereich as fn_FUNC_arbeitsbereich } from '../../src/kernel/workspace.js';
import { GenerationRequestSchema as GenerationRequestSchema_SCHEMA_generation_request, GenerationStep as GenerationStep_SCHEMA_generation_step, generationStep as fn_FUNC_generation_step } from '../../src/loop/generate.js';
import { OffenePunkteAnfrageSchema as OffenePunkteAnfrageSchema_SCHEMA_offene_punkte_anfrage, OffenePunkteSchema as OffenePunkteSchema_SCHEMA_offene_punkte, offenePunkteNachAnwendung as fn_FUNC_vorschlag } from '../../src/loop/next-step.js';
import { CrGroupsAnfrageSchema as CrGroupsAnfrageSchema_SCHEMA_cr_groups_anfrage, CrGroupsSchema as CrGroupsSchema_SCHEMA_cr_groups, crGroups as fn_FUNC_cr_groups } from '../../src/loop/se-plan.js';
import { SitzungsgedaechtnisSchema as SitzungsgedaechtnisSchema_SCHEMA_sitzungsgedaechtnis, sitzungsgedaechtnis as fn_FUNC_sitzungsgedaechtnis } from '../../src/loop/sitzungsgedaechtnis.js';
import { BatchForAnfrageSchema as BatchForAnfrageSchema_SCHEMA_batch_for_anfrage, BatchForAntwortSchema as BatchForAntwortSchema_SCHEMA_batch_for_antwort, GraphGenerateInputSchema as GraphGenerateInputSchema_SCHEMA_generate_input, GraphSuggestAnswerSchema as GraphSuggestAnswerSchema_SCHEMA_suggest_answer, GraphSuggestInputSchema as GraphSuggestInputSchema_SCHEMA_suggest_input, batchFor as fn_FUNC_vorschlag_als_batch, bindGraphGenerate as fn_FUNC_graph_generate_tool, bindGraphSuggest as fn_FUNC_graph_suggest } from '../../src/loop/suggest.js';
import { IntentCoverageAnfrageSchema as IntentCoverageAnfrageSchema_SCHEMA_intent_coverage_anfrage, IntentCoverageAntwortSchema as IntentCoverageAntwortSchema_SCHEMA_intent_coverage_antwort, LoadedTargetProfileSchema as LoadedTargetProfileSchema_SCHEMA_geladenes_zielprofil, intentCoverage as fn_FUNC_intent_abdeckung, loadTargetProfile as fn_FUNC_target_profile_load } from '../../src/loop/target-profile.js';
import { HinweisAusAnfrageSchema as HinweisAusAnfrageSchema_SCHEMA_hinweis_aus_anfrage, HinweisAusAntwortSchema as HinweisAusAntwortSchema_SCHEMA_hinweis_aus_antwort, hinweisAus as fn_FUNC_umbau_hinweis_ableiten } from '../../src/loop/umbau-ausloeser.js';
import { pruefeRahmen as fn_FUNC_rahmen_pruefen_ts } from '../../src/projections/adapter-ts.js';
import { AutoExportAnfrageSchema as AutoExportAnfrageSchema_SCHEMA_auto_export_anfrage, AutoExportHandle as traeger_FUNC_auto_export_flush, AutoExportHandleSchema as AutoExportHandleSchema_SCHEMA_auto_export_handle, registerAutoExport as fn_FUNC_auto_export } from '../../src/projections/auto-export.js';
import { GraphExportAnswerSchema as GraphExportAnswerSchema_SCHEMA_export_answer, GraphExportInputSchema as GraphExportInputSchema_SCHEMA_export_input, bindGraphExport as fn_FUNC_graph_export_snapshot } from '../../src/projections/export.js';
import { ExportGraphJsonAnfrageSchema as ExportGraphJsonAnfrageSchema_SCHEMA_export_graph_json_anfrage, ExportGraphJsonAntwortSchema as ExportGraphJsonAntwortSchema_SCHEMA_export_graph_json_antwort, ExportMarkdownAnfrageSchema as ExportMarkdownAnfrageSchema_SCHEMA_export_markdown_anfrage, MarkdownTextSchema as MarkdownTextSchema_SCHEMA_markdown_text, SnapshotKanonischAnfrageSchema as SnapshotKanonischAnfrageSchema_SCHEMA_snapshot_kanonisch_anfrage, SnapshotKanonischSchema as SnapshotKanonischSchema_SCHEMA_snapshot_kanonisch, exportGraphJson as fn_FUNC_graph_json_serialisieren, exportMarkdown as fn_FUNC_export_markdown, isCanonicalSnapshot as fn_FUNC_snapshot_kanonisch } from '../../src/projections/exporter.js';
import { GitAnfrageSchema as GitAnfrageSchema_SCHEMA_git_anfrage, GitAusgabeSchema as GitAusgabeSchema_SCHEMA_git_antwort, rufeGit as fn_FUNC_git_aufruf } from '../../src/projections/git.js';
import { GraphHelpAnswerSchema as GraphHelpAnswerSchema_SCHEMA_help_answer } from '../../src/projections/help.js';
import { CodeUrteilAnfrageSchema as CodeUrteilAnfrageSchema_SCHEMA_code_urteil_anfrage, CodeVerdictSchema as CodeVerdictSchema_SCHEMA_code_urteil, codeVerdict as fn_FUNC_code_urteil } from '../../src/projections/kongruenz.js';
import { GraphMetricsAnswerSchema as GraphMetricsAnswerSchema_SCHEMA_metrics_answer, GraphMetricsInputSchema as GraphMetricsInputSchema_SCHEMA_metrics_input, bindGraphMetrics as fn_FUNC_graph_metrics } from '../../src/projections/metrics.js';
import { PruefAnfrageSchema as PruefAnfrageSchema_SCHEMA_pruef_anfrage, PruefErgebnisSchema as PruefErgebnisSchema_SCHEMA_pruef_ergebnis, RahmenAnfrageSchema as RahmenAnfrageSchema_SCHEMA_rahmen_anfrage, RahmenSchema as RahmenSchema_SCHEMA_rahmen, rahmenAbleiten as fn_FUNC_rahmen_ableiten } from '../../src/projections/rahmen.js';
import { GraphAuthoringGuideAnswerSchema as GraphAuthoringGuideAnswerSchema_SCHEMA_authoring_guide_antwort, GraphAuthoringGuideInputSchema as GraphAuthoringGuideInputSchema_SCHEMA_authoring_guide_input, GraphHelpInputSchema as GraphHelpInputSchema_SCHEMA_help_input, bindGraphAuthoringGuide as fn_FUNC_authoring_guide, bindGraphHelp as fn_FUNC_graph_help } from '../../src/projections/report-help.js';
import { GraphReadinessAnswerSchema as GraphReadinessAnswerSchema_SCHEMA_graph_readiness_antwort, GraphReadinessInputSchema as GraphReadinessInputSchema_SCHEMA_readiness_input, GraphTestsInputSchema as GraphTestsInputSchema_SCHEMA_tests_input, RulesGetViolationsAnswerSchema as RulesGetViolationsAnswerSchema_SCHEMA_rules_antwort, RulesGetViolationsInputSchema as RulesGetViolationsInputSchema_SCHEMA_rules_get_violations_input, bindGraphReadiness as fn_FUNC_graph_readiness, bindGraphTests as fn_FUNC_deduce_tests, bindRulesGetViolations as fn_FUNC_rules_tool } from '../../src/projections/report.js';
import { SichtAblageAnfrageSchema as SichtAblageAnfrageSchema_SCHEMA_sicht_ablage_anfrage } from '../../src/projections/sicht-ablage-contract.js';
import { sichtAblage as fn_FUNC_sicht_ablage } from '../../src/projections/sicht-ablage.js';
import { GraphSichtInputSchema as GraphSichtInputSchema_SCHEMA_graph_sicht_anfrage, bindGraphSicht as fn_FUNC_sicht_werkzeug } from '../../src/projections/sicht-werkzeug.js';
import { sichtZeichnen as fn_FUNC_sicht_zeichnen } from '../../src/projections/sicht-zeichnen.js';
import { DauerAnfrageSchema as DauerAnfrageSchema_SCHEMA_dauer_anfrage, DauerSchema as DauerSchema_SCHEMA_dauer, LaufUrteilSchema as LaufUrteilSchema_SCHEMA_lauf_urteil, SchlupfAnfrageSchema as SchlupfAnfrageSchema_SCHEMA_schlupf_anfrage, SchlupfAntwortSchema as SchlupfAntwortSchema_SCHEMA_schlupf_antwort, VitestLaufSchema as VitestLaufSchema_SCHEMA_vitest_lauf, dauerVon as fn_FUNC_dauer_von, laufUrteil as fn_FUNC_lauf_urteil, schlupfVon as fn_FUNC_measure_test_schlupf } from '../../src/projections/test-schlupf.js';
import { CodeLaneAnfrageSchema as CodeLaneAnfrageSchema_SCHEMA_code_lane_anfrage, TestauswahlAnfrageSchema as TestauswahlAnfrageSchema_SCHEMA_testauswahl_anfrage, TestauswahlBerichtSchema as TestauswahlBerichtSchema_SCHEMA_testauswahl_bericht, planCodeLane as fn_FUNC_plan_code_lane, pruefeTestauswahl as fn_FUNC_testauswahl_pruefen } from '../../src/projections/test-selection-audit.js';
import { GraphTestIngestAnswerSchema as GraphTestIngestAnswerSchema_SCHEMA_test_ingest_answer, GraphTestIngestInputSchema as GraphTestIngestInputSchema_SCHEMA_test_ingest_input, GraphTestReportAnswerSchema as GraphTestReportAnswerSchema_SCHEMA_test_report_answer, GraphTestReportInputSchema as GraphTestReportInputSchema_SCHEMA_test_report_input, bindGraphTestIngest as fn_FUNC_test_ingest, bindGraphTestReport as fn_FUNC_test_report } from '../../src/projections/testreport.js';
import { CodeStandSchema as CodeStandSchema_SCHEMA_codestand, EmitTrajectoryAnfrageSchema as EmitTrajectoryAnfrageSchema_SCHEMA_emit_trajectory_anfrage, UnfedMutationsSchema as UnfedMutationsSchema_SCHEMA_unfed_mutations, codeStateOf as fn_FUNC_codestand, countUnfedMutations as fn_FUNC_emit_trajectory__countUnfedMutations, materializeTrajectory as fn_FUNC_emit_trajectory } from '../../src/projections/trajectory.js';
import { TypbindungEingabeSchema as TypbindungEingabeSchema_SCHEMA_typbindung_eingabe, TypbindungErgebnisSchema as TypbindungErgebnisSchema_SCHEMA_typbindung_ergebnis, TypbindungNichtPruefbar as fn_FUNC_typbindung_nicht_pruefbar, TypbindungNichtPruefbarAnfrageSchema as TypbindungNichtPruefbarAnfrageSchema_SCHEMA_typbindung_nicht_pruefbar_anfrage, TypbindungNichtPruefbarSchema as TypbindungNichtPruefbarSchema_SCHEMA_typbindung_nicht_pruefbar, typbindungen as fn_FUNC_erzeuge_typbindung } from '../../src/projections/typbindung.js';
import { TestErgebnisAnfrageSchema as TestErgebnisAnfrageSchema_SCHEMA_testergebnis_anfrage, TestErgebnisSchema as TestErgebnisSchema_SCHEMA_testergebnis, VitestBerichtTextSchema as VitestBerichtTextSchema_SCHEMA_vitest_bericht_text, VitestDateienSchema as VitestDateienSchema_SCHEMA_vitest_dateien, leseVitestBericht as fn_FUNC_lese_vitest_bericht, resultOf as fn_FUNC_testergebnis } from '../../src/projections/verification-report.js';
import { VerlaufAmRepoEingabeSchema as VerlaufAmRepoEingabeSchema_SCHEMA_verlauf_request, VerlaufFuerRepoAnfrageSchema as VerlaufFuerRepoAnfrageSchema_SCHEMA_verlauf_ohne_host_anfrage, verlaufAmRepo as fn_FUNC_stand_verlauf, verlaufFuerRepo as fn_FUNC_verlauf_ohne_host } from '../../src/projections/verlauf-repo.js';
import { VerlaufSchema as VerlaufSchema_SCHEMA_verlauf } from '../../src/projections/verlauf.js';
import { VertragstestAnfrageSchema as VertragstestAnfrageSchema_SCHEMA_vertragstest_anfrage, VertragstestBerichtSchema as VertragstestBerichtSchema_SCHEMA_vertragstest_bericht, erzeugeVertragstests as fn_FUNC_erzeuge_vertragstests } from '../../src/projections/vertragstest.js';
import { VorgabenAnfrageSchema as VorgabenAnfrageSchema_SCHEMA_vorgaben_anfrage, VorgabenErgebnisSchema as VorgabenErgebnisSchema_SCHEMA_vorgaben_ergebnis, pruefeVorgaben as fn_FUNC_vorgaben_pruefen } from '../../src/projections/vorgaben.js';
import { AuditStatsSchema as AuditStatsSchema_SCHEMA_audit_stats } from '../../src/surface/audit-stats.js';
import { AuditStatsInputSchema as AuditStatsInputSchema_SCHEMA_audit_stats_input, AuditTrailAnfrageSchema as AuditTrailAnfrageSchema_SCHEMA_audit_trail_anfrage, AuditTrailAntwortSchema as AuditTrailAntwortSchema_SCHEMA_audit_trail_antwort, bindAuditTools as fn_FUNC_audit_stats, projectAuditEntries as fn_FUNC_audit_trail } from '../../src/surface/audit.js';
import { AufrufOhneDatenSchema as AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten } from '../../src/surface/aufruf-ohne-daten-contract.js';
import { main as fn_FUNC_cli_dispatch } from '../../src/surface/cli-dispatch.js';
import { PolicyNachziehenAnfrageSchema as PolicyNachziehenAnfrageSchema_SCHEMA_policy_nachziehen_anfrage, PolicyNachziehenAntwortSchema as PolicyNachziehenAntwortSchema_SCHEMA_policy_nachziehen_antwort, policyNachziehen as fn_FUNC_config_nachziehen } from '../../src/surface/config-nachziehen.js';
import { CreateHarnessAnfrageSchema as CreateHarnessAnfrageSchema_SCHEMA_create_harness_anfrage, createHarness as fn_FUNC_create_harness } from '../../src/surface/create-harness.js';
import { RegisterEmittersAnfrageSchema as RegisterEmittersAnfrageSchema_SCHEMA_register_emitters_anfrage, TypeOfDeletedAnfrageSchema as TypeOfDeletedAnfrageSchema_SCHEMA_type_of_deleted_anfrage, TypeOfDeletedAntwortSchema as TypeOfDeletedAntwortSchema_SCHEMA_type_of_deleted_antwort, UpdateHookAnfrageSchema as UpdateHookAnfrageSchema_SCHEMA_update_hook_anfrage, UpdateHookAntwortSchema as UpdateHookAntwortSchema_SCHEMA_update_hook_antwort, makeUpdateEventHook as fn_FUNC_emit_update_event, registerEmitters as fn_FUNC_emit_update_event__registerEmitters, typeOfDeleted as fn_FUNC_type_of_deleted } from '../../src/surface/emit.js';
import { LebendeSitzungenSchema as LebendeSitzungenSchema_SCHEMA_lebende_sitzungen, ProzessImRepoAnfrageSchema as ProzessImRepoAnfrageSchema_SCHEMA_prozess_im_repo_anfrage, VermerkterViewerSchema as VermerkterViewerSchema_SCHEMA_vermerkter_viewer, ViewerAdresseSchema as ViewerAdresseSchema_SCHEMA_viewer_adresse, forgetViewer as fn_FUNC_vermerkter_viewer__forgetViewer, liveSessions as fn_FUNC_gve_sessions, registerSession as fn_FUNC_gve_sessions__registerSession, rememberViewer as fn_FUNC_vermerkter_viewer__rememberViewer, rememberedViewerPid as fn_FUNC_vermerkter_viewer, unregisterSession as fn_FUNC_gve_sessions__unregisterSession, viewerAdresse as fn_FUNC_viewer_adresse } from '../../src/surface/gve-sessions.js';
import { AttachGveAnfrageSchema as AttachGveAnfrageSchema_SCHEMA_attach_gve_anfrage, GveSuperviseAntwortSchema as GveSuperviseAntwortSchema_SCHEMA_gve_supervise_antwort, ViewerProbeAnfrageSchema as ViewerProbeAnfrageSchema_SCHEMA_viewer_probe_anfrage, ViewerProbeAntwortSchema as ViewerProbeAntwortSchema_SCHEMA_viewer_probe_antwort, attachGve as fn_FUNC_gve_supervise, viewerProbe as fn_FUNC_viewer_probe } from '../../src/surface/gve.js';
import { HealthPayloadSchema as HealthPayloadSchema_SCHEMA_health_report } from '../../src/surface/health.js';
import { HostSocketAnfrageSchema as HostSocketAnfrageSchema_SCHEMA_host_socket_anfrage, HostSocketAntwortSchema as HostSocketAntwortSchema_SCHEMA_host_socket_antwort, ProxyBauAnfrageSchema as ProxyBauAnfrageSchema_SCHEMA_proxy_bau_anfrage, ProxyRufAnfrageSchema as ProxyRufAnfrageSchema_SCHEMA_proxy_ruf_anfrage, ProxyRufAntwortSchema as ProxyRufAntwortSchema_SCHEMA_proxy_ruf_antwort, buildProxyRegistry as fn_FUNC_host_proxy, dispatch as fn_FUNC_host_proxy__dispatch, startHostSocket as fn_FUNC_host_socket } from '../../src/surface/host-shim.js';
import { HealthAnfrageSchema as HealthAnfrageSchema_SCHEMA_health_anfrage, HostBridge as fn_FUNC_serve_sse, HostBridge as traeger_FUNC_broadcast_diff, ServeSseAnfrageSchema as ServeSseAnfrageSchema_SCHEMA_serve_sse_anfrage, ServeSseAntwortSchema as ServeSseAntwortSchema_SCHEMA_serve_sse_antwort, health as fn_FUNC_health_endpoint, serveHost as fn_FUNC_serve_sse__serveHost } from '../../src/surface/host.js';
import { ImportCodeAnfrageSchema as ImportCodeAnfrageSchema_SCHEMA_import_code_anfrage, ImportCodeSummarySchema as ImportCodeSummarySchema_SCHEMA_import_summary, executeImportCode as fn_FUNC_import_code_verb } from '../../src/surface/import-code-verb.js';
import { ImportDocStructureInputSchema as ImportDocStructureInputSchema_SCHEMA_import_doc_structure_input, ImportDocStructureResultSchema as ImportDocStructureResultSchema_SCHEMA_import_doc_structure_result, bindImportDocTools as fn_FUNC_graph_import_doc_structure } from '../../src/surface/import-doc-tool.js';
import { InitAnfrageSchema as InitAnfrageSchema_SCHEMA_init_anfrage, InitReportSchema as InitReportSchema_SCHEMA_init_report, executeInit as fn_FUNC_init_verb } from '../../src/surface/init-verb.js';
import { BuildMcpServerAnfrageSchema as BuildMcpServerAnfrageSchema_SCHEMA_build_mcp_server_anfrage, McpServerSchema as McpServerSchema_SCHEMA_mcp_server, MitgliedsnameSchema as MitgliedsnameSchema_SCHEMA_mitgliedsname, ServeStdioAnfrageSchema as ServeStdioAnfrageSchema_SCHEMA_serve_stdio_anfrage, buildMcpServer as fn_FUNC_eingebetteter_server, deriveMemberName as fn_FUNC_mitgliedsname, serveStdio as fn_FUNC_serve_stdio } from '../../src/surface/mcp-server.js';
import { BindToolsAnfrageSchema as BindToolsAnfrageSchema_SCHEMA_bind_tools_anfrage, bindToolsToHarness as fn_FUNC_bind_tools } from '../../src/surface/mcp-tools.js';
import { MeasuredSchema as MeasuredSchema_SCHEMA_messaufbau, OpenMeasuredOptionsSchema as OpenMeasuredOptionsSchema_SCHEMA_messaufbau_anfrage, openMeasured as fn_FUNC_messaufbau } from '../../src/surface/measured.js';
import { MitHarnessAnfrageSchema as MitHarnessAnfrageSchema_SCHEMA_mit_harness_anfrage, mitHarness as fn_FUNC_mit_harness } from '../../src/surface/mit-harness.js';
import { GraphMutateAnswerSchema as GraphMutateAnswerSchema_SCHEMA_mutate_answer } from '../../src/surface/mutate-answer.js';
import { OwnKuzuAntwortSchema as OwnKuzuAntwortSchema_SCHEMA_own_kuzu_antwort, OwnKuzuOptionsSchema as OwnKuzuOptionsSchema_SCHEMA_own_kuzu_options, ownKuzu as fn_FUNC_own_kuzu_host } from '../../src/surface/own-kuzu.js';
import { RahmenBerichtSchema as RahmenBerichtSchema_SCHEMA_rahmen_bericht, RahmenOptionenSchema as RahmenOptionenSchema_SCHEMA_rahmen_optionen, executeRahmen as fn_FUNC_rahmen_verb } from '../../src/surface/rahmen-verb.js';
import { GraphContextAnswerSchema as GraphContextAnswerSchema_SCHEMA_graph_context_antwort, GraphContextInputSchema as GraphContextInputSchema_SCHEMA_context_input, GraphElementsAnswerSchema as GraphElementsAnswerSchema_SCHEMA_graph_elements_antwort, GraphElementsInputSchema as GraphElementsInputSchema_SCHEMA_elements_input, GraphExpandAnswerSchema as GraphExpandAnswerSchema_SCHEMA_graph_expand_antwort, GraphExpandInputSchema as GraphExpandInputSchema_SCHEMA_expand_input, GraphGetEdgesAnswerSchema as GraphGetEdgesAnswerSchema_SCHEMA_graph_get_edges_antwort, GraphGetEdgesInputSchema as GraphGetEdgesInputSchema_SCHEMA_get_edges_input, GraphGetNodeAnswerSchema as GraphGetNodeAnswerSchema_SCHEMA_get_node_answer, GraphGetNodeInputSchema as GraphGetNodeInputSchema_SCHEMA_get_node_input, GraphImpactAnswerSchema as GraphImpactAnswerSchema_SCHEMA_graph_impact_antwort, GraphImpactInputSchema as GraphImpactInputSchema_SCHEMA_impact_input, JobScheibeAnfrageSchema as JobScheibeAnfrageSchema_SCHEMA_job_scheibe_anfrage, JobScheibeSchema as JobScheibeSchema_SCHEMA_job_scheibe, bindReadTools as fn_FUNC_read_tools__graph_context, bindReadTools as fn_FUNC_read_tools__graph_elements, bindReadTools as fn_FUNC_read_tools__graph_expand, bindReadTools as fn_FUNC_read_tools__graph_get_edges, bindReadTools as fn_FUNC_read_tools__graph_get_node, bindReadTools as fn_FUNC_read_tools__graph_impact, buildJobSlice as fn_FUNC_job_scheibe } from '../../src/surface/read.js';
import { RenderAnfrageSchema as RenderAnfrageSchema_SCHEMA_render_anfrage, RenderSummarySchema as RenderSummarySchema_SCHEMA_render_summary, executeRender as fn_FUNC_render_verb } from '../../src/surface/render-verb.js';
import { RewindAnfrageSchema as RewindAnfrageSchema_SCHEMA_rewind_anfrage, RewindError as fn_FUNC_rewind_error, RewindErrorAnfrageSchema as RewindErrorAnfrageSchema_SCHEMA_rewind_error_anfrage, RewindErrorSchema as RewindErrorSchema_SCHEMA_rewind_error, RewindSummarySchema as RewindSummarySchema_SCHEMA_rewind_summary, executeRewind as fn_FUNC_rewind } from '../../src/surface/rewind.js';
import { guardrailsContent as fn_FUNC_guardrails_content } from '../../src/surface/scaffold-docs.js';
import { InstallResultSchema as InstallResultSchema_SCHEMA_install_result, McpEintragSchema as McpEintragSchema_SCHEMA_mcp_eintrag, ScaffoldAnfrageSchema as ScaffoldAnfrageSchema_SCHEMA_scaffold_anfrage, leseMcpEintrag as fn_FUNC_harness_cli__leseMcpEintrag, scaffold as fn_FUNC_harness_cli } from '../../src/surface/scaffold.js';
import { CliWerkzeugeSchema as CliWerkzeugeSchema_SCHEMA_cli_werkzeuge, ServiceVerbAnfrageSchema as ServiceVerbAnfrageSchema_SCHEMA_service_verb_anfrage, ServiceVerbAntwortSchema as ServiceVerbAntwortSchema_SCHEMA_service_verb_antwort, cliWerkzeuge as fn_FUNC_service_verbs__cliWerkzeuge, executeServiceVerb as fn_FUNC_service_verbs } from '../../src/surface/service-verbs.js';
import { SessionLifecycle as fn_FUNC_session_shutdown, SessionLifecycleAnfrageSchema as SessionLifecycleAnfrageSchema_SCHEMA_session_lifecycle_anfrage, SessionLifecycleHandle as SessionLifecycleHandle_SCHEMA_session_lifecycle } from '../../src/surface/session-lifecycle.js';
import { SkillSyncResultSchema as SkillSyncResultSchema_SCHEMA_skill_sync_result, SyncSkillsAnfrageSchema as SyncSkillsAnfrageSchema_SCHEMA_sync_skills_anfrage, syncSkills as fn_FUNC_sync_skills } from '../../src/surface/skill-sync.js';
import { CollectStatusAnfrageSchema as CollectStatusAnfrageSchema_SCHEMA_collect_status_anfrage, HostAlterAnfrageSchema as HostAlterAnfrageSchema_SCHEMA_host_alter_anfrage, HostAlterSchema as HostAlterSchema_SCHEMA_host_alter, RepoStatusSchema as RepoStatusSchema_SCHEMA_repo_status, collectStatus as fn_FUNC_collect_status, judgeBootDrift as fn_FUNC_host_alter } from '../../src/surface/status.js';
import { ImportSysmlOptionenSchema as ImportSysmlOptionenSchema_SCHEMA_import_sysml_optionen, ImportSysmlSummarySchema as ImportSysmlSummarySchema_SCHEMA_import_sysml_summary, RenderSysmlOptionenSchema as RenderSysmlOptionenSchema_SCHEMA_render_sysml_optionen, RenderSysmlSummarySchema as RenderSysmlSummarySchema_SCHEMA_render_sysml_summary, executeImportSysml as fn_FUNC_import_sysml_verb, executeRenderSysml as fn_FUNC_render_sysml_verb } from '../../src/surface/sysml-verbs.js';
import { CreateToolContextAnfrageSchema as CreateToolContextAnfrageSchema_SCHEMA_create_tool_context_anfrage, RecordAuditAnfrageSchema as RecordAuditAnfrageSchema_SCHEMA_record_audit_anfrage, ToolContext as ToolContext_SCHEMA_tool_context, WriteSlotAnfrageSchema as WriteSlotAnfrageSchema_SCHEMA_write_slot_anfrage, WriteSlotAntwortSchema as WriteSlotAntwortSchema_SCHEMA_write_slot_antwort } from '../../src/surface/tool-context-contract.js';
import { EignerProzessSchema as EignerProzessSchema_SCHEMA_eigner_prozess, EignerProzessStartSchema as EignerProzessStartSchema_SCHEMA_eigner_start, FremdaufrufSchrittSchema as FremdaufrufSchrittSchema_SCHEMA_fremdaufruf_schritt, FremdaufrufTiefeSchema as FremdaufrufTiefeSchema_SCHEMA_fremdaufruf_tiefe, createToolContext as fn_FUNC_tool_context, fremdaufruf as fn_FUNC_fremdaufruf, resolveOwnerPid as fn_FUNC_sitzungsprozess } from '../../src/surface/tool-context.js';
import { TypbindungOptionenSchema as TypbindungOptionenSchema_SCHEMA_typbindung_optionen, executeTypbindung as fn_FUNC_typbindung_verb } from '../../src/surface/typbindung-verb.js';
import { UpgradeAnfrageSchema as UpgradeAnfrageSchema_SCHEMA_upgrade_anfrage, UpgradeReportSchema as UpgradeReportSchema_SCHEMA_upgrade_report, executeUpgrade as fn_FUNC_upgrade } from '../../src/surface/upgrade.js';
import { VertragstestVerbAnfrageSchema as VertragstestVerbAnfrageSchema_SCHEMA_vertragstest_verb_anfrage, executeVertragstest as fn_FUNC_vertragstest_verb } from '../../src/surface/vertragstest-verb.js';
import { VorgabenBerichtSchema as VorgabenBerichtSchema_SCHEMA_vorgaben_bericht, VorgabenLaufAnfrageSchema as VorgabenLaufAnfrageSchema_SCHEMA_vorgaben_lauf_anfrage, vorgabenAmRepo as fn_FUNC_vorgaben_holen } from '../../src/surface/vorgaben-verb.js';
import { GraphMergeAnswerSchema as GraphMergeAnswerSchema_SCHEMA_graph_merge_antwort, GraphMergeInputSchema as GraphMergeInputSchema_SCHEMA_graph_merge_anfrage, GraphMutateAnfrageSchema as GraphMutateAnfrageSchema_SCHEMA_graph_mutate_anfrage, GraphReseedAnswerSchema as GraphReseedAnswerSchema_SCHEMA_graph_reseed_antwort, GraphReseedInputSchema as GraphReseedInputSchema_SCHEMA_reseed_input, bindWriteTools as fn_FUNC_graph_merge_tool, bindWriteTools as fn_FUNC_graph_reseed_tool, mutiereAmGate as fn_FUNC_graph_mutate_tool } from '../../src/surface/write.js';
import { LiveUpdateEventSchema as LiveUpdateEventSchema_SCHEMA_update_event, MutateResultSchema as MutateResultSchema_SCHEMA_mutate_result, RuleViolationsSchema as RuleViolationsSchema_SCHEMA_regelbefunde } from '@sigloch/contracts/harness';
import { ChainMetrics as ChainMetrics_SCHEMA_chain_metrics, CodeFactsSchema as CodeFactsSchema_SCHEMA_code_facts, FunctionCriticalityList as FunctionCriticalityList_SCHEMA_function_criticality, ModuleMetricsList as ModuleMetricsList_SCHEMA_module_metrics, OntologyGraph as OntologyGraph_SCHEMA_ontology_graph, chainMetrics as fn_FUNC_chain_metrics, functionCriticality as fn_FUNC_function_criticality, moduleMetrics as fn_FUNC_module_metrics } from '@sigloch/contracts/se';
import { AuditEntrySchema as AuditEntrySchema_SCHEMA_audit_record, GraphSchema as GraphSchema_SCHEMA_store_graph, ImpactSliceSchema as ImpactSliceSchema_SCHEMA_impact_slice, SichtAufgeloestSchema as SichtAufgeloestSchema_SCHEMA_sicht_aufgeloest, SichtAusschnitteSchema as SichtAusschnitteSchema_SCHEMA_sicht_ausschnitt, SichtBefundSchema as SichtBefundSchema_SCHEMA_sicht_befund, SichtBildSchema as SichtBildSchema_SCHEMA_sicht_bild, SichtRueckmeldungSchema as SichtRueckmeldungSchema_SCHEMA_sicht_rueckmeldung, sichtAusschnitt as fn_FUNC_sicht_ausschnitt, sichtUnterschied as fn_FUNC_sicht_unterschied } from '@sigloch/graph-api-core';
import { ReadinessMarksSchema as ReadinessMarksSchema_SCHEMA_completeness, ReadinessReportSchema as ReadinessReportSchema_SCHEMA_readiness_report, ShimRequestSchema as ShimRequestSchema_SCHEMA_shim_request, ShimResponseSchema as ShimResponseSchema_SCHEMA_shim_response, computeMarks as fn_FUNC_score_completeness } from '@sigloch/graphcode-client';

type Schluessel<M> = M extends unknown ? keyof M : never;
type Feld<M, K> = M extends unknown ? (K extends keyof M ? M[K] : never) : never;
type Passend<A, M> = M extends unknown ? (A extends M ? M : never) : never;
type Element<M> = M extends readonly (infer E)[] ? E : never;
/** Die Namen der Felder von A, die M nicht kennt, in jeder Tiefe bis 6. */
type Fremd<A, M, T extends 0[] = []> = unknown extends M ? never : T["length"] extends 6 ? never
  : A extends readonly (infer E)[] ? Fremd<E, Element<M>, [...T, 0]>
  : A extends (...a: never[]) => unknown ? never
  : A extends object ? FremdIn<A, [Passend<A, M>] extends [never] ? Extract<M, object> : Passend<A, M>, T>
  : never;
type FremdIn<A, M, T extends 0[]> = string extends keyof A ? Fremd<A[keyof A], Feld<M, string>, [...T, 0]>
  : { [K in keyof A]-?: [NonNullable<A[K]>] extends [never] ? never : K extends Schluessel<M> ? Fremd<NonNullable<A[K]>, NonNullable<Feld<M, K>>, [...T, 0]> : K }[keyof A];
type OhneFremde<A, M> = [Fremd<A, M>] extends [never] ? true : { unbekannteFelder: Fremd<A, M> };
type Gleich<W, M> = [W] extends [M] ? [M] extends [W] ? OhneFremde<W, M> & OhneFremde<M, W> : { demWerkzeugFehlt: M } : { demVertragFehlt: W };

// FUNC-abnehmbare-regeln — src/kernel/measure/focus-set.ts#abnehmbareRegeln
export const _FUNC_abnehmbare_regeln: () => (z.infer<typeof AbnehmbareRegelnSchema_SCHEMA_abnehmbare_regeln>) | Promise<z.infer<typeof AbnehmbareRegelnSchema_SCHEMA_abnehmbare_regeln>> = fn_FUNC_abnehmbare_regeln;
// FUNC-apply-reseed — src/kernel/harness-import.ts#applyReseed
export const _FUNC_apply_reseed: (p1: z.infer<typeof ApplyReseedAnfrageSchema_SCHEMA_apply_reseed_anfrage>) => (z.infer<typeof ImportResultSchema_SCHEMA_import_result>) | Promise<z.infer<typeof ImportResultSchema_SCHEMA_import_result>> = fn_FUNC_apply_reseed;
// FUNC-arbeitsbereich — src/kernel/workspace.ts#arbeitsbereich
export const _FUNC_arbeitsbereich: () => (z.infer<typeof ArbeitsbereichSchema_SCHEMA_arbeitsbereich>) | Promise<z.infer<typeof ArbeitsbereichSchema_SCHEMA_arbeitsbereich>> = fn_FUNC_arbeitsbereich;
// FUNC-arbeitsmenge-ableiten — src/kernel/measure/working-set.ts#arbeitsmengeAusAudit
export const _FUNC_arbeitsmenge_ableiten: (p1: z.infer<typeof ArbeitsmengeAusAuditAnfrageSchema_SCHEMA_arbeitsmenge_aus_audit_anfrage>) => (z.infer<typeof ArbeitsmengeSchema_SCHEMA_work_set>) | Promise<z.infer<typeof ArbeitsmengeSchema_SCHEMA_work_set>> = fn_FUNC_arbeitsmenge_ableiten;
// FUNC-arbeitsmenge-erweitern — src/kernel/measure/working-set.ts#mitGetragenenReq
export const _FUNC_arbeitsmenge_erweitern: (p1: z.infer<typeof MitGetragenenReqAnfrageSchema_SCHEMA_mit_getragenen_req_anfrage>) => (z.infer<typeof ArbeitsmengeSchema_SCHEMA_work_set>) | Promise<z.infer<typeof ArbeitsmengeSchema_SCHEMA_work_set>> = fn_FUNC_arbeitsmenge_erweitern;
// FUNC-arbeitsmenge-schneiden — src/kernel/measure/working-set.ts#schneide
export const _FUNC_arbeitsmenge_schneiden: (p1: z.infer<typeof SchnittAnfrageSchema_SCHEMA_schnitt_anfrage>) => (z.infer<typeof SchnittAntwortSchema_SCHEMA_schnitt_antwort>) | Promise<z.infer<typeof SchnittAntwortSchema_SCHEMA_schnitt_antwort>> = fn_FUNC_arbeitsmenge_schneiden;
// FUNC-audit-stats — src/surface/audit.ts#audit_stats
declare const werkzeug_FUNC_audit_stats: ReturnType<typeof fn_FUNC_audit_stats>['audit_stats'];
export const _FUNC_audit_stats__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_audit_stats)['inputSchema']>, z.output<typeof AuditStatsInputSchema_SCHEMA_audit_stats_input>> = true;
export const _FUNC_audit_stats__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_audit_stats)['handler']>>) => (z.infer<typeof AuditStatsSchema_SCHEMA_audit_stats>) = (p1) => p1;
export const _FUNC_audit_stats__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_audit_stats)['handler']>>, z.infer<typeof AuditStatsSchema_SCHEMA_audit_stats>> = true;
// FUNC-audit-trail — src/surface/audit.ts#projectAuditEntries
export const _FUNC_audit_trail: (p1: z.infer<typeof AuditTrailAnfrageSchema_SCHEMA_audit_trail_anfrage>) => (z.infer<typeof AuditTrailAntwortSchema_SCHEMA_audit_trail_antwort>) | Promise<z.infer<typeof AuditTrailAntwortSchema_SCHEMA_audit_trail_antwort>> = fn_FUNC_audit_trail;
// FUNC-aufrufbereich — src/kernel/call-edges.ts#readCallScope
export const _FUNC_aufrufbereich: (p1: z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) => (z.infer<typeof AufrufbereichSchema_SCHEMA_aufrufbereich>) | Promise<z.infer<typeof AufrufbereichSchema_SCHEMA_aufrufbereich>> = fn_FUNC_aufrufbereich;
// FUNC-ausgelassene-regeln — src/kernel/evaluation.ts#ausgelasseneRegeln
export const _FUNC_ausgelassene_regeln: (p1: z.infer<typeof AusgelasseneRegelnAnfrageSchema_SCHEMA_ausgelassene_regeln_anfrage>) => (z.infer<typeof AusgelasseneRegelnAntwortSchema_SCHEMA_ausgelassene_regeln_antwort>) | Promise<z.infer<typeof AusgelasseneRegelnAntwortSchema_SCHEMA_ausgelassene_regeln_antwort>> = fn_FUNC_ausgelassene_regeln;
// FUNC-authoring-guide — src/projections/report-help.ts#bindGraphAuthoringGuide
declare const werkzeug_FUNC_authoring_guide: ReturnType<typeof fn_FUNC_authoring_guide>;
export const _FUNC_authoring_guide__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_authoring_guide)['inputSchema']>, z.output<typeof GraphAuthoringGuideInputSchema_SCHEMA_authoring_guide_input>> = true;
export const _FUNC_authoring_guide__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_authoring_guide)['handler']>>) => (z.infer<typeof GraphAuthoringGuideAnswerSchema_SCHEMA_authoring_guide_antwort>) = (p1) => p1;
export const _FUNC_authoring_guide__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_authoring_guide)['handler']>>, z.infer<typeof GraphAuthoringGuideAnswerSchema_SCHEMA_authoring_guide_antwort>> = true;
// FUNC-auto-export — src/projections/auto-export.ts#registerAutoExport
export const _FUNC_auto_export: (p1: z.infer<typeof AutoExportAnfrageSchema_SCHEMA_auto_export_anfrage>) => (z.infer<typeof AutoExportHandleSchema_SCHEMA_auto_export_handle>) | Promise<z.infer<typeof AutoExportHandleSchema_SCHEMA_auto_export_handle>> = fn_FUNC_auto_export;
// FUNC-auto-export — src/projections/auto-export.ts#flush
declare const op_FUNC_auto_export__flush: NonNullable<Awaited<ReturnType<typeof fn_FUNC_auto_export>>>['flush'];
export const _FUNC_auto_export__flush: (p1: z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>) => (void) | Promise<void> = op_FUNC_auto_export__flush;
// FUNC-auto-export — src/projections/auto-export.ts#onMutate
declare const op_FUNC_auto_export__onMutate: NonNullable<Awaited<ReturnType<typeof fn_FUNC_auto_export>>>['onMutate'];
export const _FUNC_auto_export__onMutate: (p1: z.infer<typeof MutateResultSchema_SCHEMA_mutate_result>) => (void) | Promise<void> = op_FUNC_auto_export__onMutate;
// FUNC-auto-export-flush — src/projections/auto-export.ts#flush
declare const fn_FUNC_auto_export_flush: traeger_FUNC_auto_export_flush['flush'];
export const _FUNC_auto_export_flush: (p1: z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>) => (void) | Promise<void> = fn_FUNC_auto_export_flush;
// FUNC-befund-einordnen — src/kernel/measure/focus-set.ts#befundEinordnen
export const _FUNC_befund_einordnen: (p1: z.infer<typeof BefundEinordnenAnfrageSchema_SCHEMA_befund_einordnen_anfrage>) => (z.infer<typeof BefundEinordnungSchema_SCHEMA_befund_einordnung>) | Promise<z.infer<typeof BefundEinordnungSchema_SCHEMA_befund_einordnung>> = fn_FUNC_befund_einordnen;
// FUNC-bind-tools — src/surface/mcp-tools.ts#bindToolsToHarness
export const _FUNC_bind_tools: (p1: z.infer<typeof BindToolsAnfrageSchema_SCHEMA_bind_tools_anfrage>) => (z.infer<typeof MCPToolRegistrySchema_SCHEMA_mcp_tool_registry>) | Promise<z.infer<typeof MCPToolRegistrySchema_SCHEMA_mcp_tool_registry>> = fn_FUNC_bind_tools;
// FUNC-boot-stempel — src/kernel/build-stamp.ts#bootStempel
export const _FUNC_boot_stempel: (p1: z.infer<typeof PaketStandSchema_SCHEMA_paketstand>) => (z.infer<typeof BootStempelSchema_SCHEMA_boot_stempel>) | Promise<z.infer<typeof BootStempelSchema_SCHEMA_boot_stempel>> = fn_FUNC_boot_stempel;
// FUNC-broadcast-diff — src/surface/host.ts#broadcast
declare const fn_FUNC_broadcast_diff: InstanceType<typeof traeger_FUNC_broadcast_diff>['broadcast'];
export const _FUNC_broadcast_diff: (p1: z.infer<typeof LiveUpdateEventSchema_SCHEMA_update_event>) => (void) | Promise<void> = fn_FUNC_broadcast_diff;
// FUNC-chain-metrics — packages/contracts/src/se/chain-metrics.ts#chainMetrics
export const _FUNC_chain_metrics: (p1: z.infer<typeof OntologyGraph_SCHEMA_ontology_graph>) => (z.infer<typeof ChainMetrics_SCHEMA_chain_metrics>) | Promise<z.infer<typeof ChainMetrics_SCHEMA_chain_metrics>> = fn_FUNC_chain_metrics;
// FUNC-check-code-conformance — src/kernel/conformance.ts#conformanceEvaluation
export const _FUNC_check_code_conformance: (p1: z.infer<typeof KonformanzAnfrageSchema_SCHEMA_konformanz_anfrage>) => (z.infer<typeof KonformanzAntwortSchema_SCHEMA_konformanz_antwort>) | Promise<z.infer<typeof KonformanzAntwortSchema_SCHEMA_konformanz_antwort>> = fn_FUNC_check_code_conformance;
// FUNC-claim-store-lock — src/kernel/store-lock.ts#StoreLock
export const _FUNC_claim_store_lock: new (p1: z.infer<typeof StoreLockAnfrageSchema_SCHEMA_store_lock_anfrage>) => (void) = fn_FUNC_claim_store_lock;
// FUNC-claim-store-lock — src/kernel/store-lock.ts#acquire
declare const op_FUNC_claim_store_lock__acquire: InstanceType<typeof fn_FUNC_claim_store_lock>['acquire'];
export const _FUNC_claim_store_lock__acquire: (p1: z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>) => (z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>) | Promise<z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>> = op_FUNC_claim_store_lock__acquire;
// FUNC-claim-store-lock — src/kernel/store-lock.ts#lockVorhanden
export const _FUNC_claim_store_lock__lockVorhanden: (p1: z.infer<typeof SperrbesitzerAnfrageSchema_SCHEMA_sperrbesitzer_anfrage>) => (z.infer<typeof LockVorhandenSchema_SCHEMA_lock_vorhanden>) | Promise<z.infer<typeof LockVorhandenSchema_SCHEMA_lock_vorhanden>> = fn_FUNC_claim_store_lock__lockVorhanden;
// FUNC-claim-store-lock — src/kernel/store-lock.ts#readLockOwner
export const _FUNC_claim_store_lock__readLockOwner: (p1: z.infer<typeof SperrbesitzerAnfrageSchema_SCHEMA_sperrbesitzer_anfrage>) => (z.infer<typeof SperrbesitzerSchema_SCHEMA_sperrbesitzer>) | Promise<z.infer<typeof SperrbesitzerSchema_SCHEMA_sperrbesitzer>> = fn_FUNC_claim_store_lock__readLockOwner;
// FUNC-claim-store-lock — src/kernel/store-lock.ts#release
declare const op_FUNC_claim_store_lock__release: InstanceType<typeof fn_FUNC_claim_store_lock>['release'];
export const _FUNC_claim_store_lock__release: (p1: z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>) => (void) | Promise<void> = op_FUNC_claim_store_lock__release;
// FUNC-cli-dispatch — src/surface/cli-dispatch.ts#main
export const _FUNC_cli_dispatch: () => (void) | Promise<void> = fn_FUNC_cli_dispatch;
// FUNC-code-urteil — src/projections/kongruenz.ts#codeVerdict
export const _FUNC_code_urteil: (p1: z.infer<typeof CodeUrteilAnfrageSchema_SCHEMA_code_urteil_anfrage>) => (z.infer<typeof CodeVerdictSchema_SCHEMA_code_urteil>) | Promise<z.infer<typeof CodeVerdictSchema_SCHEMA_code_urteil>> = fn_FUNC_code_urteil;
// FUNC-codestand — src/projections/trajectory.ts#codeStateOf
export const _FUNC_codestand: (p1: z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) => (z.infer<typeof CodeStandSchema_SCHEMA_codestand>) | Promise<z.infer<typeof CodeStandSchema_SCHEMA_codestand>> = fn_FUNC_codestand;
// FUNC-collect-status — src/surface/status.ts#collectStatus
export const _FUNC_collect_status: (p1: z.infer<typeof CollectStatusAnfrageSchema_SCHEMA_collect_status_anfrage>) => (z.infer<typeof RepoStatusSchema_SCHEMA_repo_status>) | Promise<z.infer<typeof RepoStatusSchema_SCHEMA_repo_status>> = fn_FUNC_collect_status;
// FUNC-compute-readiness — src/kernel/evaluation.ts#readinessOf
export const _FUNC_compute_readiness: (p1: z.infer<typeof EvaluationSchema_SCHEMA_evaluation>) => (z.infer<typeof ReadinessReportSchema_SCHEMA_readiness_report>) | Promise<z.infer<typeof ReadinessReportSchema_SCHEMA_readiness_report>> = fn_FUNC_compute_readiness;
// FUNC-compute-steering-delta — src/kernel/measure/steering-snapshot.ts#computeSteeringDelta
export const _FUNC_compute_steering_delta: (p1: z.infer<typeof ComputeSteeringDeltaAnfrageSchema_SCHEMA_compute_steering_delta_anfrage>) => (z.infer<typeof SteeringDelta_SCHEMA_steering_delta>) | Promise<z.infer<typeof SteeringDelta_SCHEMA_steering_delta>> = fn_FUNC_compute_steering_delta;
// FUNC-config-datei — src/kernel/config.ts#lese
declare const op_FUNC_config_datei__lese: InstanceType<typeof fn_FUNC_config_datei>['lese'];
export const _FUNC_config_datei__lese: (p1: z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) => (z.infer<typeof DateiTextSchema_SCHEMA_datei_text>) | Promise<z.infer<typeof DateiTextSchema_SCHEMA_datei_text>> = op_FUNC_config_datei__lese;
// FUNC-config-datei — src/kernel/config.ts#schreibe
declare const op_FUNC_config_datei__schreibe: InstanceType<typeof fn_FUNC_config_datei>['schreibe'];
export const _FUNC_config_datei__schreibe: (p1: z.infer<typeof SchreibeConfigAnfrageSchema_SCHEMA_schreibe_config_anfrage>) => (void) | Promise<void> = op_FUNC_config_datei__schreibe;
// FUNC-config-error — src/kernel/config.ts#ConfigError
export const _FUNC_config_error: new (p1: z.infer<typeof ConfigErrorAnfrageSchema_SCHEMA_config_error_anfrage>) => (z.infer<typeof ConfigErrorSchema_SCHEMA_config_error>) = fn_FUNC_config_error;
// FUNC-config-nachziehen — src/surface/config-nachziehen.ts#policyNachziehen
export const _FUNC_config_nachziehen: (p1: z.infer<typeof PolicyNachziehenAnfrageSchema_SCHEMA_policy_nachziehen_anfrage>) => (z.infer<typeof PolicyNachziehenAntwortSchema_SCHEMA_policy_nachziehen_antwort>) | Promise<z.infer<typeof PolicyNachziehenAntwortSchema_SCHEMA_policy_nachziehen_antwort>> = fn_FUNC_config_nachziehen;
// FUNC-cr-groups — src/loop/se-plan.ts#crGroups
export const _FUNC_cr_groups: (p1: z.infer<typeof CrGroupsAnfrageSchema_SCHEMA_cr_groups_anfrage>) => (z.infer<typeof CrGroupsSchema_SCHEMA_cr_groups>) | Promise<z.infer<typeof CrGroupsSchema_SCHEMA_cr_groups>> = fn_FUNC_cr_groups;
// FUNC-create-harness — src/surface/create-harness.ts#createHarness
export const _FUNC_create_harness: (p1: z.infer<typeof CreateHarnessAnfrageSchema_SCHEMA_create_harness_anfrage>) => (z.infer<typeof HarnessHandle_SCHEMA_harness_handle>) | Promise<z.infer<typeof HarnessHandle_SCHEMA_harness_handle>> = fn_FUNC_create_harness;
// FUNC-dauer-von — src/projections/test-schlupf.ts#dauerVon
export const _FUNC_dauer_von: (p1: z.infer<typeof DauerAnfrageSchema_SCHEMA_dauer_anfrage>) => (z.infer<typeof DauerSchema_SCHEMA_dauer>) | Promise<z.infer<typeof DauerSchema_SCHEMA_dauer>> = fn_FUNC_dauer_von;
// FUNC-decode — src/kernel/format-e-commands.ts#formatEToCommands
export const _FUNC_decode: (p1: z.infer<typeof DecodeAnfrageSchema_SCHEMA_decode_anfrage>) => (z.infer<typeof DecodeAntwortSchema_SCHEMA_decode_antwort>) | Promise<z.infer<typeof DecodeAntwortSchema_SCHEMA_decode_antwort>> = fn_FUNC_decode;
// FUNC-deduce-tests — src/projections/report.ts#bindGraphTests
declare const werkzeug_FUNC_deduce_tests: ReturnType<typeof fn_FUNC_deduce_tests>;
export const _FUNC_deduce_tests__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_deduce_tests)['inputSchema']>, z.output<typeof GraphTestsInputSchema_SCHEMA_tests_input>> = true;
export const _FUNC_deduce_tests__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_deduce_tests)['handler']>>) => (z.infer<typeof TestSelectionSchema_SCHEMA_test_selection>) = (p1) => p1;
export const _FUNC_deduce_tests__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_deduce_tests)['handler']>>, z.infer<typeof TestSelectionSchema_SCHEMA_test_selection>> = true;
// FUNC-ein-adapter-je-akteur — src/kernel/measure/constraints.ts#einAdapterJeAkteur
export const _FUNC_ein_adapter_je_akteur: (p1: z.infer<typeof EinAdapterJeAkteurAnfrageSchema_SCHEMA_ein_adapter_je_akteur_anfrage>) => (z.infer<typeof AdapterBefund_SCHEMA_adapter_befund>) | Promise<z.infer<typeof AdapterBefund_SCHEMA_adapter_befund>> = fn_FUNC_ein_adapter_je_akteur;
// FUNC-eingaenge-nur-aus — src/kernel/measure/constraints.ts#eingaengeNurAus
export const _FUNC_eingaenge_nur_aus: (p1: z.infer<typeof EingaengeNurAusAnfrageSchema_SCHEMA_eingaenge_nur_aus_anfrage>) => (z.infer<typeof EingangsBefund_SCHEMA_eingangs_befund>) | Promise<z.infer<typeof EingangsBefund_SCHEMA_eingangs_befund>> = fn_FUNC_eingaenge_nur_aus;
// FUNC-eingebetteter-server — src/surface/mcp-server.ts#buildMcpServer
export const _FUNC_eingebetteter_server: (p1: z.infer<typeof BuildMcpServerAnfrageSchema_SCHEMA_build_mcp_server_anfrage>) => (z.infer<typeof McpServerSchema_SCHEMA_mcp_server>) | Promise<z.infer<typeof McpServerSchema_SCHEMA_mcp_server>> = fn_FUNC_eingebetteter_server;
// FUNC-emit-trajectory — src/projections/trajectory.ts#materializeTrajectory
export const _FUNC_emit_trajectory: (p1: z.infer<typeof EmitTrajectoryAnfrageSchema_SCHEMA_emit_trajectory_anfrage>) => (void) | Promise<void> = fn_FUNC_emit_trajectory;
// FUNC-emit-trajectory — src/projections/trajectory.ts#countUnfedMutations
export const _FUNC_emit_trajectory__countUnfedMutations: (p1: z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) => (z.infer<typeof UnfedMutationsSchema_SCHEMA_unfed_mutations>) | Promise<z.infer<typeof UnfedMutationsSchema_SCHEMA_unfed_mutations>> = fn_FUNC_emit_trajectory__countUnfedMutations;
// FUNC-emit-update-event — src/surface/emit.ts#makeUpdateEventHook
export const _FUNC_emit_update_event: (p1: z.infer<typeof UpdateHookAnfrageSchema_SCHEMA_update_hook_anfrage>) => (z.infer<typeof UpdateHookAntwortSchema_SCHEMA_update_hook_antwort>) | Promise<z.infer<typeof UpdateHookAntwortSchema_SCHEMA_update_hook_antwort>> = fn_FUNC_emit_update_event;
// FUNC-emit-update-event — src/surface/emit.ts#registerEmitters
export const _FUNC_emit_update_event__registerEmitters: (p1: z.infer<typeof RegisterEmittersAnfrageSchema_SCHEMA_register_emitters_anfrage>) => (void) | Promise<void> = fn_FUNC_emit_update_event__registerEmitters;
// FUNC-emit-update-event — src/surface/emit.ts#updateEventHook
declare const op_FUNC_emit_update_event__updateEventHook: NonNullable<Awaited<ReturnType<typeof fn_FUNC_emit_update_event>>>;
export const _FUNC_emit_update_event__updateEventHook: (p1: z.infer<typeof HookDataSchema_SCHEMA_hook_data>) => (void) | Promise<void> = op_FUNC_emit_update_event__updateEventHook;
// FUNC-erzeuge-typbindung — src/projections/typbindung.ts#typbindungen
export const _FUNC_erzeuge_typbindung: (p1: z.infer<typeof TypbindungEingabeSchema_SCHEMA_typbindung_eingabe>) => (z.infer<typeof TypbindungErgebnisSchema_SCHEMA_typbindung_ergebnis>) | Promise<z.infer<typeof TypbindungErgebnisSchema_SCHEMA_typbindung_ergebnis>> = fn_FUNC_erzeuge_typbindung;
// FUNC-erzeuge-vertragstests — src/projections/vertragstest.ts#erzeugeVertragstests
export const _FUNC_erzeuge_vertragstests: (p1: z.infer<typeof VertragstestAnfrageSchema_SCHEMA_vertragstest_anfrage>) => (z.infer<typeof VertragstestBerichtSchema_SCHEMA_vertragstest_bericht>) | Promise<z.infer<typeof VertragstestBerichtSchema_SCHEMA_vertragstest_bericht>> = fn_FUNC_erzeuge_vertragstests;
// FUNC-evaluate-all — src/kernel/evaluation.ts#evaluateAll
export const _FUNC_evaluate_all: (p1: z.infer<typeof EvaluateAllAnfrageSchema_SCHEMA_evaluate_all_anfrage>) => (z.infer<typeof EvaluationSchema_SCHEMA_evaluation>) | Promise<z.infer<typeof EvaluationSchema_SCHEMA_evaluation>> = fn_FUNC_evaluate_all;
// FUNC-evaluate-rules — src/kernel/gate.ts#gateViolations
export const _FUNC_evaluate_rules: (p1: z.infer<typeof RegellaufAnfrageSchema_SCHEMA_regellauf_anfrage>) => (z.infer<typeof RegellaufAntwortSchema_SCHEMA_regellauf_antwort>) | Promise<z.infer<typeof RegellaufAntwortSchema_SCHEMA_regellauf_antwort>> = fn_FUNC_evaluate_rules;
// FUNC-export-markdown — src/projections/exporter.ts#exportMarkdown
export const _FUNC_export_markdown: (p1: z.infer<typeof ExportMarkdownAnfrageSchema_SCHEMA_export_markdown_anfrage>) => (z.infer<typeof MarkdownTextSchema_SCHEMA_markdown_text>) | Promise<z.infer<typeof MarkdownTextSchema_SCHEMA_markdown_text>> = fn_FUNC_export_markdown;
// FUNC-export-marke-lesen — src/kernel/export-marker.ts#exportMarke
export const _FUNC_export_marke_lesen: (p1: z.infer<typeof ExportMarkeAnfrageSchema_SCHEMA_export_marke_anfrage>) => (z.infer<typeof ExportMarkeSchema_SCHEMA_export_marke>) | Promise<z.infer<typeof ExportMarkeSchema_SCHEMA_export_marke>> = fn_FUNC_export_marke_lesen;
// FUNC-export-marker — src/kernel/export-marker.ts#setExportPending
export const _FUNC_export_marker: (p1: z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) => (void) | Promise<void> = fn_FUNC_export_marker;
// FUNC-export-marker-clear — src/kernel/export-marker.ts#clearExportPending
export const _FUNC_export_marker_clear: (p1: z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) => (void) | Promise<void> = fn_FUNC_export_marker_clear;
// FUNC-extract-code-facts — src/kernel/conformance.ts#extractCodeFacts
export const _FUNC_extract_code_facts: (p1: z.infer<typeof ExtractCodeFactsAnfrageSchema_SCHEMA_extract_code_facts_anfrage>) => (z.infer<typeof CodeFactsSchema_SCHEMA_code_facts>) | Promise<z.infer<typeof CodeFactsSchema_SCHEMA_code_facts>> = fn_FUNC_extract_code_facts;
// FUNC-extract-mode-machines — src/kernel/mode-machines.ts#extractModeMachines
export const _FUNC_extract_mode_machines: (p1: z.infer<typeof ExtractModeMachinesAnfrageSchema_SCHEMA_extract_mode_machines_anfrage>) => (z.infer<typeof ModeMachineExtractionSchema_SCHEMA_mode_machine_extraction>) | Promise<z.infer<typeof ModeMachineExtractionSchema_SCHEMA_mode_machine_extraction>> = fn_FUNC_extract_mode_machines;
// FUNC-fokusmenge-bilden — src/kernel/measure/focus-set.ts#focusViolations
export const _FUNC_fokusmenge_bilden: (p1: z.infer<typeof FocusViolationsAnfrageSchema_SCHEMA_focus_violations_anfrage>) => (z.infer<typeof FocusViolationsAntwortSchema_SCHEMA_focus_violations_antwort>) | Promise<z.infer<typeof FocusViolationsAntwortSchema_SCHEMA_focus_violations_antwort>> = fn_FUNC_fokusmenge_bilden;
// FUNC-fremdaufruf — src/surface/tool-context.ts#fremdaufruf
export const _FUNC_fremdaufruf: (p1: z.infer<typeof FremdaufrufSchrittSchema_SCHEMA_fremdaufruf_schritt>) => (z.infer<typeof FremdaufrufTiefeSchema_SCHEMA_fremdaufruf_tiefe>) | Promise<z.infer<typeof FremdaufrufTiefeSchema_SCHEMA_fremdaufruf_tiefe>> = fn_FUNC_fremdaufruf;
// FUNC-function-criticality — packages/contracts/src/se/function-criticality.ts#functionCriticality
export const _FUNC_function_criticality: (p1: z.infer<typeof OntologyGraph_SCHEMA_ontology_graph>) => (z.infer<typeof FunctionCriticalityList_SCHEMA_function_criticality>) | Promise<z.infer<typeof FunctionCriticalityList_SCHEMA_function_criticality>> = fn_FUNC_function_criticality;
// FUNC-generation-step — src/loop/generate.ts#generationStep
export const _FUNC_generation_step: (p1: z.infer<typeof GenerationRequestSchema_SCHEMA_generation_request>) => (z.infer<typeof GenerationStep_SCHEMA_generation_step>) | Promise<z.infer<typeof GenerationStep_SCHEMA_generation_step>> = fn_FUNC_generation_step;
// FUNC-git-aufruf — src/projections/git.ts#rufeGit
export const _FUNC_git_aufruf: (p1: z.infer<typeof GitAnfrageSchema_SCHEMA_git_anfrage>) => (z.infer<typeof GitAusgabeSchema_SCHEMA_git_antwort>) | Promise<z.infer<typeof GitAusgabeSchema_SCHEMA_git_antwort>> = fn_FUNC_git_aufruf;
// FUNC-graph-expand — src/kernel/harness.ts#subgraph
declare const fn_FUNC_graph_expand: InstanceType<typeof traeger_FUNC_graph_expand>['subgraph'];
export const _FUNC_graph_expand: (p1: z.infer<typeof SubgraphAnfrageSchema_SCHEMA_subgraph_anfrage>) => (z.infer<typeof GraphSchema_SCHEMA_store_graph>) | Promise<z.infer<typeof GraphSchema_SCHEMA_store_graph>> = fn_FUNC_graph_expand;
// FUNC-graph-export-snapshot — src/projections/export.ts#bindGraphExport
declare const werkzeug_FUNC_graph_export_snapshot: ReturnType<typeof fn_FUNC_graph_export_snapshot>;
export const _FUNC_graph_export_snapshot__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_graph_export_snapshot)['inputSchema']>, z.output<typeof GraphExportInputSchema_SCHEMA_export_input>> = true;
export const _FUNC_graph_export_snapshot__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_graph_export_snapshot)['handler']>>) => (z.infer<typeof GraphExportAnswerSchema_SCHEMA_export_answer>) = (p1) => p1;
export const _FUNC_graph_export_snapshot__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_graph_export_snapshot)['handler']>>, z.infer<typeof GraphExportAnswerSchema_SCHEMA_export_answer>> = true;
// FUNC-graph-generate-tool — src/loop/suggest.ts#bindGraphGenerate
declare const werkzeug_FUNC_graph_generate_tool: ReturnType<typeof fn_FUNC_graph_generate_tool>;
export const _FUNC_graph_generate_tool__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_graph_generate_tool)['inputSchema']>, z.output<typeof GraphGenerateInputSchema_SCHEMA_generate_input>> = true;
export const _FUNC_graph_generate_tool__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_graph_generate_tool)['handler']>>) => (z.infer<typeof GenerationStep_SCHEMA_generation_step>) = (p1) => p1;
export const _FUNC_graph_generate_tool__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_graph_generate_tool)['handler']>>, z.infer<typeof GenerationStep_SCHEMA_generation_step>> = true;
// FUNC-graph-help — src/projections/report-help.ts#bindGraphHelp
declare const werkzeug_FUNC_graph_help: ReturnType<typeof fn_FUNC_graph_help>;
export const _FUNC_graph_help__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_graph_help)['inputSchema']>, z.output<typeof GraphHelpInputSchema_SCHEMA_help_input>> = true;
export const _FUNC_graph_help__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_graph_help)['handler']>>) => (z.infer<typeof GraphHelpAnswerSchema_SCHEMA_help_answer>) = (p1) => p1;
export const _FUNC_graph_help__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_graph_help)['handler']>>, z.infer<typeof GraphHelpAnswerSchema_SCHEMA_help_answer>> = true;
// FUNC-graph-impact — src/kernel/harness.ts#impact
declare const fn_FUNC_graph_impact: InstanceType<typeof traeger_FUNC_graph_impact>['impact'];
export const _FUNC_graph_impact: (p1: z.infer<typeof ImpactAnfrageSchema_SCHEMA_impact_anfrage>) => (z.infer<typeof ImpactSliceSchema_SCHEMA_impact_slice>) | Promise<z.infer<typeof ImpactSliceSchema_SCHEMA_impact_slice>> = fn_FUNC_graph_impact;
// FUNC-graph-import-doc-structure — src/surface/import-doc-tool.ts#graph_import_doc_structure
declare const werkzeug_FUNC_graph_import_doc_structure: ReturnType<typeof fn_FUNC_graph_import_doc_structure>['graph_import_doc_structure'];
export const _FUNC_graph_import_doc_structure__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_graph_import_doc_structure)['inputSchema']>, z.output<typeof ImportDocStructureInputSchema_SCHEMA_import_doc_structure_input>> = true;
export const _FUNC_graph_import_doc_structure__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_graph_import_doc_structure)['handler']>>) => (z.infer<typeof ImportDocStructureResultSchema_SCHEMA_import_doc_structure_result>) = (p1) => p1;
export const _FUNC_graph_import_doc_structure__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_graph_import_doc_structure)['handler']>>, z.infer<typeof ImportDocStructureResultSchema_SCHEMA_import_doc_structure_result>> = true;
// FUNC-graph-json-serialisieren — src/projections/exporter.ts#exportGraphJson
export const _FUNC_graph_json_serialisieren: (p1: z.infer<typeof ExportGraphJsonAnfrageSchema_SCHEMA_export_graph_json_anfrage>) => (z.infer<typeof ExportGraphJsonAntwortSchema_SCHEMA_export_graph_json_antwort>) | Promise<z.infer<typeof ExportGraphJsonAntwortSchema_SCHEMA_export_graph_json_antwort>> = fn_FUNC_graph_json_serialisieren;
// FUNC-graph-merge-tool — src/surface/write.ts#graph_merge
declare const werkzeug_FUNC_graph_merge_tool: ReturnType<typeof fn_FUNC_graph_merge_tool>['graph_merge'];
export const _FUNC_graph_merge_tool__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_graph_merge_tool)['inputSchema']>, z.output<typeof GraphMergeInputSchema_SCHEMA_graph_merge_anfrage>> = true;
export const _FUNC_graph_merge_tool__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_graph_merge_tool)['handler']>>) => (z.infer<typeof GraphMergeAnswerSchema_SCHEMA_graph_merge_antwort>) = (p1) => p1;
export const _FUNC_graph_merge_tool__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_graph_merge_tool)['handler']>>, z.infer<typeof GraphMergeAnswerSchema_SCHEMA_graph_merge_antwort>> = true;
// FUNC-graph-metrics — src/projections/metrics.ts#bindGraphMetrics
declare const werkzeug_FUNC_graph_metrics: ReturnType<typeof fn_FUNC_graph_metrics>;
export const _FUNC_graph_metrics__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_graph_metrics)['inputSchema']>, z.output<typeof GraphMetricsInputSchema_SCHEMA_metrics_input>> = true;
export const _FUNC_graph_metrics__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_graph_metrics)['handler']>>) => (z.infer<typeof GraphMetricsAnswerSchema_SCHEMA_metrics_answer>) = (p1) => p1;
export const _FUNC_graph_metrics__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_graph_metrics)['handler']>>, z.infer<typeof GraphMetricsAnswerSchema_SCHEMA_metrics_answer>> = true;
// FUNC-graph-mutate-tool — src/surface/write.ts#mutiereAmGate
export const _FUNC_graph_mutate_tool: (p1: z.infer<typeof GraphMutateAnfrageSchema_SCHEMA_graph_mutate_anfrage>) => (z.infer<typeof GraphMutateAnswerSchema_SCHEMA_mutate_answer>) | Promise<z.infer<typeof GraphMutateAnswerSchema_SCHEMA_mutate_answer>> = fn_FUNC_graph_mutate_tool;
// FUNC-graph-readiness — src/projections/report.ts#bindGraphReadiness
declare const werkzeug_FUNC_graph_readiness: ReturnType<typeof fn_FUNC_graph_readiness>;
export const _FUNC_graph_readiness__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_graph_readiness)['inputSchema']>, z.output<typeof GraphReadinessInputSchema_SCHEMA_readiness_input>> = true;
export const _FUNC_graph_readiness__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_graph_readiness)['handler']>>) => (z.infer<typeof GraphReadinessAnswerSchema_SCHEMA_graph_readiness_antwort>) = (p1) => p1;
export const _FUNC_graph_readiness__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_graph_readiness)['handler']>>, z.infer<typeof GraphReadinessAnswerSchema_SCHEMA_graph_readiness_antwort>> = true;
// FUNC-graph-reseed-tool — src/surface/write.ts#graph_reseed
declare const werkzeug_FUNC_graph_reseed_tool: ReturnType<typeof fn_FUNC_graph_reseed_tool>['graph_reseed'];
export const _FUNC_graph_reseed_tool__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_graph_reseed_tool)['inputSchema']>, z.output<typeof GraphReseedInputSchema_SCHEMA_reseed_input>> = true;
export const _FUNC_graph_reseed_tool__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_graph_reseed_tool)['handler']>>) => (z.infer<typeof GraphReseedAnswerSchema_SCHEMA_graph_reseed_antwort>) = (p1) => p1;
export const _FUNC_graph_reseed_tool__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_graph_reseed_tool)['handler']>>, z.infer<typeof GraphReseedAnswerSchema_SCHEMA_graph_reseed_antwort>> = true;
// FUNC-graph-store — src/kernel/graph-store.ts#GraphStore
export const _FUNC_graph_store: new (p1: z.infer<typeof GraphStoreAnfrageSchema_SCHEMA_graph_store_anfrage>) => (void) = fn_FUNC_graph_store;
// FUNC-graph-store — src/kernel/graph-store.ts#close
declare const op_FUNC_graph_store__close: InstanceType<typeof fn_FUNC_graph_store>['close'];
export const _FUNC_graph_store__close: (p1: z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>) => (void) | Promise<void> = op_FUNC_graph_store__close;
// FUNC-graph-store — src/kernel/graph-store.ts#commit
declare const op_FUNC_graph_store__commit: InstanceType<typeof fn_FUNC_graph_store>['commit'];
export const _FUNC_graph_store__commit: (p1: z.infer<typeof CommitAnfrageSchema_SCHEMA_commit_anfrage>) => (void) | Promise<void> = op_FUNC_graph_store__commit;
// FUNC-graph-store — src/kernel/graph-store.ts#current
declare const op_FUNC_graph_store__current: InstanceType<typeof fn_FUNC_graph_store>['current'];
export const _FUNC_graph_store__current: () => (z.infer<typeof GraphSchema_SCHEMA_store_graph>) | Promise<z.infer<typeof GraphSchema_SCHEMA_store_graph>> = op_FUNC_graph_store__current;
// FUNC-graph-store — src/kernel/graph-store.ts#importTarget
declare const op_FUNC_graph_store__importTarget: InstanceType<typeof fn_FUNC_graph_store>['importTarget'];
export const _FUNC_graph_store__importTarget: () => (z.infer<typeof ImportTargetSchema_SCHEMA_import_access>) | Promise<z.infer<typeof ImportTargetSchema_SCHEMA_import_access>> = op_FUNC_graph_store__importTarget;
// FUNC-graph-store — src/kernel/graph-store.ts#load
declare const op_FUNC_graph_store__load: InstanceType<typeof fn_FUNC_graph_store>['load'];
export const _FUNC_graph_store__load: () => (z.infer<typeof GraphSchema_SCHEMA_store_graph>) | Promise<z.infer<typeof GraphSchema_SCHEMA_store_graph>> = op_FUNC_graph_store__load;
// FUNC-graph-store — src/kernel/graph-store.ts#replace
declare const op_FUNC_graph_store__replace: InstanceType<typeof fn_FUNC_graph_store>['replace'];
export const _FUNC_graph_store__replace: (p1: z.infer<typeof GraphSchema_SCHEMA_store_graph>) => (void) | Promise<void> = op_FUNC_graph_store__replace;
// FUNC-graph-suggest — src/loop/suggest.ts#bindGraphSuggest
declare const werkzeug_FUNC_graph_suggest: ReturnType<typeof fn_FUNC_graph_suggest>;
export const _FUNC_graph_suggest__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_graph_suggest)['inputSchema']>, z.output<typeof GraphSuggestInputSchema_SCHEMA_suggest_input>> = true;
export const _FUNC_graph_suggest__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_graph_suggest)['handler']>>) => (z.infer<typeof GraphSuggestAnswerSchema_SCHEMA_suggest_answer>) = (p1) => p1;
export const _FUNC_graph_suggest__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_graph_suggest)['handler']>>, z.infer<typeof GraphSuggestAnswerSchema_SCHEMA_suggest_answer>> = true;
// FUNC-grenze-nur-mit-schema — src/kernel/measure/constraints.ts#grenzeNurMitSchema
export const _FUNC_grenze_nur_mit_schema: (p1: z.infer<typeof GrenzeNurMitSchemaAnfrageSchema_SCHEMA_grenze_nur_mit_schema_anfrage>) => (z.infer<typeof GrenzBefund_SCHEMA_grenz_befund>) | Promise<z.infer<typeof GrenzBefund_SCHEMA_grenz_befund>> = fn_FUNC_grenze_nur_mit_schema;
// FUNC-group-violations — src/kernel/evaluation.ts#groupViolationsByRule
export const _FUNC_group_violations: (p1: z.infer<typeof RuleViolationsSchema_SCHEMA_regelbefunde>) => (z.infer<typeof GroupViolationsByRuleAntwortSchema_SCHEMA_group_violations_antwort>) | Promise<z.infer<typeof GroupViolationsByRuleAntwortSchema_SCHEMA_group_violations_antwort>> = fn_FUNC_group_violations;
// FUNC-guardrails-content — src/surface/scaffold-docs.ts#guardrailsContent
export const _FUNC_guardrails_content: (p1: z.infer<typeof ContextLimitTokensSchema_SCHEMA_kontextgrenze>) => (z.infer<typeof MarkdownTextSchema_SCHEMA_markdown_text>) | Promise<z.infer<typeof MarkdownTextSchema_SCHEMA_markdown_text>> = fn_FUNC_guardrails_content;
// FUNC-gve-sessions — src/surface/gve-sessions.ts#liveSessions
export const _FUNC_gve_sessions: (p1: z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) => (z.infer<typeof LebendeSitzungenSchema_SCHEMA_lebende_sitzungen>) | Promise<z.infer<typeof LebendeSitzungenSchema_SCHEMA_lebende_sitzungen>> = fn_FUNC_gve_sessions;
// FUNC-gve-sessions — src/surface/gve-sessions.ts#registerSession
export const _FUNC_gve_sessions__registerSession: (p1: z.infer<typeof ProzessImRepoAnfrageSchema_SCHEMA_prozess_im_repo_anfrage>) => (void) | Promise<void> = fn_FUNC_gve_sessions__registerSession;
// FUNC-gve-sessions — src/surface/gve-sessions.ts#unregisterSession
export const _FUNC_gve_sessions__unregisterSession: (p1: z.infer<typeof ProzessImRepoAnfrageSchema_SCHEMA_prozess_im_repo_anfrage>) => (void) | Promise<void> = fn_FUNC_gve_sessions__unregisterSession;
// FUNC-gve-supervise — src/surface/gve.ts#attachGve
export const _FUNC_gve_supervise: (p1: z.infer<typeof AttachGveAnfrageSchema_SCHEMA_attach_gve_anfrage>) => (z.infer<typeof GveSuperviseAntwortSchema_SCHEMA_gve_supervise_antwort>) | Promise<z.infer<typeof GveSuperviseAntwortSchema_SCHEMA_gve_supervise_antwort>> = fn_FUNC_gve_supervise;
// FUNC-gve-supervise — src/surface/gve.ts#stop
declare const op_FUNC_gve_supervise__stop: NonNullable<Awaited<ReturnType<typeof fn_FUNC_gve_supervise>>>['stop'];
export const _FUNC_gve_supervise__stop: (p1: z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>) => (void) | Promise<void> = op_FUNC_gve_supervise__stop;
// FUNC-harness — src/kernel/harness.ts#GraphCodeHarness
export const _FUNC_harness: new (p1: z.infer<typeof HarnessAnfrageSchema_SCHEMA_harness_anfrage>) => (z.infer<typeof HarnessHandle_SCHEMA_harness_handle>) = fn_FUNC_harness;
// FUNC-harness — src/kernel/harness.ts#close
declare const op_FUNC_harness__close: InstanceType<typeof fn_FUNC_harness>['close'];
export const _FUNC_harness__close: (p1: z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>) => (void) | Promise<void> = op_FUNC_harness__close;
// FUNC-harness — src/kernel/harness.ts#evaluateRules
declare const op_FUNC_harness__evaluateRules: InstanceType<typeof fn_FUNC_harness>['evaluateRules'];
export const _FUNC_harness__evaluateRules: (p1: z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>) => (z.infer<typeof RuleViolationsSchema_SCHEMA_regelbefunde>) | Promise<z.infer<typeof RuleViolationsSchema_SCHEMA_regelbefunde>> = op_FUNC_harness__evaluateRules;
// FUNC-harness — src/kernel/harness.ts#getGraph
declare const op_FUNC_harness__getGraph: InstanceType<typeof fn_FUNC_harness>['getGraph'];
export const _FUNC_harness__getGraph: (p1: z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>) => (z.infer<typeof GraphSchema_SCHEMA_store_graph>) | Promise<z.infer<typeof GraphSchema_SCHEMA_store_graph>> = op_FUNC_harness__getGraph;
// FUNC-harness — src/kernel/harness.ts#getRepoRoot
declare const op_FUNC_harness__getRepoRoot: InstanceType<typeof fn_FUNC_harness>['getRepoRoot'];
export const _FUNC_harness__getRepoRoot: (p1: z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>) => (z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) | Promise<z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>> = op_FUNC_harness__getRepoRoot;
// FUNC-harness — src/kernel/harness.ts#mutateWithStates
declare const op_FUNC_harness__mutateWithStates: InstanceType<typeof fn_FUNC_harness>['mutateWithStates'];
export const _FUNC_harness__mutateWithStates: (p1: z.infer<typeof MutateAnfrageSchema_SCHEMA_mutate_anfrage>) => (z.infer<typeof GateOutcomeSchema_SCHEMA_gate_outcome>) | Promise<z.infer<typeof GateOutcomeSchema_SCHEMA_gate_outcome>> = op_FUNC_harness__mutateWithStates;
// FUNC-harness — src/kernel/harness.ts#probeMany
declare const op_FUNC_harness__probeMany: InstanceType<typeof fn_FUNC_harness>['probeMany'];
export const _FUNC_harness__probeMany: (p1: z.infer<typeof ProbeAnfrageSchema_SCHEMA_probe_anfrage>) => (z.infer<typeof ProbeAntwortSchema_SCHEMA_probe_antwort>) | Promise<z.infer<typeof ProbeAntwortSchema_SCHEMA_probe_antwort>> = op_FUNC_harness__probeMany;
// FUNC-harness-cli — src/surface/scaffold.ts#scaffold
export const _FUNC_harness_cli: (p1: z.infer<typeof ScaffoldAnfrageSchema_SCHEMA_scaffold_anfrage>) => (z.infer<typeof InstallResultSchema_SCHEMA_install_result>) | Promise<z.infer<typeof InstallResultSchema_SCHEMA_install_result>> = fn_FUNC_harness_cli;
// FUNC-harness-cli — src/surface/scaffold.ts#leseMcpEintrag
export const _FUNC_harness_cli__leseMcpEintrag: (p1: z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) => (z.infer<typeof McpEintragSchema_SCHEMA_mcp_eintrag>) | Promise<z.infer<typeof McpEintragSchema_SCHEMA_mcp_eintrag>> = fn_FUNC_harness_cli__leseMcpEintrag;
// FUNC-health-endpoint — src/surface/host.ts#health
export const _FUNC_health_endpoint: (p1: z.infer<typeof HealthAnfrageSchema_SCHEMA_health_anfrage>) => (z.infer<typeof HealthPayloadSchema_SCHEMA_health_report>) | Promise<z.infer<typeof HealthPayloadSchema_SCHEMA_health_report>> = fn_FUNC_health_endpoint;
// FUNC-held-back-traces — src/kernel/harness-import.ts#heldBackTraces
export const _FUNC_held_back_traces: (p1: z.infer<typeof HeldBackTracesAnfrageSchema_SCHEMA_held_back_traces_anfrage>) => (z.infer<typeof KantenOhneMusterSchema_SCHEMA_kanten_ohne_muster>) | Promise<z.infer<typeof KantenOhneMusterSchema_SCHEMA_kanten_ohne_muster>> = fn_FUNC_held_back_traces;
// FUNC-hook-system — src/kernel/hooks.ts#HookSystem
export const _FUNC_hook_system: new (p1: z.infer<typeof HookSystemAnfrageSchema_SCHEMA_hook_system_anfrage>) => (z.infer<typeof HookSystemHandle_SCHEMA_hook_system>) = fn_FUNC_hook_system;
// FUNC-host-alter — src/surface/status.ts#judgeBootDrift
export const _FUNC_host_alter: (p1: z.infer<typeof HostAlterAnfrageSchema_SCHEMA_host_alter_anfrage>) => (z.infer<typeof HostAlterSchema_SCHEMA_host_alter>) | Promise<z.infer<typeof HostAlterSchema_SCHEMA_host_alter>> = fn_FUNC_host_alter;
// FUNC-host-proxy — src/surface/host-shim.ts#buildProxyRegistry
export const _FUNC_host_proxy: (p1: z.infer<typeof ProxyBauAnfrageSchema_SCHEMA_proxy_bau_anfrage>) => (z.infer<typeof MCPToolRegistrySchema_SCHEMA_mcp_tool_registry>) | Promise<z.infer<typeof MCPToolRegistrySchema_SCHEMA_mcp_tool_registry>> = fn_FUNC_host_proxy;
// FUNC-host-proxy — src/surface/host-shim.ts#dispatch
export const _FUNC_host_proxy__dispatch: (p1: z.infer<typeof ProxyRufAnfrageSchema_SCHEMA_proxy_ruf_anfrage>) => (z.infer<typeof ProxyRufAntwortSchema_SCHEMA_proxy_ruf_antwort>) | Promise<z.infer<typeof ProxyRufAntwortSchema_SCHEMA_proxy_ruf_antwort>> = fn_FUNC_host_proxy__dispatch;
// FUNC-host-socket — src/surface/host-shim.ts#startHostSocket
export const _FUNC_host_socket: (p1: z.infer<typeof HostSocketAnfrageSchema_SCHEMA_host_socket_anfrage>) => (z.infer<typeof HostSocketAntwortSchema_SCHEMA_host_socket_antwort>) | Promise<z.infer<typeof HostSocketAntwortSchema_SCHEMA_host_socket_antwort>> = fn_FUNC_host_socket;
// FUNC-host-socket — src/surface/host-shim.ts#beantworte
declare const op_FUNC_host_socket__beantworte: NonNullable<Awaited<ReturnType<typeof fn_FUNC_host_socket>>>['beantworte'];
export const _FUNC_host_socket__beantworte: (p1: z.infer<typeof ShimRequestSchema_SCHEMA_shim_request>) => (z.infer<typeof ShimResponseSchema_SCHEMA_shim_response>) | Promise<z.infer<typeof ShimResponseSchema_SCHEMA_shim_response>> = op_FUNC_host_socket__beantworte;
// FUNC-host-socket — src/surface/host-shim.ts#close
declare const op_FUNC_host_socket__close: NonNullable<Awaited<ReturnType<typeof fn_FUNC_host_socket>>>['close'];
export const _FUNC_host_socket__close: (p1: z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>) => (void) | Promise<void> = op_FUNC_host_socket__close;
// FUNC-import — src/kernel/harness-import.ts#importOntologyGraph
export const _FUNC_import: (p1: z.infer<typeof ImportAnfrageSchema_SCHEMA_import_anfrage>) => (z.infer<typeof ImportResultSchema_SCHEMA_import_result>) | Promise<z.infer<typeof ImportResultSchema_SCHEMA_import_result>> = fn_FUNC_import;
// FUNC-import-code-verb — src/surface/import-code-verb.ts#executeImportCode
export const _FUNC_import_code_verb: (p1: z.infer<typeof ImportCodeAnfrageSchema_SCHEMA_import_code_anfrage>) => (z.infer<typeof ImportCodeSummarySchema_SCHEMA_import_summary>) | Promise<z.infer<typeof ImportCodeSummarySchema_SCHEMA_import_summary>> = fn_FUNC_import_code_verb;
// FUNC-import-sysml-verb — src/surface/sysml-verbs.ts#executeImportSysml
export const _FUNC_import_sysml_verb: (p1: z.infer<typeof ImportSysmlOptionenSchema_SCHEMA_import_sysml_optionen>) => (z.infer<typeof ImportSysmlSummarySchema_SCHEMA_import_sysml_summary>) | Promise<z.infer<typeof ImportSysmlSummarySchema_SCHEMA_import_sysml_summary>> = fn_FUNC_import_sysml_verb;
// FUNC-init-verb — src/surface/init-verb.ts#executeInit
export const _FUNC_init_verb: (p1: z.infer<typeof InitAnfrageSchema_SCHEMA_init_anfrage>) => (z.infer<typeof InitReportSchema_SCHEMA_init_report>) | Promise<z.infer<typeof InitReportSchema_SCHEMA_init_report>> = fn_FUNC_init_verb;
// FUNC-installierte-contracts — src/kernel/build-stamp.ts#installierteContracts
export const _FUNC_installierte_contracts: (p1: z.infer<typeof InstallierteContractsAnfrageSchema_SCHEMA_installierte_contracts_anfrage>) => (z.infer<typeof InstallierteContractsAntwortSchema_SCHEMA_installierte_contracts_antwort>) | Promise<z.infer<typeof InstallierteContractsAntwortSchema_SCHEMA_installierte_contracts_antwort>> = fn_FUNC_installierte_contracts;
// FUNC-intent-abdeckung — src/loop/target-profile.ts#intentCoverage
export const _FUNC_intent_abdeckung: (p1: z.infer<typeof IntentCoverageAnfrageSchema_SCHEMA_intent_coverage_anfrage>) => (z.infer<typeof IntentCoverageAntwortSchema_SCHEMA_intent_coverage_antwort>) | Promise<z.infer<typeof IntentCoverageAntwortSchema_SCHEMA_intent_coverage_antwort>> = fn_FUNC_intent_abdeckung;
// FUNC-is-alive — src/kernel/store-lock.ts#isAlive
export const _FUNC_is_alive: (p1: z.infer<typeof IsAliveAnfrageSchema_SCHEMA_is_alive_anfrage>) => (z.infer<typeof IsAliveAntwortSchema_SCHEMA_is_alive_antwort>) | Promise<z.infer<typeof IsAliveAntwortSchema_SCHEMA_is_alive_antwort>> = fn_FUNC_is_alive;
// FUNC-job-scheibe — src/surface/read.ts#buildJobSlice
export const _FUNC_job_scheibe: (p1: z.infer<typeof JobScheibeAnfrageSchema_SCHEMA_job_scheibe_anfrage>) => (z.infer<typeof JobScheibeSchema_SCHEMA_job_scheibe>) | Promise<z.infer<typeof JobScheibeSchema_SCHEMA_job_scheibe>> = fn_FUNC_job_scheibe;
// FUNC-kanten-ohne-muster — src/kernel/harness-import.ts#kantenOhneMuster
export const _FUNC_kanten_ohne_muster: (p1: z.infer<typeof KantenOhneMusterAnfrageSchema_SCHEMA_kanten_ohne_muster_anfrage>) => (z.infer<typeof KantenOhneMusterSchema_SCHEMA_kanten_ohne_muster>) | Promise<z.infer<typeof KantenOhneMusterSchema_SCHEMA_kanten_ohne_muster>> = fn_FUNC_kanten_ohne_muster;
// FUNC-lauf-urteil — src/projections/test-schlupf.ts#laufUrteil
export const _FUNC_lauf_urteil: (p1: z.infer<typeof VitestLaufSchema_SCHEMA_vitest_lauf>) => (z.infer<typeof LaufUrteilSchema_SCHEMA_lauf_urteil>) | Promise<z.infer<typeof LaufUrteilSchema_SCHEMA_lauf_urteil>> = fn_FUNC_lauf_urteil;
// FUNC-lese-vitest-bericht — src/projections/verification-report.ts#leseVitestBericht
export const _FUNC_lese_vitest_bericht: (p1: z.infer<typeof VitestBerichtTextSchema_SCHEMA_vitest_bericht_text>) => (z.infer<typeof VitestDateienSchema_SCHEMA_vitest_dateien>) | Promise<z.infer<typeof VitestDateienSchema_SCHEMA_vitest_dateien>> = fn_FUNC_lese_vitest_bericht;
// FUNC-list-elements — src/kernel/element-slice.ts#listElements
export const _FUNC_list_elements: (p1: z.infer<typeof ListElementsAnfrageSchema_SCHEMA_list_elements_anfrage>) => (z.infer<typeof ListElementsAntwortSchema_SCHEMA_list_elements_antwort>) | Promise<z.infer<typeof ListElementsAntwortSchema_SCHEMA_list_elements_antwort>> = fn_FUNC_list_elements;
// FUNC-live-test-cases — src/kernel/conformance.ts#liveTestCases
export const _FUNC_live_test_cases: (p1: z.infer<typeof LiveTestCasesAnfrageSchema_SCHEMA_live_test_cases_anfrage>) => (z.infer<typeof LiveTestCasesSchema_SCHEMA_live_test_cases>) | Promise<z.infer<typeof LiveTestCasesSchema_SCHEMA_live_test_cases>> = fn_FUNC_live_test_cases;
// FUNC-load-config — src/kernel/config.ts#loadGraphcodeConfig
export const _FUNC_load_config: (p1: z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) => (z.infer<typeof LoadedConfigSchema_SCHEMA_geladene_config>) | Promise<z.infer<typeof LoadedConfigSchema_SCHEMA_geladene_config>> = fn_FUNC_load_config;
// FUNC-manuell-werkzeug — src/kernel/measure/test-selection.ts#manuellWerkzeug
export const _FUNC_manuell_werkzeug: () => (z.infer<typeof ManuellWerkzeugSchema_SCHEMA_manuell_werkzeug>) | Promise<z.infer<typeof ManuellWerkzeugSchema_SCHEMA_manuell_werkzeug>> = fn_FUNC_manuell_werkzeug;
// FUNC-measure-test-schlupf — src/projections/test-schlupf.ts#schlupfVon
export const _FUNC_measure_test_schlupf: (p1: z.infer<typeof SchlupfAnfrageSchema_SCHEMA_schlupf_anfrage>) => (z.infer<typeof SchlupfAntwortSchema_SCHEMA_schlupf_antwort>) | Promise<z.infer<typeof SchlupfAntwortSchema_SCHEMA_schlupf_antwort>> = fn_FUNC_measure_test_schlupf;
// FUNC-merge-nodes — src/kernel/merge.ts#replayBranchLog
export const _FUNC_merge_nodes: (p1: z.infer<typeof ReplayAnfrageSchema_SCHEMA_replay_anfrage>) => (z.infer<typeof MergeReportSchema_SCHEMA_branch_merge_report>) | Promise<z.infer<typeof MergeReportSchema_SCHEMA_branch_merge_report>> = fn_FUNC_merge_nodes;
// FUNC-messaufbau — src/surface/measured.ts#openMeasured
export const _FUNC_messaufbau: (p1: z.infer<typeof OpenMeasuredOptionsSchema_SCHEMA_messaufbau_anfrage>) => (z.infer<typeof MeasuredSchema_SCHEMA_messaufbau>) | Promise<z.infer<typeof MeasuredSchema_SCHEMA_messaufbau>> = fn_FUNC_messaufbau;
// FUNC-mit-harness — src/surface/mit-harness.ts#mitHarness
export const _FUNC_mit_harness: (p1: z.infer<typeof MitHarnessAnfrageSchema_SCHEMA_mit_harness_anfrage>) => (void) | Promise<void> = fn_FUNC_mit_harness;
// FUNC-mitgliedsname — src/surface/mcp-server.ts#deriveMemberName
export const _FUNC_mitgliedsname: (p1: z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) => (z.infer<typeof MitgliedsnameSchema_SCHEMA_mitgliedsname>) | Promise<z.infer<typeof MitgliedsnameSchema_SCHEMA_mitgliedsname>> = fn_FUNC_mitgliedsname;
// FUNC-mode-machine-of — src/kernel/mode-machines.ts#modeMachineOf
export const _FUNC_mode_machine_of: (p1: z.infer<typeof ModeMachineOfAnfrageSchema_SCHEMA_mode_machine_of_anfrage>) => (z.infer<typeof ModeMachineOfAntwortSchema_SCHEMA_mode_machine_of_antwort>) | Promise<z.infer<typeof ModeMachineOfAntwortSchema_SCHEMA_mode_machine_of_antwort>> = fn_FUNC_mode_machine_of;
// FUNC-modelldatei — src/kernel/modell-datei.ts#ModellDatei
export const _FUNC_modelldatei: new (p1: z.infer<typeof DateiPfadSchema_SCHEMA_datei_pfad>) => (void) = fn_FUNC_modelldatei;
// FUNC-modelldatei — src/kernel/modell-datei.ts#schreibe
declare const op_FUNC_modelldatei__schreibe: InstanceType<typeof fn_FUNC_modelldatei>['schreibe'];
export const _FUNC_modelldatei__schreibe: (p1: z.infer<typeof SchreibeDateiAnfrageSchema_SCHEMA_schreibe_datei_anfrage>) => (void) | Promise<void> = op_FUNC_modelldatei__schreibe;
// FUNC-modelldatei — src/kernel/modell-datei.ts#text
declare const op_FUNC_modelldatei__text: InstanceType<typeof fn_FUNC_modelldatei>['text'];
export const _FUNC_modelldatei__text: (p1: z.infer<typeof DateiPfadSchema_SCHEMA_datei_pfad>) => (z.infer<typeof DateiTextSchema_SCHEMA_datei_text>) | Promise<z.infer<typeof DateiTextSchema_SCHEMA_datei_text>> = op_FUNC_modelldatei__text;
// FUNC-module-metrics — packages/contracts/src/se/metric-rules.ts#moduleMetrics
export const _FUNC_module_metrics: (p1: z.infer<typeof OntologyGraph_SCHEMA_ontology_graph>) => (z.infer<typeof ModuleMetricsList_SCHEMA_module_metrics>) | Promise<z.infer<typeof ModuleMetricsList_SCHEMA_module_metrics>> = fn_FUNC_module_metrics;
// FUNC-mutate — src/kernel/gate.ts#apply
declare const op_FUNC_mutate__apply: InstanceType<typeof fn_FUNC_mutate>['apply'];
export const _FUNC_mutate__apply: (p1: z.infer<typeof GateAnfrageSchema_SCHEMA_gate_anfrage>) => (z.infer<typeof GateOutcomeSchema_SCHEMA_gate_outcome>) | Promise<z.infer<typeof GateOutcomeSchema_SCHEMA_gate_outcome>> = op_FUNC_mutate__apply;
// FUNC-neueste-aenderung — src/kernel/build-stamp.ts#neuesteAenderung
export const _FUNC_neueste_aenderung: (p1: z.infer<typeof NeuesteAenderungAnfrageSchema_SCHEMA_neueste_aenderung_anfrage>) => (z.infer<typeof NeuesteAenderungAntwortSchema_SCHEMA_neueste_aenderung_antwort>) | Promise<z.infer<typeof NeuesteAenderungAntwortSchema_SCHEMA_neueste_aenderung_antwort>> = fn_FUNC_neueste_aenderung;
// FUNC-open-store — src/kernel/graph-store.ts#open
declare const fn_FUNC_open_store: InstanceType<typeof traeger_FUNC_open_store>['open'];
export const _FUNC_open_store: (p1: z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>) => (void) | Promise<void> = fn_FUNC_open_store;
// FUNC-own-kuzu-host — src/surface/own-kuzu.ts#ownKuzu
export const _FUNC_own_kuzu_host: (p1: z.infer<typeof OwnKuzuOptionsSchema_SCHEMA_own_kuzu_options>) => (z.infer<typeof OwnKuzuAntwortSchema_SCHEMA_own_kuzu_antwort>) | Promise<z.infer<typeof OwnKuzuAntwortSchema_SCHEMA_own_kuzu_antwort>> = fn_FUNC_own_kuzu_host;
// FUNC-paketstand — src/kernel/package-version.ts#paketStand
export const _FUNC_paketstand: (p1: z.infer<typeof PaketStandAnfrageSchema_SCHEMA_paketstand_anfrage>) => (z.infer<typeof PaketStandSchema_SCHEMA_paketstand>) | Promise<z.infer<typeof PaketStandSchema_SCHEMA_paketstand>> = fn_FUNC_paketstand;
// FUNC-plan-code-lane — src/projections/test-selection-audit.ts#planCodeLane
export const _FUNC_plan_code_lane: (p1: z.infer<typeof CodeLaneAnfrageSchema_SCHEMA_code_lane_anfrage>) => (z.infer<typeof CodeLanePlanSchema_SCHEMA_code_lane_plan>) | Promise<z.infer<typeof CodeLanePlanSchema_SCHEMA_code_lane_plan>> = fn_FUNC_plan_code_lane;
// FUNC-precommit-hooks — src/kernel/hooks.ts#runPreCommitHooks
export const _FUNC_precommit_hooks: (p1: z.infer<typeof PreCommitAnfrageSchema_SCHEMA_precommit_anfrage>) => (z.infer<typeof HookErgebnisseSchema_SCHEMA_hook_result>) | Promise<z.infer<typeof HookErgebnisseSchema_SCHEMA_hook_result>> = fn_FUNC_precommit_hooks;
// FUNC-rahmen-ableiten — src/projections/rahmen.ts#rahmenAbleiten
export const _FUNC_rahmen_ableiten: (p1: z.infer<typeof RahmenAnfrageSchema_SCHEMA_rahmen_anfrage>) => (z.infer<typeof RahmenSchema_SCHEMA_rahmen>) | Promise<z.infer<typeof RahmenSchema_SCHEMA_rahmen>> = fn_FUNC_rahmen_ableiten;
// FUNC-rahmen-pruefen-ts — src/projections/adapter-ts.ts#pruefeRahmen
export const _FUNC_rahmen_pruefen_ts: (p1: z.infer<typeof PruefAnfrageSchema_SCHEMA_pruef_anfrage>) => (z.infer<typeof PruefErgebnisSchema_SCHEMA_pruef_ergebnis>) | Promise<z.infer<typeof PruefErgebnisSchema_SCHEMA_pruef_ergebnis>> = fn_FUNC_rahmen_pruefen_ts;
// FUNC-rahmen-verb — src/surface/rahmen-verb.ts#executeRahmen
export const _FUNC_rahmen_verb: (p1: z.infer<typeof RahmenOptionenSchema_SCHEMA_rahmen_optionen>) => (z.infer<typeof RahmenBerichtSchema_SCHEMA_rahmen_bericht>) | Promise<z.infer<typeof RahmenBerichtSchema_SCHEMA_rahmen_bericht>> = fn_FUNC_rahmen_verb;
// FUNC-read-tools — src/surface/read.ts#graph_elements
declare const werkzeug_FUNC_read_tools__graph_elements: ReturnType<typeof fn_FUNC_read_tools__graph_elements>['graph_elements'];
export const _FUNC_read_tools__graph_elements__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_read_tools__graph_elements)['inputSchema']>, z.output<typeof GraphElementsInputSchema_SCHEMA_elements_input>> = true;
export const _FUNC_read_tools__graph_elements__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_read_tools__graph_elements)['handler']>>) => (z.infer<typeof GraphElementsAnswerSchema_SCHEMA_graph_elements_antwort>) = (p1) => p1;
export const _FUNC_read_tools__graph_elements__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_read_tools__graph_elements)['handler']>>, z.infer<typeof GraphElementsAnswerSchema_SCHEMA_graph_elements_antwort>> = true;
// FUNC-read-tools — src/surface/read.ts#graph_get_node
declare const werkzeug_FUNC_read_tools__graph_get_node: ReturnType<typeof fn_FUNC_read_tools__graph_get_node>['graph_get_node'];
export const _FUNC_read_tools__graph_get_node__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_read_tools__graph_get_node)['inputSchema']>, z.output<typeof GraphGetNodeInputSchema_SCHEMA_get_node_input>> = true;
export const _FUNC_read_tools__graph_get_node__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_read_tools__graph_get_node)['handler']>>) => (z.infer<typeof GraphGetNodeAnswerSchema_SCHEMA_get_node_answer>) = (p1) => p1;
export const _FUNC_read_tools__graph_get_node__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_read_tools__graph_get_node)['handler']>>, z.infer<typeof GraphGetNodeAnswerSchema_SCHEMA_get_node_answer>> = true;
// FUNC-read-tools — src/surface/read.ts#graph_get_edges
declare const werkzeug_FUNC_read_tools__graph_get_edges: ReturnType<typeof fn_FUNC_read_tools__graph_get_edges>['graph_get_edges'];
export const _FUNC_read_tools__graph_get_edges__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_read_tools__graph_get_edges)['inputSchema']>, z.output<typeof GraphGetEdgesInputSchema_SCHEMA_get_edges_input>> = true;
export const _FUNC_read_tools__graph_get_edges__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_read_tools__graph_get_edges)['handler']>>) => (z.infer<typeof GraphGetEdgesAnswerSchema_SCHEMA_graph_get_edges_antwort>) = (p1) => p1;
export const _FUNC_read_tools__graph_get_edges__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_read_tools__graph_get_edges)['handler']>>, z.infer<typeof GraphGetEdgesAnswerSchema_SCHEMA_graph_get_edges_antwort>> = true;
// FUNC-read-tools — src/surface/read.ts#graph_impact
declare const werkzeug_FUNC_read_tools__graph_impact: ReturnType<typeof fn_FUNC_read_tools__graph_impact>['graph_impact'];
export const _FUNC_read_tools__graph_impact__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_read_tools__graph_impact)['inputSchema']>, z.output<typeof GraphImpactInputSchema_SCHEMA_impact_input>> = true;
export const _FUNC_read_tools__graph_impact__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_read_tools__graph_impact)['handler']>>) => (z.infer<typeof GraphImpactAnswerSchema_SCHEMA_graph_impact_antwort>) = (p1) => p1;
export const _FUNC_read_tools__graph_impact__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_read_tools__graph_impact)['handler']>>, z.infer<typeof GraphImpactAnswerSchema_SCHEMA_graph_impact_antwort>> = true;
// FUNC-read-tools — src/surface/read.ts#graph_expand
declare const werkzeug_FUNC_read_tools__graph_expand: ReturnType<typeof fn_FUNC_read_tools__graph_expand>['graph_expand'];
export const _FUNC_read_tools__graph_expand__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_read_tools__graph_expand)['inputSchema']>, z.output<typeof GraphExpandInputSchema_SCHEMA_expand_input>> = true;
export const _FUNC_read_tools__graph_expand__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_read_tools__graph_expand)['handler']>>) => (z.infer<typeof GraphExpandAnswerSchema_SCHEMA_graph_expand_antwort>) = (p1) => p1;
export const _FUNC_read_tools__graph_expand__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_read_tools__graph_expand)['handler']>>, z.infer<typeof GraphExpandAnswerSchema_SCHEMA_graph_expand_antwort>> = true;
// FUNC-read-tools — src/surface/read.ts#graph_context
declare const werkzeug_FUNC_read_tools__graph_context: ReturnType<typeof fn_FUNC_read_tools__graph_context>['graph_context'];
export const _FUNC_read_tools__graph_context__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_read_tools__graph_context)['inputSchema']>, z.output<typeof GraphContextInputSchema_SCHEMA_context_input>> = true;
export const _FUNC_read_tools__graph_context__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_read_tools__graph_context)['handler']>>) => (z.infer<typeof GraphContextAnswerSchema_SCHEMA_graph_context_antwort>) = (p1) => p1;
export const _FUNC_read_tools__graph_context__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_read_tools__graph_context)['handler']>>, z.infer<typeof GraphContextAnswerSchema_SCHEMA_graph_context_antwort>> = true;
// FUNC-render-sysml-verb — src/surface/sysml-verbs.ts#executeRenderSysml
export const _FUNC_render_sysml_verb: (p1: z.infer<typeof RenderSysmlOptionenSchema_SCHEMA_render_sysml_optionen>) => (z.infer<typeof RenderSysmlSummarySchema_SCHEMA_render_sysml_summary>) | Promise<z.infer<typeof RenderSysmlSummarySchema_SCHEMA_render_sysml_summary>> = fn_FUNC_render_sysml_verb;
// FUNC-render-verb — src/surface/render-verb.ts#executeRender
export const _FUNC_render_verb: (p1: z.infer<typeof RenderAnfrageSchema_SCHEMA_render_anfrage>) => (z.infer<typeof RenderSummarySchema_SCHEMA_render_summary>) | Promise<z.infer<typeof RenderSummarySchema_SCHEMA_render_summary>> = fn_FUNC_render_verb;
// FUNC-reseed — src/kernel/harness.ts#reseed
declare const fn_FUNC_reseed: InstanceType<typeof traeger_FUNC_reseed>['reseed'];
export const _FUNC_reseed: (p1: z.infer<typeof ReseedAnfrageSchema_SCHEMA_reseed_anfrage>) => (z.infer<typeof ImportResultSchema_SCHEMA_import_result>) | Promise<z.infer<typeof ImportResultSchema_SCHEMA_import_result>> = fn_FUNC_reseed;
// FUNC-resolve-tests-from-code — src/kernel/harness.ts#testImpact
declare const fn_FUNC_resolve_tests_from_code: InstanceType<typeof traeger_FUNC_resolve_tests_from_code>['testImpact'];
export const _FUNC_resolve_tests_from_code: (p1: z.infer<typeof ChangesetTestsAnfrageSchema_SCHEMA_changeset_tests_anfrage>) => (z.infer<typeof GraphSchema_SCHEMA_store_graph>) | Promise<z.infer<typeof GraphSchema_SCHEMA_store_graph>> = fn_FUNC_resolve_tests_from_code;
// FUNC-rewind — src/surface/rewind.ts#executeRewind
export const _FUNC_rewind: (p1: z.infer<typeof RewindAnfrageSchema_SCHEMA_rewind_anfrage>) => (z.infer<typeof RewindSummarySchema_SCHEMA_rewind_summary>) | Promise<z.infer<typeof RewindSummarySchema_SCHEMA_rewind_summary>> = fn_FUNC_rewind;
// FUNC-rewind-error — src/surface/rewind.ts#RewindError
export const _FUNC_rewind_error: new (p1: z.infer<typeof RewindErrorAnfrageSchema_SCHEMA_rewind_error_anfrage>) => (z.infer<typeof RewindErrorSchema_SCHEMA_rewind_error>) = fn_FUNC_rewind_error;
// FUNC-rule-catalogs — src/kernel/evaluation.ts#ruleCatalogs
export const _FUNC_rule_catalogs: (p1: z.infer<typeof RuleCatalogsAnfrageSchema_SCHEMA_rule_catalogs_anfrage>) => (z.infer<typeof RuleCatalogsSchema_SCHEMA_rule_catalogs>) | Promise<z.infer<typeof RuleCatalogsSchema_SCHEMA_rule_catalogs>> = fn_FUNC_rule_catalogs;
// FUNC-rules-tool — src/projections/report.ts#bindRulesGetViolations
declare const werkzeug_FUNC_rules_tool: ReturnType<typeof fn_FUNC_rules_tool>;
export const _FUNC_rules_tool__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_rules_tool)['inputSchema']>, z.output<typeof RulesGetViolationsInputSchema_SCHEMA_rules_get_violations_input>> = true;
export const _FUNC_rules_tool__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_rules_tool)['handler']>>) => (z.infer<typeof RulesGetViolationsAnswerSchema_SCHEMA_rules_antwort>) = (p1) => p1;
export const _FUNC_rules_tool__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_rules_tool)['handler']>>, z.infer<typeof RulesGetViolationsAnswerSchema_SCHEMA_rules_antwort>> = true;
// FUNC-schema-guard — src/kernel/schema-guard.ts#schemaFingerprint
export const _FUNC_schema_guard: (p1: z.infer<typeof OntologieBeschreibungSchema_SCHEMA_ontologie_beschreibung>) => (z.infer<typeof SchemaFingerprintSchema_SCHEMA_schema_fingerprint>) | Promise<z.infer<typeof SchemaFingerprintSchema_SCHEMA_schema_fingerprint>> = fn_FUNC_schema_guard;
// FUNC-score-completeness — packages/graphcode-client/src/readiness.ts#computeMarks
export const _FUNC_score_completeness: (p1: z.infer<typeof RuleViolationsSchema_SCHEMA_regelbefunde>) => (z.infer<typeof ReadinessMarksSchema_SCHEMA_completeness>) | Promise<z.infer<typeof ReadinessMarksSchema_SCHEMA_completeness>> = fn_FUNC_score_completeness;
// FUNC-seed-from-json — src/kernel/harness-import.ts#seedFromJsonFile
export const _FUNC_seed_from_json: (p1: z.infer<typeof SeedFromJsonAnfrageSchema_SCHEMA_seed_from_json_anfrage>) => (z.infer<typeof ImportResultSchema_SCHEMA_import_result>) | Promise<z.infer<typeof ImportResultSchema_SCHEMA_import_result>> = fn_FUNC_seed_from_json;
// FUNC-select-tests — src/kernel/measure/test-selection.ts#impactedTests
export const _FUNC_select_tests: (p1: z.infer<typeof TestImpactAnfrageSchema_SCHEMA_test_impact_anfrage>) => (z.infer<typeof TestImpactResultSchema_SCHEMA_impacted_tests>) | Promise<z.infer<typeof TestImpactResultSchema_SCHEMA_impacted_tests>> = fn_FUNC_select_tests;
// FUNC-serve-sse — src/surface/host.ts#HostBridge
export const _FUNC_serve_sse: new (p1: z.infer<typeof ServeSseAnfrageSchema_SCHEMA_serve_sse_anfrage>) => (void) = fn_FUNC_serve_sse;
// FUNC-serve-sse — src/surface/host.ts#serveHost
export const _FUNC_serve_sse__serveHost: (p1: z.infer<typeof ServeSseAnfrageSchema_SCHEMA_serve_sse_anfrage>) => (z.infer<typeof ServeSseAntwortSchema_SCHEMA_serve_sse_antwort>) | Promise<z.infer<typeof ServeSseAntwortSchema_SCHEMA_serve_sse_antwort>> = fn_FUNC_serve_sse__serveHost;
// FUNC-serve-stdio — src/surface/mcp-server.ts#serveStdio
export const _FUNC_serve_stdio: (p1: z.infer<typeof ServeStdioAnfrageSchema_SCHEMA_serve_stdio_anfrage>) => (void) | Promise<void> = fn_FUNC_serve_stdio;
// FUNC-service-verbs — src/surface/service-verbs.ts#executeServiceVerb
export const _FUNC_service_verbs: (p1: z.infer<typeof ServiceVerbAnfrageSchema_SCHEMA_service_verb_anfrage>) => (z.infer<typeof ServiceVerbAntwortSchema_SCHEMA_service_verb_antwort>) | Promise<z.infer<typeof ServiceVerbAntwortSchema_SCHEMA_service_verb_antwort>> = fn_FUNC_service_verbs;
// FUNC-service-verbs — src/surface/service-verbs.ts#cliWerkzeuge
export const _FUNC_service_verbs__cliWerkzeuge: (p1: z.infer<typeof AufrufOhneDatenSchema_SCHEMA_aufruf_ohne_daten>) => (z.infer<typeof CliWerkzeugeSchema_SCHEMA_cli_werkzeuge>) | Promise<z.infer<typeof CliWerkzeugeSchema_SCHEMA_cli_werkzeuge>> = fn_FUNC_service_verbs__cliWerkzeuge;
// FUNC-session-shutdown — src/surface/session-lifecycle.ts#SessionLifecycle
export const _FUNC_session_shutdown: new (p1: z.infer<typeof SessionLifecycleAnfrageSchema_SCHEMA_session_lifecycle_anfrage>) => (z.infer<typeof SessionLifecycleHandle_SCHEMA_session_lifecycle>) = fn_FUNC_session_shutdown;
// FUNC-sicht-ablage — src/projections/sicht-ablage.ts#sichtAblage
export const _FUNC_sicht_ablage: (p1: z.infer<typeof SichtAblageAnfrageSchema_SCHEMA_sicht_ablage_anfrage>) => (z.infer<typeof SichtAufgeloestSchema_SCHEMA_sicht_aufgeloest> | z.infer<typeof SichtRueckmeldungSchema_SCHEMA_sicht_rueckmeldung>) | Promise<z.infer<typeof SichtAufgeloestSchema_SCHEMA_sicht_aufgeloest> | z.infer<typeof SichtRueckmeldungSchema_SCHEMA_sicht_rueckmeldung>> = fn_FUNC_sicht_ablage;
// FUNC-sicht-ausschnitt — packages/graph-api-core/src/sicht-ausschnitt.ts#sichtAusschnitt
export const _FUNC_sicht_ausschnitt: (p1: z.infer<typeof SichtAufgeloestSchema_SCHEMA_sicht_aufgeloest>) => (z.infer<typeof SichtAusschnitteSchema_SCHEMA_sicht_ausschnitt>) | Promise<z.infer<typeof SichtAusschnitteSchema_SCHEMA_sicht_ausschnitt>> = fn_FUNC_sicht_ausschnitt;
// FUNC-sicht-unterschied — packages/graph-api-core/src/sicht-unterschied.ts#sichtUnterschied
export const _FUNC_sicht_unterschied: (p1: z.infer<typeof SichtAusschnitteSchema_SCHEMA_sicht_ausschnitt>) => (z.infer<typeof SichtBefundSchema_SCHEMA_sicht_befund>) | Promise<z.infer<typeof SichtBefundSchema_SCHEMA_sicht_befund>> = fn_FUNC_sicht_unterschied;
// FUNC-sicht-werkzeug — src/projections/sicht-werkzeug.ts#bindGraphSicht
declare const werkzeug_FUNC_sicht_werkzeug: ReturnType<typeof fn_FUNC_sicht_werkzeug>;
export const _FUNC_sicht_werkzeug__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_sicht_werkzeug)['inputSchema']>, z.output<typeof GraphSichtInputSchema_SCHEMA_graph_sicht_anfrage>> = true;
export const _FUNC_sicht_werkzeug__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_sicht_werkzeug)['handler']>>) => (z.infer<typeof SichtBildSchema_SCHEMA_sicht_bild> | z.infer<typeof SichtRueckmeldungSchema_SCHEMA_sicht_rueckmeldung>) = (p1) => p1;
export const _FUNC_sicht_werkzeug__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_sicht_werkzeug)['handler']>>, z.infer<typeof SichtBildSchema_SCHEMA_sicht_bild> | z.infer<typeof SichtRueckmeldungSchema_SCHEMA_sicht_rueckmeldung>> = true;
// FUNC-sicht-zeichnen — src/projections/sicht-zeichnen.ts#sichtZeichnen
export const _FUNC_sicht_zeichnen: (p1: z.infer<typeof SichtBefundSchema_SCHEMA_sicht_befund>) => (z.infer<typeof SichtBildSchema_SCHEMA_sicht_bild>) | Promise<z.infer<typeof SichtBildSchema_SCHEMA_sicht_bild>> = fn_FUNC_sicht_zeichnen;
// FUNC-sitzungsgedaechtnis — src/loop/sitzungsgedaechtnis.ts#sitzungsgedaechtnis
export const _FUNC_sitzungsgedaechtnis: (p1: z.infer<typeof HarnessHandle_SCHEMA_harness_handle>) => (z.infer<typeof SitzungsgedaechtnisSchema_SCHEMA_sitzungsgedaechtnis>) | Promise<z.infer<typeof SitzungsgedaechtnisSchema_SCHEMA_sitzungsgedaechtnis>> = fn_FUNC_sitzungsgedaechtnis;
// FUNC-sitzungsprozess — src/surface/tool-context.ts#resolveOwnerPid
export const _FUNC_sitzungsprozess: (p1: z.infer<typeof EignerProzessStartSchema_SCHEMA_eigner_start>) => (z.infer<typeof EignerProzessSchema_SCHEMA_eigner_prozess>) | Promise<z.infer<typeof EignerProzessSchema_SCHEMA_eigner_prozess>> = fn_FUNC_sitzungsprozess;
// FUNC-snapshot-kanonisch — src/projections/exporter.ts#isCanonicalSnapshot
export const _FUNC_snapshot_kanonisch: (p1: z.infer<typeof SnapshotKanonischAnfrageSchema_SCHEMA_snapshot_kanonisch_anfrage>) => (z.infer<typeof SnapshotKanonischSchema_SCHEMA_snapshot_kanonisch>) | Promise<z.infer<typeof SnapshotKanonischSchema_SCHEMA_snapshot_kanonisch>> = fn_FUNC_snapshot_kanonisch;
// FUNC-snapshot-lesen — src/kernel/harness-import.ts#leseSnapshot
export const _FUNC_snapshot_lesen: (p1: z.infer<typeof OntologyJsonSchema_SCHEMA_ontology_json>) => (z.infer<typeof SnapshotStandSchema_SCHEMA_snapshot_stand>) | Promise<z.infer<typeof SnapshotStandSchema_SCHEMA_snapshot_stand>> = fn_FUNC_snapshot_lesen;
// FUNC-snapshot-pfad — src/kernel/harness-import.ts#snapshotPfad
export const _FUNC_snapshot_pfad: (p1: z.infer<typeof SnapshotPfadAnfrageSchema_SCHEMA_snapshot_pfad_anfrage>) => (z.infer<typeof SnapshotPfadSchema_SCHEMA_snapshot_pfad>) | Promise<z.infer<typeof SnapshotPfadSchema_SCHEMA_snapshot_pfad>> = fn_FUNC_snapshot_pfad;
// FUNC-stand-verlauf — src/projections/verlauf-repo.ts#verlaufAmRepo
export const _FUNC_stand_verlauf: (p1: z.infer<typeof VerlaufAmRepoEingabeSchema_SCHEMA_verlauf_request>) => (z.infer<typeof VerlaufSchema_SCHEMA_verlauf>) | Promise<z.infer<typeof VerlaufSchema_SCHEMA_verlauf>> = fn_FUNC_stand_verlauf;
// FUNC-startwerte — src/kernel/config.ts#startwerte
export const _FUNC_startwerte: () => (z.infer<typeof GeltendeConfigSchema_SCHEMA_geltende_config>) | Promise<z.infer<typeof GeltendeConfigSchema_SCHEMA_geltende_config>> = fn_FUNC_startwerte;
// FUNC-store-ownership-error — src/kernel/store-lock.ts#StoreOwnershipError
export const _FUNC_store_ownership_error: new (p1: z.infer<typeof StoreOwnershipErrorAnfrageSchema_SCHEMA_store_ownership_error_anfrage>) => (z.infer<typeof StoreOwnershipErrorSchema_SCHEMA_store_ownership_error>) = fn_FUNC_store_ownership_error;
// FUNC-strip-json-comments — src/kernel/config.ts#stripJsonComments
export const _FUNC_strip_json_comments: (p1: z.infer<typeof StripJsonCommentsAnfrageSchema_SCHEMA_strip_json_comments_anfrage>) => (z.infer<typeof StripJsonCommentsAntwortSchema_SCHEMA_strip_json_comments_antwort>) | Promise<z.infer<typeof StripJsonCommentsAntwortSchema_SCHEMA_strip_json_comments_antwort>> = fn_FUNC_strip_json_comments;
// FUNC-strip-violation-context — src/kernel/evaluation.ts#stripViolationContext
export const _FUNC_strip_violation_context: (p1: z.infer<typeof RuleViolationsSchema_SCHEMA_regelbefunde>) => (z.infer<typeof StripViolationContextAntwortSchema_SCHEMA_strip_violation_context_antwort>) | Promise<z.infer<typeof StripViolationContextAntwortSchema_SCHEMA_strip_violation_context_antwort>> = fn_FUNC_strip_violation_context;
// FUNC-sync-skills — src/surface/skill-sync.ts#syncSkills
export const _FUNC_sync_skills: (p1: z.infer<typeof SyncSkillsAnfrageSchema_SCHEMA_sync_skills_anfrage>) => (z.infer<typeof SkillSyncResultSchema_SCHEMA_skill_sync_result>) | Promise<z.infer<typeof SkillSyncResultSchema_SCHEMA_skill_sync_result>> = fn_FUNC_sync_skills;
// FUNC-take-steering-snapshot — src/kernel/measure/steering-snapshot.ts#takeSteeringSnapshot
export const _FUNC_take_steering_snapshot: (p1: z.infer<typeof TakeSteeringSnapshotAnfrageSchema_SCHEMA_take_steering_snapshot_anfrage>) => (z.infer<typeof SteeringSnapshotSchema_SCHEMA_steering_snapshot>) | Promise<z.infer<typeof SteeringSnapshotSchema_SCHEMA_steering_snapshot>> = fn_FUNC_take_steering_snapshot;
// FUNC-target-profile-load — src/loop/target-profile.ts#loadTargetProfile
export const _FUNC_target_profile_load: (p1: z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) => (z.infer<typeof LoadedTargetProfileSchema_SCHEMA_geladenes_zielprofil>) | Promise<z.infer<typeof LoadedTargetProfileSchema_SCHEMA_geladenes_zielprofil>> = fn_FUNC_target_profile_load;
// FUNC-test-ingest — src/projections/testreport.ts#bindGraphTestIngest
declare const werkzeug_FUNC_test_ingest: ReturnType<typeof fn_FUNC_test_ingest>;
export const _FUNC_test_ingest__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_test_ingest)['inputSchema']>, z.output<typeof GraphTestIngestInputSchema_SCHEMA_test_ingest_input>> = true;
export const _FUNC_test_ingest__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_test_ingest)['handler']>>) => (z.infer<typeof GraphTestIngestAnswerSchema_SCHEMA_test_ingest_answer>) = (p1) => p1;
export const _FUNC_test_ingest__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_test_ingest)['handler']>>, z.infer<typeof GraphTestIngestAnswerSchema_SCHEMA_test_ingest_answer>> = true;
// FUNC-test-report — src/projections/testreport.ts#bindGraphTestReport
declare const werkzeug_FUNC_test_report: ReturnType<typeof fn_FUNC_test_report>;
export const _FUNC_test_report__anfrage: Gleich<z.output<(typeof werkzeug_FUNC_test_report)['inputSchema']>, z.output<typeof GraphTestReportInputSchema_SCHEMA_test_report_input>> = true;
export const _FUNC_test_report__antwort: (p1: Awaited<ReturnType<(typeof werkzeug_FUNC_test_report)['handler']>>) => (z.infer<typeof GraphTestReportAnswerSchema_SCHEMA_test_report_answer>) = (p1) => p1;
export const _FUNC_test_report__felder: OhneFremde<Awaited<ReturnType<(typeof werkzeug_FUNC_test_report)['handler']>>, z.infer<typeof GraphTestReportAnswerSchema_SCHEMA_test_report_answer>> = true;
// FUNC-testauswahl-pruefen — src/projections/test-selection-audit.ts#pruefeTestauswahl
export const _FUNC_testauswahl_pruefen: (p1: z.infer<typeof TestauswahlAnfrageSchema_SCHEMA_testauswahl_anfrage>) => (z.infer<typeof TestauswahlBerichtSchema_SCHEMA_testauswahl_bericht>) | Promise<z.infer<typeof TestauswahlBerichtSchema_SCHEMA_testauswahl_bericht>> = fn_FUNC_testauswahl_pruefen;
// FUNC-testergebnis — src/projections/verification-report.ts#resultOf
export const _FUNC_testergebnis: (p1: z.infer<typeof TestErgebnisAnfrageSchema_SCHEMA_testergebnis_anfrage>) => (z.infer<typeof TestErgebnisSchema_SCHEMA_testergebnis>) | Promise<z.infer<typeof TestErgebnisSchema_SCHEMA_testergebnis>> = fn_FUNC_testergebnis;
// FUNC-to-ontology-graph — src/kernel/conformance.ts#toOntologyGraph
export const _FUNC_to_ontology_graph: (p1: z.infer<typeof GraphSchema_SCHEMA_store_graph>) => (z.infer<typeof OntologyGraph_SCHEMA_ontology_graph>) | Promise<z.infer<typeof OntologyGraph_SCHEMA_ontology_graph>> = fn_FUNC_to_ontology_graph;
// FUNC-tool-context — src/surface/tool-context.ts#createToolContext
export const _FUNC_tool_context: (p1: z.infer<typeof CreateToolContextAnfrageSchema_SCHEMA_create_tool_context_anfrage>) => (z.infer<typeof AuditEntrySchema_SCHEMA_audit_record> | z.infer<typeof ToolContext_SCHEMA_tool_context> | z.infer<typeof ArbeitsmengeSchema_SCHEMA_work_set>) | Promise<z.infer<typeof AuditEntrySchema_SCHEMA_audit_record> | z.infer<typeof ToolContext_SCHEMA_tool_context> | z.infer<typeof ArbeitsmengeSchema_SCHEMA_work_set>> = fn_FUNC_tool_context;
// FUNC-tool-context — src/surface/tool-context.ts#recordAudit
declare const op_FUNC_tool_context__recordAudit: NonNullable<Awaited<ReturnType<typeof fn_FUNC_tool_context>>>['recordAudit'];
export const _FUNC_tool_context__recordAudit: (p1: z.infer<typeof RecordAuditAnfrageSchema_SCHEMA_record_audit_anfrage>) => (void) | Promise<void> = op_FUNC_tool_context__recordAudit;
// FUNC-tool-context — src/surface/tool-context.ts#serializeToolWrite
declare const op_FUNC_tool_context__serializeToolWrite: NonNullable<Awaited<ReturnType<typeof fn_FUNC_tool_context>>>['serializeToolWrite'];
export const _FUNC_tool_context__serializeToolWrite: (p1: z.infer<typeof WriteSlotAnfrageSchema_SCHEMA_write_slot_anfrage>) => (z.infer<typeof WriteSlotAntwortSchema_SCHEMA_write_slot_antwort>) | Promise<z.infer<typeof WriteSlotAntwortSchema_SCHEMA_write_slot_antwort>> = op_FUNC_tool_context__serializeToolWrite;
// FUNC-typbindung-nicht-pruefbar — src/projections/typbindung.ts#TypbindungNichtPruefbar
export const _FUNC_typbindung_nicht_pruefbar: new (p1: z.infer<typeof TypbindungNichtPruefbarAnfrageSchema_SCHEMA_typbindung_nicht_pruefbar_anfrage>) => (z.infer<typeof TypbindungNichtPruefbarSchema_SCHEMA_typbindung_nicht_pruefbar>) = fn_FUNC_typbindung_nicht_pruefbar;
// FUNC-typbindung-verb — src/surface/typbindung-verb.ts#executeTypbindung
export const _FUNC_typbindung_verb: (p1: z.infer<typeof TypbindungOptionenSchema_SCHEMA_typbindung_optionen>) => (z.infer<typeof TypbindungErgebnisSchema_SCHEMA_typbindung_ergebnis>) | Promise<z.infer<typeof TypbindungErgebnisSchema_SCHEMA_typbindung_ergebnis>> = fn_FUNC_typbindung_verb;
// FUNC-type-of-deleted — src/surface/emit.ts#typeOfDeleted
export const _FUNC_type_of_deleted: (p1: z.infer<typeof TypeOfDeletedAnfrageSchema_SCHEMA_type_of_deleted_anfrage>) => (z.infer<typeof TypeOfDeletedAntwortSchema_SCHEMA_type_of_deleted_antwort>) | Promise<z.infer<typeof TypeOfDeletedAntwortSchema_SCHEMA_type_of_deleted_antwort>> = fn_FUNC_type_of_deleted;
// FUNC-umbau-hinweis-ableiten — src/loop/umbau-ausloeser.ts#hinweisAus
export const _FUNC_umbau_hinweis_ableiten: (p1: z.infer<typeof HinweisAusAnfrageSchema_SCHEMA_hinweis_aus_anfrage>) => (z.infer<typeof HinweisAusAntwortSchema_SCHEMA_hinweis_aus_antwort>) | Promise<z.infer<typeof HinweisAusAntwortSchema_SCHEMA_hinweis_aus_antwort>> = fn_FUNC_umbau_hinweis_ableiten;
// FUNC-upgrade — src/surface/upgrade.ts#executeUpgrade
export const _FUNC_upgrade: (p1: z.infer<typeof UpgradeAnfrageSchema_SCHEMA_upgrade_anfrage>) => (z.infer<typeof UpgradeReportSchema_SCHEMA_upgrade_report>) | Promise<z.infer<typeof UpgradeReportSchema_SCHEMA_upgrade_report>> = fn_FUNC_upgrade;
// FUNC-verlauf-ohne-host — src/projections/verlauf-repo.ts#verlaufFuerRepo
export const _FUNC_verlauf_ohne_host: (p1: z.infer<typeof VerlaufFuerRepoAnfrageSchema_SCHEMA_verlauf_ohne_host_anfrage>) => (z.infer<typeof VerlaufSchema_SCHEMA_verlauf>) | Promise<z.infer<typeof VerlaufSchema_SCHEMA_verlauf>> = fn_FUNC_verlauf_ohne_host;
// FUNC-vermerkter-viewer — src/surface/gve-sessions.ts#rememberedViewerPid
export const _FUNC_vermerkter_viewer: (p1: z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) => (z.infer<typeof VermerkterViewerSchema_SCHEMA_vermerkter_viewer>) | Promise<z.infer<typeof VermerkterViewerSchema_SCHEMA_vermerkter_viewer>> = fn_FUNC_vermerkter_viewer;
// FUNC-vermerkter-viewer — src/surface/gve-sessions.ts#forgetViewer
export const _FUNC_vermerkter_viewer__forgetViewer: (p1: z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) => (void) | Promise<void> = fn_FUNC_vermerkter_viewer__forgetViewer;
// FUNC-vermerkter-viewer — src/surface/gve-sessions.ts#rememberViewer
export const _FUNC_vermerkter_viewer__rememberViewer: (p1: z.infer<typeof ProzessImRepoAnfrageSchema_SCHEMA_prozess_im_repo_anfrage>) => (void) | Promise<void> = fn_FUNC_vermerkter_viewer__rememberViewer;
// FUNC-vertragstest-verb — src/surface/vertragstest-verb.ts#executeVertragstest
export const _FUNC_vertragstest_verb: (p1: z.infer<typeof VertragstestVerbAnfrageSchema_SCHEMA_vertragstest_verb_anfrage>) => (z.infer<typeof VertragstestBerichtSchema_SCHEMA_vertragstest_bericht>) | Promise<z.infer<typeof VertragstestBerichtSchema_SCHEMA_vertragstest_bericht>> = fn_FUNC_vertragstest_verb;
// FUNC-viewer-adresse — src/surface/gve-sessions.ts#viewerAdresse
export const _FUNC_viewer_adresse: (p1: z.infer<typeof RepoPfadSchema_SCHEMA_repo_pfad>) => (z.infer<typeof ViewerAdresseSchema_SCHEMA_viewer_adresse>) | Promise<z.infer<typeof ViewerAdresseSchema_SCHEMA_viewer_adresse>> = fn_FUNC_viewer_adresse;
// FUNC-viewer-probe — src/surface/gve.ts#viewerProbe
export const _FUNC_viewer_probe: (p1: z.infer<typeof ViewerProbeAnfrageSchema_SCHEMA_viewer_probe_anfrage>) => (z.infer<typeof ViewerProbeAntwortSchema_SCHEMA_viewer_probe_antwort>) | Promise<z.infer<typeof ViewerProbeAntwortSchema_SCHEMA_viewer_probe_antwort>> = fn_FUNC_viewer_probe;
// FUNC-vorgaben-holen — src/surface/vorgaben-verb.ts#vorgabenAmRepo
export const _FUNC_vorgaben_holen: (p1: z.infer<typeof VorgabenLaufAnfrageSchema_SCHEMA_vorgaben_lauf_anfrage>) => (z.infer<typeof VorgabenBerichtSchema_SCHEMA_vorgaben_bericht>) | Promise<z.infer<typeof VorgabenBerichtSchema_SCHEMA_vorgaben_bericht>> = fn_FUNC_vorgaben_holen;
// FUNC-vorgaben-pruefen — src/projections/vorgaben.ts#pruefeVorgaben
export const _FUNC_vorgaben_pruefen: (p1: z.infer<typeof VorgabenAnfrageSchema_SCHEMA_vorgaben_anfrage>) => (z.infer<typeof VorgabenErgebnisSchema_SCHEMA_vorgaben_ergebnis>) | Promise<z.infer<typeof VorgabenErgebnisSchema_SCHEMA_vorgaben_ergebnis>> = fn_FUNC_vorgaben_pruefen;
// FUNC-vorschlag — src/loop/next-step.ts#offenePunkteNachAnwendung
export const _FUNC_vorschlag: (p1: z.infer<typeof OffenePunkteAnfrageSchema_SCHEMA_offene_punkte_anfrage>) => (z.infer<typeof OffenePunkteSchema_SCHEMA_offene_punkte>) | Promise<z.infer<typeof OffenePunkteSchema_SCHEMA_offene_punkte>> = fn_FUNC_vorschlag;
// FUNC-vorschlag-als-batch — src/loop/suggest.ts#batchFor
export const _FUNC_vorschlag_als_batch: (p1: z.infer<typeof BatchForAnfrageSchema_SCHEMA_batch_for_anfrage>) => (z.infer<typeof BatchForAntwortSchema_SCHEMA_batch_for_antwort>) | Promise<z.infer<typeof BatchForAntwortSchema_SCHEMA_batch_for_antwort>> = fn_FUNC_vorschlag_als_batch;
// FUNC-work-order-is-silent — src/kernel/measure/work-order.ts#workOrderIsSilent
export const _FUNC_work_order_is_silent: (p1: z.infer<typeof WorkOrder_SCHEMA_work_order>) => (z.infer<typeof WorkOrderSilentSchema_SCHEMA_work_order_silent>) | Promise<z.infer<typeof WorkOrderSilentSchema_SCHEMA_work_order_silent>> = fn_FUNC_work_order_is_silent;
// FUNC-write-snapshot-stamp — src/kernel/snapshot-stamp.ts#writeSnapshotStamp
export const _FUNC_write_snapshot_stamp: (p1: z.infer<typeof WriteSnapshotStampAnfrageSchema_SCHEMA_write_snapshot_stamp_anfrage>) => (void) | Promise<void> = fn_FUNC_write_snapshot_stamp;
// FUNC-zug-bericht — src/kernel/measure/zug-bericht.ts#zugBericht
export const _FUNC_zug_bericht: (p1: z.infer<typeof ZugAnfrage_SCHEMA_zug_anfrage>) => (z.infer<typeof ZugBericht_SCHEMA_zug_bericht> | z.infer<typeof BerichtFehlt_SCHEMA_bericht_fehlt>) | Promise<z.infer<typeof ZugBericht_SCHEMA_zug_bericht> | z.infer<typeof BerichtFehlt_SCHEMA_bericht_fehlt>> = fn_FUNC_zug_bericht;
// FUNC-zug-entwurf — src/kernel/apply-commands.ts#entwurfAus
export const _FUNC_zug_entwurf: (p1: z.infer<typeof ZugEntwurfAnfrageSchema_SCHEMA_zug_entwurf_anfrage>) => (z.infer<typeof ZugEntwurfSchema_SCHEMA_zug_entwurf>) | Promise<z.infer<typeof ZugEntwurfSchema_SCHEMA_zug_entwurf>> = fn_FUNC_zug_entwurf;
