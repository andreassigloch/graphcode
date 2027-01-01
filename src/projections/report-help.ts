/**
 * report-help.ts — die Hilfe-Werkzeuge graph_help und graph_authoring_guide (MOD-mcp-tools).
 *
 * Aus report.ts herausgezogen (CR-GC-1073, 500-Zeilen-Grenze). Beide Werkzeuge sind lesend und
 * rechnen keine Auswertung; das Register bindet jedes für sich.
 *
 * @author andreas@siglochconsulting
 */

import { z } from 'zod/v4';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { TRACE_PATTERNS } from '@sigloch/contracts/se';
import type { MCPTool } from '../kernel/tool-contract.js';
import { helpEntry, GraphHelpAnswerSchema, type HelpEntry } from './help.js';
import { attributesFor, formatEExampleFor, AttributeHintSchema } from './authoring-example.js';

/**
 * CR-GC-847: `token` ist Pflicht. Die Betriebsart ohne token rechnete eine volle Erhebung und
 * doppelte `rules_get_violations` — mit anderem Umfang und anderem Wortlaut. Der Fehler nennt
 * das Werkzeug, das die Frage nach dem naechsten Schritt beantwortet.
 */
export const GRAPH_HELP_TOKEN_REQUIRED =
  'graph_help needs a `token` — it explains one rule, mark, panel, artifact, metric, tool or vocabulary ' +
  'token. For what to do next, take rules_get_violations({detail:"grouped"}).';

export const GraphHelpInputSchema = z.object({
  token: z
    .string({ error: GRAPH_HELP_TOKEN_REQUIRED })
    .describe(
      'The token to explain: a ruleId (R-04), mark (CDR), panel id (recommendations), ' +
        'artifact id (fmea), metric (coherence), tool (graph_mutate), element type (REQ) or trace type (satisfy).',
    ),
});

/** Authoring-guide input (CR-GC-231) — which ElementType to surface legal edges for. */
export const GraphAuthoringGuideInputSchema = z.object({
  type: z.string().describe('The ElementType to author (e.g. UC, REQ, FUNC, TEST, MOD, ACTOR).'),
});

export function bindGraphHelp() {
  return {
    name: 'graph_help',
    description:
      'What does this rule / gate / panel / metric / tool mean, and what do I do about it? Plain ' +
      'language and the SE term for any on-screen token, plus the exact fix where one applies. Take it ' +
      'instead of guessing from a rule id — and instead of asking a tool description to carry the ' +
      'semantics. `token` is required; what to do next is rules_get_violations({detail:"grouped"}) (CR-GC-847).',
    inputSchema: GraphHelpInputSchema,
    async handler(raw) {
      const input = GraphHelpInputSchema.parse(raw);
      const entry = helpEntry(input.token);
      if (!entry) {
        throw new Error(
          `graph_help: unknown token '${input.token}'. Try a ruleId (e.g. R-04), a mark (SRR/PDR/CDR/TRR/Bau), ` +
            `a panel (readiness/recommendations/artifacts/impact/health), an artifact ` +
            `(e.g. fmea), a metric dimension (coherence/modifiability/faultTolerance/flowEfficiency/` +
            `viability/scalability), an element type (e.g. REQ) or a trace type (e.g. satisfy).`,
        );
      }
      return GraphHelpAnswerSchema.parse(entry);
    },
  } satisfies MCPTool<typeof GraphHelpInputSchema, HelpEntry>;
}

/** Eine legale Kante des Typs; im Wiederholungsaufruf ohne Beschreibung. */
const KantenMuster = { edgeType: z.string(), cardinality: z.string().optional(), description: z.string().optional() };
const Leitfaden = {
  type: z.string(),
  outgoing: z.array(z.object({ ...KantenMuster, targetType: z.string() })),
  incoming: z.array(z.object({ ...KantenMuster, sourceType: z.string() })),
  requiredAttrs: z.array(z.string()),
};

/** SCHEMA-graph-authoring-guide-antwort: der volle Leitfaden je Typ, danach nur die Kanten-Grammatik. */
export const GraphAuthoringGuideAnswerSchema = z.union([
  z.object({ ...Leitfaden, attributes: z.array(AttributeHintSchema), formatEExample: z.string() }),
  z.object({ ...Leitfaden, wiederholt: z.string() }),
]);
export type GraphAuthoringGuideAnswer = z.infer<typeof GraphAuthoringGuideAnswerSchema>;

export function bindGraphAuthoringGuide() {
  /**
   * CR-GC-622 — die Sitzung merkt sich, welcher Typ schon einen vollen Leitfaden bekommen hat.
   *
   * Der Satz "take it ONCE" stand seit CR-GC-612 in der Beschreibung; im Spezifikationslauf
   * `opus5-0` (2026-09-22) fielen trotzdem 10 Aufrufe / 22.769 Zeichen an. Ein Satz in der
   * Beschreibung ersetzt keine Idempotenz im Werkzeug — die Antwort haengt an `SE_DESCRIPTOR` und
   * `TRACE_PATTERNS`, nicht am Graphen, sie ist je Typ konstant.
   *
   * Die Closure IST die Sitzung: `bindGraphAuthoringGuide` wird einmal je Host gebunden (derselbe
   * Lebensdauer-Grund, aus dem `tool-context.ts` seinen Zustand hinter eine Fabrik legt).
   */
  const leitfadenAufruf = new Map<string, number>();
  let leitfadenZaehler = 0;

  return {
    name: 'graph_authoring_guide',
    description:
      'How do I write THIS element type through the gate: the legal trace patterns, the attributes it ' +
      'carries, and one Format-E example. Take it ONCE per type — a repeat call in the same session ' +
      'returns the edge grammar only and says which call carried the rest (CR-GC-622).',
    inputSchema: GraphAuthoringGuideInputSchema,
    async handler(raw) {
      const input = GraphAuthoringGuideInputSchema.parse(raw);
      const descriptor = SE_DESCRIPTOR.nodeTypes[input.type as keyof typeof SE_DESCRIPTOR.nodeTypes];
      if (!descriptor) {
        throw new Error(
          `graph_authoring_guide: unknown element type '${input.type}'. Valid types: ` +
            `${Object.keys(SE_DESCRIPTOR.nodeTypes).join(', ')}.`,
        );
      }
      const patterns = TRACE_PATTERNS as ReadonlyArray<{
        source: string;
        target: string;
        type: string;
        cardinality?: string;
        description?: string;
      }>;
      const outgoing = patterns
        .filter((p) => p.source === input.type)
        .map((p) => ({ edgeType: p.type, targetType: p.target, cardinality: p.cardinality, description: p.description }));
      const incoming = patterns
        .filter((p) => p.target === input.type)
        .map((p) => ({ edgeType: p.type, sourceType: p.source, cardinality: p.cardinality, description: p.description }));
      const requiredAttrs = [...(descriptor.requiredAttrs ?? [])];
      const ersterAufruf = leitfadenAufruf.get(input.type);
      leitfadenZaehler += 1;
      if (ersterAufruf === undefined) leitfadenAufruf.set(input.type, leitfadenZaehler);
      // GEKUERZT, nicht leer: die Kanten-Grammatik bleibt beim Wiederholungsaufruf vollstaendig. Der Executor
      // bettet sie JEDE Runde neu in den Rundenprompt ein (`buildRoundChannels`) und liest dafuer genau
      // `outgoing`/`incoming`/`requiredAttrs` — ein Stub haette ab Runde 2 den Block geleert, dessen
      // Vorhandensein derselbe Prompt zusichert. Weg fallen die Attribut-Hinweise, das Format-E-Beispiel und die
      // Kanten-Beschreibungen: 1.823 → 402 Zeichen im Mittel ueber alle 12 Elementtypen.
      const ohneText = <T extends { description?: string }>(e: T): Omit<T, 'description'> & { description?: string } => {
        const { description: _weg, ...rest } = e;
        return rest;
      };
      // Ein Ausdruck statt zweier `return`: so sieht die Typbindung jedes Feld beider Formen.
      const antwort =
        ersterAufruf !== undefined
          ? {
              type: input.type,
              outgoing: outgoing.map(ohneText),
              incoming: incoming.map(ohneText),
              requiredAttrs,
              wiederholt:
                `Attribut-Hinweise und Format-E-Beispiel fuer ${input.type} standen in Aufruf ` +
                `${ersterAufruf} dieser Sitzung; die Kanten-Grammatik steht hier vollstaendig.`,
            }
          : {
              type: input.type,
              outgoing,
              incoming,
              requiredAttrs,
              attributes: attributesFor(input.type),
              // CR-GC-625: das Beispiel zeigt den Kanten-Fan-out an einem ECHTEN Muster dieses Typs —
              // `outgoing` liegt hier schon, es wird gereicht statt neu abgeleitet.
              formatEExample: formatEExampleFor(input.type, outgoing),
            };
      GraphAuthoringGuideAnswerSchema.parse(antwort);
      return antwort;
    },
  } satisfies MCPTool<typeof GraphAuthoringGuideInputSchema, GraphAuthoringGuideAnswer>;
}
