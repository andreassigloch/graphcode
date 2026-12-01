/**
 * tools/suggest.ts — die GENERIERUNGS-/OPTIMIERUNGS-Tools (MOD-mcp-tools):
 * graph_suggest (CR-GC-273) + graph_generate (CR-GC-275).
 *
 * Dünnes MCP-Binding auf @sigloch/se-engine (aimpro-Fahrplan-Schritt 3):
 * gegeben eine Zielrichtung im ℝ⁶-Metrikraum, ranke die feuernden
 * Operator-Regeln nach Δm·t̂. Ausgeliefert wird die FUND-EBENE (Violation +
 * Richtung + Δm) — ein konkreter Edit nur, wenn ein rule-spezifisches
 * Fix-Template ihn deterministisch aus dem Elementtext herleitet (Spike-2:
 * kein generisch synthetisierter Edit war unverändert anwendbar).
 *
 * NIE auto-apply: jeder Template-Edit wird als dryRun durchs volle Gate
 * geschickt (CR-GC-234) und kommt mit dem 3-Tier-Verdict zurück; anwenden
 * muss ihn der Consumer selbst über graph_mutate. Nach jedem Preview wird
 * die In-Memory-Kopie via loadGraph() restauriert — das Tool ist read-only.
 *
 * CR-GC-431 — die publizierte Zahl gehört dem ausgelieferten Edit: se-engines
 * `score` maß eine generische Operator-SONDE (`applyRule`), der Edit kam aber
 * aus einem zweiten Pfad (`fix-templates`). Beide Zahlen im selben Objekt wichen
 * bis zum umgekehrten Vorzeichen voneinander ab, und die falsche stand im
 * Ranking-Feld. Hier wird deshalb umgerankt: wo ein Edit anwendbar ist, gehört
 * `score` DIESEM Edit — genommen aus dem Gate-Advisory, das ohnehin für den
 * dryRun anfällt (kein zweiter Messpfad).
 *
 * CR-SM-292 — **die Zahl selbst ist eine andere geworden.** Gerankt wird nicht mehr
 * `Δm · t̂` im 6-Metrik-Raum, sondern der CHEBYSHEV-Score über die messenden Regeln:
 * `score` einer anwendbaren Suggestion ist `verdict.steer.improvement`, also um wie viel
 * der schlimmste normierte Überschuss sinkt. `fitDelta` reist weiter mit und wird
 * berichtet, entscheidet aber nichts mehr. Gemessen an der CR-GC-430-Fixture: der alte
 * ℝ⁶-Fahrer macht fünf Schritte statt zwei und räumt drei Verstöße mehr weg, landet aber
 * auf demselben Chebyshev-Score — die Extraschritte bewegen, was nicht der schlimmste
 * Überschuss ist. Genau dafür wurde umgestellt.
 */
import { z } from 'zod/v4';
import { MutateTier, type MutateCommand } from '@sigloch/contracts/harness';
import { suggestEdits, SuggestionSchema, type SuggestedEdit } from '@sigloch/se-engine';
import { SteerAdvisory } from '../kernel/measure/fit-advisory.js';
import { toOntologyGraph } from '../kernel/conformance.js';
import { generationStep, type GenerationStep } from './generate.js';
import { focusMemoryOf, stepWithMemory, type SteerOptimum } from './stagnation.js';
import { RULE_TASKS } from '@sigloch/contracts/se';
import {
  loadTargetProfile,
  extractIntentAnchors,
  isIntentTooThin,
  persistIntentAnchors,
} from './target-profile.js';
import type { MCPTool, MCPToolRegistry, ToolPort } from '../kernel/tool-contract.js';
import { mitBericht, messeDavor } from '../kernel/measure/zug-bericht.js';
import { gedaempft, merkeSuggestAufruf } from './umbau-ausloeser.js';

// -------------------------------------------------------------------------
// Input schema
// -------------------------------------------------------------------------

export const GraphSuggestInputSchema = z.object({
  // CR-GC-483: das Feld `target` ist ERSATZLOS entfallen. Es setzte die Gewichte des ℝ⁶,
  // nach dem hier gerankt wurde — dreimal widerlegt (CR-SM-281/-287), ersetzt durch den
  // Chebyshev-Score ueber die Verstossmasse (CR-SM-292). Es gibt nichts mehr zu gewichten:
  // normiert wird gegen die Regelschwellen, und die stehen an den Regeln.
  k: z.number().int().positive().max(20).default(5).describe('Top-k Suggestions (Default 5).'),
  layer: z
    .enum(['all', 'arch'])
    .default('arch')
    .describe("Messebene für Δm: 'arch' = Architektur-Teilgraph (FUNC/FLOW/MOD/SCHEMA/ACTOR), 'all' = ganzer Graph."),
});

export const GraphGenerateInputSchema = z.object({
  intent: z
    .string()
    .optional()
    .describe(
      'Die Systemintention als Prosa (1 Absatz). Nur beim Kaltstart nötig — sobald ein SYS existiert, ' +
        'wird sie aus dessen description gelesen.',
    ),
  threshold: z
    .number()
    .min(0)
    .max(1)
    .optional()
    .describe(
      'Readiness-Schwelle je Dimension für den Handoff auf graph_suggest. Ohne Angabe gilt ' +
      'die Schwelle des Hosts (graphcode.config.jsonc → focusThreshold) — CR-GC-336: ein ' +
      'Tool-Default wäre eine zweite Antwort auf dieselbe Frage.',
    ),
  task: z
    .enum(RULE_TASKS)
    .optional()
    .describe(
      "CR-GC-601: den Task starten, dessen Eintrittspunkt der Kern nennt (fmea, plan, conops, trade, irr, " +
        'anforderungsqualitaet) — dieselbe Maschine mit dem Regelset des Tasks. ' +
        'Ohne Angabe: der Kern. Die Sitzung bleibt im Task, bis graph_generate ohne task.',
    ),
  defer: z
    .array(z.string())
    .optional()
    .describe(
      'Zurückgestellte focusKeys (aus GenerationStep.focusKey): diese Fund-Sets werden bei der ' +
        'Fokus-Wahl deterministisch übersprungen; sind alle Kandidaten zurückgestellt, wird defer ignoriert.',
    ),
  peek: z
    .boolean()
    .default(false)
    .describe(
      'true = nur lesen: der nächste Schritt der Sitzung, ohne sie zu ändern.',
    ),
});

// -------------------------------------------------------------------------
// Output types
// -------------------------------------------------------------------------

export const SuggestVerdictSchema = z.strictObject({
  /** Der 3-Tier-Gate-Spruch für den Template-Edit (dryRun, nichts persistiert). */
  tier: MutateTier.optional(),
  success: z.boolean(),
  violations: z.array(z.strictObject({ ruleId: z.string(), severity: z.string(), message: z.string() })),
  /**
   * Δm des Gate-Advisorys für genau diesen Edit — gemessen auf `advisoryLayer`
   * des umgebenden Ergebnisses, NICHT auf der Ranking-Ebene (CR-GC-353/352).
   * Vorher wurde die Zahl weggeworfen, sodass ein Treiber sie nur über einen
   * eigenen `graph_mutate`-dryRun bekam — und dann ohne den Hinweis, dass sie
   * von einer anderen Ebene stammt als sein Ranking.
   *
   * Seit CR-GC-431 ist das zugleich die QUELLE von `score`/`delta` einer
   * anwendbaren Suggestion — eine Messung, nicht zwei.
   */
  fitDelta: z.array(z.number()),
  /**
   * CR-GC-483: der Chebyshev-Score des Zuges am Gate — `improvement > 0` heisst, er hat die
   * SCHLIMMSTE Stelle des Modells entschaerft. Das ist die Zahl, nach der gerankt wird;
   * `fitDelta` steht daneben und wird nur noch berichtet.
   */
  steer: SteerAdvisory.optional(),
});
export type SuggestVerdict = z.infer<typeof SuggestVerdictSchema>;

/**
 * Eine gerankte Suggestion (CR-GC-431).
 *
 * `applicable: true` heißt: ein Template-Edit liegt bei UND das Gate hat ihn im
 * dryRun durchgelassen — dann messen `score`/`delta` GENAU DIESEN Edit (Quelle:
 * `verdict.fitDelta`, das Gate-Advisory auf `advisoryLayer`).
 *
 * `applicable: false` heißt: es gibt nichts anzuwenden — entweder Fund-Ebene
 * ohne Template-Edit, oder das Gate hat den Edit abgelehnt (`verdict.success:
 * false`). Dann stammen `score`/`delta` aus der generischen Operator-Sonde
 * (`applyRule`) und beschreiben die Hebelwirkung des FUNDES, keinen Zug, den
 * jemand ausführen könnte. Solche Zeilen ranken nie über einer anwendbaren
 * Suggestion mit positivem Δm.
 */
export const RankedSuggestionSchema = SuggestionSchema.extend({ applicable: z.boolean(), verdict: SuggestVerdictSchema.optional() });
export type RankedSuggestion = z.infer<typeof RankedSuggestionSchema>;

/** Messebene, auf der `harness.mutate()` sein `fitAdvisory` bildet (CR-GC-274). */
const ADVISORY_LAYER = 'arch' as const;

/** Numerischer Schlupf: darunter ist ein Score „flach", keine Verbesserung. */
const SCORE_EPS = 1e-12;

/**
 * Der Batch, den ein Template-Edit bedeutet — und der EINS-ZU-EINS so durch den
 * dryRun geht, wie der Consumer ihn anwenden soll (CR-GC-431: die Zahl gehört
 * dem ausgelieferten Zug).
 *
 * Drei Verbund-Formen, alle aus se-engine hergeleitet, keine Grammatik hier:
 *
 *   - `retire` (CR-GC-435): `[delete-edge(retire), add-edge(edit)]` — Umhängen.
 *   - `merges` (CR-GC-444): `[merge-nodes(primär), ...merges]` — Konsolidieren.
 *     Ein FLOW-Merge OHNE den gekoppelten SCHEMA-Merge stirbt am Gate, weil
 *     `FLOW -relation-> SCHEMA` 1..1 ist (R-18, drittes Bein).
 *   - `add-node` (CR-GC-684, se-engine CR-SM-367/356):
 *     `[add-node(node), ...delete-edge(retires), ...add-edge(edges)]` — ein neuer
 *     Knoten samt seiner Einbindung, ggf. mit umgehängten Kindern (RD-04). Die
 *     gespiegelte Kante `source/target/type` (= `edges[0]`) wird NICHT zusätzlich
 *     angelegt: allein zeigte sie auf einen Knoten, den es noch nicht gibt (R-08).
 *
 * Der Fallstrick „delete+add DERSELBEN uid in einem Batch" (persist schreibt
 * deletes LAST) wird nicht getroffen: beim Umhängen unterscheiden sich die
 * Kanten-Schlüssel, und `merge-nodes` legt Knoten zusammen, statt einen
 * gelöschten unter demselben Schlüssel neu anzulegen.
 */
export function batchFor(edit: SuggestedEdit): MutateCommand[] {
  if (edit.op === 'merge-nodes') {
    return [
      { op: 'merge-nodes', sourceUid: edit.source, targetUid: edit.target },
      ...(edit.merges ?? []).map((m): MutateCommand => ({ op: 'merge-nodes', sourceUid: m.source, targetUid: m.target })),
    ];
  }
  if (edit.op === 'add-node') {
    if (!edit.node || !edit.edges?.length) {
      throw new Error(`add-node-Vorschlag ohne node/edges (${edit.source} -${edit.type}-> ${edit.target}) — se-engine-Vertrag verletzt`);
    }
    return [
      { op: 'add-node', node: { ...edit.node, attributes: {} } },
      ...(edit.retires ?? []).map(
        (r): MutateCommand => ({ op: 'delete-edge', edge: { sourceId: r.source, targetId: r.target, edgeType: r.type } }),
      ),
      ...edit.edges.map(
        (e): MutateCommand => ({ op: 'add-edge', edge: { sourceId: e.source, targetId: e.target, edgeType: e.type, attributes: {} } }),
      ),
    ];
  }
  return [
    ...(edit.retire
      ? [
          {
            op: 'delete-edge' as const,
            edge: { sourceId: edit.retire.source, targetId: edit.retire.target, edgeType: edit.retire.type },
          },
        ]
      : []),
    { op: 'add-edge', edge: { sourceId: edit.source, targetId: edit.target, edgeType: edit.type, attributes: {} } },
  ];
}

/** Die Antwort von graph_suggest (CR-GC-1020): der Handler parst sie, bevor sie den Prozess verlaesst. */
export const GraphSuggestAnswerSchema = z.strictObject({
  /** Messebene des RANKINGS (= Eingabe `layer`). */
  layer: GraphSuggestInputSchema.shape.layer.unwrap(),
  /**
   * Messebene des GATE-ADVISORYS (`verdict.fitDelta`) — heute fest `'arch'`.
   * Zwei Zahlen, zwei Ebenen: ohne diese Angabe konnte ein Treiber auf `'all'`
   * ranken und ein Δ von 0 aus dem Advisory lesen, ohne dass irgendetwas den
   * Widerspruch benannte. Seit CR-GC-431 ist das zugleich die Messebene von
   * `score`/`delta` jeder ANWENDBAREN Suggestion.
   */
  advisoryLayer: z.literal(ADVISORY_LAYER),
  /**
   * Gesetzt, sobald Ranking- und Advisory-Ebene auseinanderlaufen. Kein Fehler
   * und keine Warnung im Log — ein Satz IM ERGEBNIS, weil genau dort gelesen wird.
   */
  layerMismatch: z.string().optional(),
  suggestions: z.array(RankedSuggestionSchema),
});
export type GraphSuggestResult = z.infer<typeof GraphSuggestAnswerSchema>;

// -------------------------------------------------------------------------
// Binding
// -------------------------------------------------------------------------

export function bindSuggestTools(ctx: ToolPort) {
  const { harness, serializeToolWrite } = ctx;

  const graph_suggest: MCPTool<typeof GraphSuggestInputSchema, GraphSuggestResult> = {
    name: 'graph_suggest',
    description:
      'Which restructuring actually pays off? Ranks candidate edits by how far each lowers the ' +
      'distance to the rule thresholds, and hands back the ONE edit a rule template could DERIVE from the ' +
      'element text (with its rationale) — never a generically synthesized one. It proposes; ' +
      'graph_mutate applies. Take it when you want a move, not a diagnosis. ' +
      '`graph_help({token:"graph_suggest"})` explains the ranking and why a suggestion may carry no edit.',
    inputSchema: GraphSuggestInputSchema,
    async handler(raw) {
      const input = GraphSuggestInputSchema.parse(raw);
      // CR-GC-324: der EINE Mapper statt des flachen Export-Encodings.
      const og = toOntologyGraph(harness.getGraph());
      // CR-GC-483: hier stand, dass die Config-Gewichte einspringen, wenn `target` im Input
      // fehlt. Beides gibt es nicht mehr — weder das Eingabefeld noch eine Gewichtung, die
      // etwas zu tun haette. `.graphcode/target-profile.json` traegt seit CR-GC-861 nur noch die
      // Themen; `graph_generate` liest sie.
      // CR-GC-431: ALLE Kandidaten holen, nicht die Top-k der Sonde. Das k-Fenster
      // wird erst NACH dem Umranken auf das Edit-Δm geschnitten — sonst fiele ein
      // gut bewerteter Edit heraus, weil die generische Sonde ihn niedrig rankte.
      // CR-GC-444 / CR-SM-286: die ND-Klammer ist entfallen. Der Konsolidierungs-Operator las
      // die ND-02-Matrix aus dem contracts-Modulzustand und durfte sie nicht aus einem fremden
      // Lauf erben; jetzt rechnet `contractSimilarity(og, …)` sie fuer GENAU diesen Graphen.
      const suggestions = suggestEdits(og, { layer: input.layer });

      // dryRun-Preview der Template-Edits auf der Schreibkette (kein Interleaving
      // mit echten Writes). Alle Edits werden gegen DENSELBEN Stand beurteilt (`probeMany`):
      // die Probezüge schreiben nichts in die Arbeitskopie, es bleibt nichts liegen. CR-GC-1044:
      // Regelbasis, ℝ⁶ und Steuerwert des Standes davor entstehen einmal je Aufruf, nicht je Edit.
      const verdicts = await serializeToolWrite(async () => {
        const mitEdit = suggestions.filter((s) => s.edit);
        // Der Dry-Run urteilt über den VOLLSTÄNDIGEN Verbund (CR-GC-435/444).
        // Das Gate bewertet nur den Endzustand des Batches; Zwischenzustände
        // („zwei Allokationen", „zwei SCHEMAs an einem FLOW") werden nie
        // gemessen. Welche Kante weicht bzw. welcher Merge mitlaufen muss, hat
        // se-engine hergeleitet — hier wird kein Grammatikwissen nachgebaut.
        const outcomes = await harness.probeMany(mitEdit.map((s) => batchFor(s.edit!)));
        const policy = harness.getMetricPolicy();
        const stand = outcomes.find((o) => o.states)?.states?.before;
        const davor = stand ? messeDavor(stand, policy) : undefined;
        const urteile: SuggestVerdict[] = [];
        mitEdit.forEach((_s, i) => {
          // CR-GC-778: Architekturmass und Steuerwert rechnet das Werkzeug aus dem Paar des Gates.
          const res = mitBericht(outcomes[i], policy, { fit: true }, davor);
          urteile.push({
            tier: res.tier,
            success: res.success,
            violations: res.violations.map((v) => ({ ruleId: v.ruleId, severity: v.severity, message: v.message })),
            fitDelta: res.fitAdvisory?.delta ?? [],
            steer: res.steerAdvisory,
          });
        });
        let n = 0;
        return suggestions.map((s) => (s.edit ? urteile[n++] : undefined));
      });

      // CR-GC-431 — die publizierte Zahl misst das, was ausgeliefert wird:
      // Wo ein Template-Edit anwendbar ist, sind `score`/`delta` das Δm GENAU
      // DIESES Edits (Quelle: das Gate-Advisory oben, kein zweiter Messpfad).
      // Vorher rankte hier das Δm einer generischen Operator-Sonde, während im
      // selben Objekt ein anderer Edit lag — bis hin zum umgekehrten Vorzeichen.
      const ranked: RankedSuggestion[] = suggestions.map((s, i) => {
        const verdict = verdicts[i];
        // Anwendbar = Edit vorhanden UND vom Gate durchgelassen UND ein Steuer-Advisory da.
        // Ein geblockter Edit hat keines (Gate.apply liefert es nur bei success) —
        // dann bleibt die Sonde stehen, aber als nicht anwendbar markiert.
        if (!verdict?.success || !verdict.steer) {
          return { ...s, applicable: false, ...(verdict ? { verdict } : {}) };
        }
        return {
          ...s,
          // Δm bleibt die ABLESUNG des ausgelieferten Edits, nicht mehr der Sonde.
          delta: verdict.fitDelta.length > 0 ? verdict.fitDelta : s.delta,
          score: verdict.steer.improvement,
          applicable: true,
          verdict,
        };
      });
      // Anwendbares mit positivem Δm zuerst — sonst stünde ein Fund, den niemand
      // ausführen kann, weiter über einem Zug, den das Gate durchlässt. Innerhalb
      // beider Gruppen: Score absteigend, Tiebreak ruleId (deterministisch).
      // Tiebreak bis auf elementId: seit dem Konsolidierungs-Operator (CR-GC-444)
      // kann DIESELBE Kennung mehrfach vorkommen, und die Reihenfolge ist Vertrag.
      const rankGroup = (s: RankedSuggestion) => (s.applicable && s.score > SCORE_EPS ? 0 : 1);
      // CR-GC-483 / CR-SM-291 §7.2: die Zerstoerungs-Sperre. Ein Zug, der Elemente ENTFERNT,
      // rankt nie ueber einem, der keine entfernt — der ℝ⁵ misst Form und nie Substanz, also
      // senkt Loeschen ihn zuverlaessig. Sie steht im Vergleich, nicht im Score.
      const entfernt = (s: RankedSuggestion) => (s.verdict?.steer?.removesElements ? 1 : 0);
      ranked.sort(
        (a, b) =>
          rankGroup(a) - rankGroup(b) ||
          entfernt(a) - entfernt(b) ||
          b.score - a.score ||
          a.ruleId.localeCompare(b.ruleId) ||
          a.elementId.localeCompare(b.elementId),
      );

      // CR-GC-934: der Aufruf zaehlt fuer den Hinweis in graph_generate/rules_get_violations — bis
      // zur naechsten Modellaenderung nennen sie graph_suggest nicht wieder.
      merkeSuggestAufruf(harness, ctx.graphVersion(), harness.evaluateRules());
      return GraphSuggestAnswerSchema.parse({
        layer: input.layer,
        advisoryLayer: ADVISORY_LAYER,
        ...(input.layer !== ADVISORY_LAYER
          ? {
              layerMismatch:
                `Ranking auf layer:'${input.layer}', Gate-Advisory (verdict.fitDelta) auf ` +
                `layer:'${ADVISORY_LAYER}' — die beiden Zahlen sind NICHT vergleichbar. ` +
                `Konkret: score/delta einer Suggestion mit applicable:true stammen aus dem ` +
                `Advisory und messen auf layer:'${ADVISORY_LAYER}', die der Fund-Zeilen ` +
                `(applicable:false) auf layer:'${input.layer}'. ` +
                `Für eine Kette aus einer Ebene: layer:'${ADVISORY_LAYER}' ranken.`,
            }
          : {}),
        suggestions: ranked.slice(0, input.k),
      });
    },
  };


  const graph_generate: MCPTool<typeof GraphGenerateInputSchema, GenerationStep> = {
    name: 'graph_generate',
    description:
      'Der Generierungstreiber (LLM schlägt vor, Gate wählt). Liefert aus ' +
      'Prosa-Intention + Graph-Zustand die KONKRETE nächste Generierungs-Instruktion: seed (SYS/ACTOR/UC ' +
      'aus der Intention) → expand (früheste Stufe, konkrete Funde, Kandidaten per dryRun, gewählter Batch echt) ' +
      '→ handoff (→ graph_suggest). ' +
      'Read-only und deterministisch; das Vorschlagen bleibt beim Host, das Urteil beim Gate. ' +
      'Festgefahrene Fund-Sets lassen sich per {defer:[focusKey,…]} zurückstellen (Fund-Rotation).',
    inputSchema: GraphGenerateInputSchema,
    async handler(raw) {
      const input = GraphGenerateInputSchema.parse(raw);
      // Profil bei jedem Schritt frisch laden (CR-GC-295) — der Loader ist der
      // EINE Check-Pfad, ein Hand-Edit der Config wirkt ab der nächsten Runde.
      const repoRoot = harness.getRepoRoot();
      const profile = loadTargetProfile(repoRoot);
      // CR-GC-758: nachsehen heisst lesen — kein Anker-Write, kein Taskwechsel, kein Zaehlen. Der Schritt
      // kommt aus dem Stand der Sitzung (Task, Zurueckgestelltes, Steuer-Optimum), wie der naechste echte.
      if (input.peek) {
        const m = focusMemoryOf(harness);
        const step = generationStep({ graph: harness.getGraph(), policy: harness.getMetricPolicy(), threshold: input.threshold ?? harness.getFocusThreshold(), defer: [...m.deferred], profile, task: m.task, steerOptimum: m.steerOptimum });
        return { ...step, umbau: gedaempft(harness, ctx.graphVersion(), step.umbau) };
      }
      // CR-GC-307: die Kernthemen der Intention werden STILL gesetzt — kein
      // Bestätigungsschritt beim Menschen, der Begriff dahinter ist Steuerungs-
      // internes. Bewusst HIER und nicht in generationStep: die Zustandsmaschine
      // bleibt rein/deterministisch (N=1-AC aus CR-GC-295), der Datei-Write ist ein
      // Effekt der Tool-Schicht. persistIntentAnchors ist idempotent und verweigert
      // jedes Überschreiben bestehender Anker.
      if (input.intent && !profile?.profile.intentAnchors?.length && !isIntentTooThin(input.intent)) {
        persistIntentAnchors(repoRoot, extractIntentAnchors(input.intent));
      }
      // CR-GC-601: der Task der Sitzung — ohne `task` zurueck in den Kern.
      const task = input.task ?? 'kern';
      const compute = (defer: string[], optimum: SteerOptimum | null = null) =>
        generationStep({ graph: harness.getGraph(), policy: harness.getMetricPolicy(), intent: input.intent, threshold: input.threshold ?? harness.getFocusThreshold(), defer, profile, task, steerOptimum: optimum });
      // CR-GC-596: die Maschine fuehrt das Gedaechtnis (zweimal gleicher Fokus nach einem Zug →
      // zurueckstellen).
      const memory = focusMemoryOf(harness);
      memory.task = task;
      const step = stepWithMemory(memory, ctx.graphVersion(), compute, input.defer ?? []);
      // CR-GC-934: hat der Agent graph_suggest seit der letzten Modellaenderung gerufen, schweigt der Hinweis.
      return { ...step, umbau: gedaempft(harness, ctx.graphVersion(), step.umbau) };
    },
  };

  return { graph_suggest, graph_generate } satisfies MCPToolRegistry;
}
