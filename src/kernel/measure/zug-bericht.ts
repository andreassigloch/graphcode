/**
 * zug-bericht.ts — die Berichte zu einem angenommenen Zug (CR-GC-778).
 *
 * Steuerwert und Dateiliste rechnete bis hierher das Gate selbst, nach dem
 * Speichern, und haengte sie an seine Antwort. Das Gate urteilt und speichert; berichten ist
 * nicht sein Geschaeft, und es zog das Messwerk in den Kern zurueck. Jetzt gibt das Gate den
 * Stand davor und danach heraus, und wer berichten will, rechnet HIER aus diesem Paar — die
 * Werkzeuge `graph_mutate` und `graph_suggest`, sonst niemand.
 *
 * Ein Bericht ist nie ein Urteil: scheitert die Messung, bleibt der Zug, was das Gate aus ihm
 * gemacht hat. Die Antwort nennt dann den fehlenden Bericht (`berichtFehlt`), statt ihn zu
 * verschweigen oder den Zug nachtraeglich als gescheitert zu melden.
 *
 * CR-GC-790: dazu im Probelauf `metricsAfter` — die Zeilen der Kennzahlen, die der Zug aendert, im
 * Stand danach. Ein Probelauf schreibt nichts, `graph_metrics` misst danach also den alten Stand; der Stand danach
 * liegt nur in diesem Paar vor. KEINE Rechnung hier: dieselben vier Funktionen aus contracts, die
 * `graph_metrics` aufruft, auf beiden Staenden, und heraus geht, was sich unterscheidet.
 *
 * Rein: zwei Graph-Staende und die Schwellen rein, Berichte raus. Kein Store, kein Dateisystem.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import { GraphSchema, type Graph } from '@sigloch/graph-api-core';
import {
  chainMetrics,
  moduleMetrics,
  functionCriticality,
  riskCarriers,
  ChainMetrics,
  ModuleMetrics,
  FunctionCriticality,
  RiskCarriers,
  MetricPolicySchema,
  type MetricPolicy,
} from '@sigloch/contracts/se';
import { toOntologyGraph } from '../conformance.js';
import { steerAdvisoryFrom, measureSteer, SteerAdvisory, type SteerDavor } from './fit-advisory.js';
import { congruenceWorkOrder, WorkOrder } from './work-order.js';

const Kennungen = z.array(z.string());

/**
 * Die Zeilen von `graph_metrics`, die ein Zug aendert oder neu anlegt, im Stand danach — wortgleich
 * die Zeilen, die `graph_metrics` nach dem Anwenden liefert. `removed` nennt je Liste die Kennungen
 * der Zeilen, die es danach nicht mehr gibt. Lauter leere Listen heissen: der Zug aendert keine
 * Kennzahl. Das ist eine Aussage und steht deshalb da, statt zu fehlen.
 */
export const MetricsAfter = z.object({
  chains: ChainMetrics.shape.chains,
  modules: z.array(ModuleMetrics),
  functions: z.array(FunctionCriticality),
  riskCarriers: RiskCarriers,
  removed: z.object({ chains: Kennungen, modules: Kennungen, functions: Kennungen, risks: Kennungen, surface: Kennungen }),
});
export type MetricsAfter = z.infer<typeof MetricsAfter>;

/** Was sich zwischen zwei Listen von Zeilen unterscheidet: die Zeilen danach und die entfallenen Kennungen. */
function unterschied<T>(davor: readonly T[], danach: readonly T[], kennung: (zeile: T) => string): { zeilen: T[]; entfallen: string[] } {
  const alt = new Map(davor.map((z) => [kennung(z), JSON.stringify(z)]));
  const neu = new Set(danach.map(kennung));
  return {
    zeilen: danach.filter((z) => alt.get(kennung(z)) !== JSON.stringify(z)),
    entfallen: [...alt.keys()].filter((id) => !neu.has(id)),
  };
}

export function computeMetricsAfter(before: Graph, after: Graph): MetricsAfter {
  const davor = toOntologyGraph(before);
  const danach = toOntologyGraph(after);
  const chains = unterschied(chainMetrics(davor).chains, chainMetrics(danach).chains, (z) => z.chainId);
  const modules = unterschied(moduleMetrics(davor), moduleMetrics(danach), (z) => z.moduleId);
  const functions = unterschied(functionCriticality(davor), functionCriticality(danach), (z) => z.funcId);
  const traegerDavor = riskCarriers(davor);
  const traegerDanach = riskCarriers(danach);
  const risks = unterschied(traegerDavor.risks, traegerDanach.risks, (z) => z.riskId);
  const surface = unterschied(traegerDavor.surface, traegerDanach.surface, (z) => z.funcId);
  return {
    chains: chains.zeilen,
    modules: modules.zeilen,
    functions: functions.zeilen,
    riskCarriers: { risks: risks.zeilen, surface: surface.zeilen },
    removed: {
      chains: chains.entfallen,
      modules: modules.entfallen,
      functions: functions.entfallen,
      risks: risks.entfallen,
      surface: surface.entfallen,
    },
  };
}

/** Der Vertrag der Berichte — er quert die Grenze vom Messwerk zur Werkzeugschicht. */
export const ZugBericht = z.object({
  steerAdvisory: SteerAdvisory,
  workOrder: WorkOrder,
  /**
   * CR-GC-790: nur im Probelauf, dort immer, auch leer. Nach dem Schreiben misst `graph_metrics`
   * den Stand danach; dieselben Zeilen ein zweites Mal in jeder Schreibantwort waeren ein zweiter Kanal.
   */
  metricsAfter: MetricsAfter.optional(),
});
export type ZugBericht = z.infer<typeof ZugBericht>;

/** Der Fehlerfall: die Messung scheiterte, der Zug bleibt, was das Gate aus ihm machte. */
export const BerichtFehlt = z.strictObject({ berichtFehlt: z.string() });
export type BerichtFehlt = z.infer<typeof BerichtFehlt>;

/** Was das Gate neben seinem Urteil herausgibt: das Paar, oder nichts bei einem geblockten Zug. */
export interface ZugStaende {
  before: Graph;
  after: Graph;
}

/**
 * Der Messwert des Standes davor, der in jedem Bericht gebraucht wird (CR-GC-1044). Mehrere Züge
 * über denselben Stand messen ihn einmal, nicht einmal je Zug.
 */
export interface Davor {
  readonly graph: Graph;
  readonly steer: SteerDavor;
}

export function messeDavor(graph: Graph, policy: MetricPolicy): Davor {
  return { graph, steer: measureSteer(graph, policy) };
}

/**
 * Aufrufvertrag von `zugBericht` (CR-GC-1055): der Stand davor und danach, die Schwellen, ob es ein
 * Probelauf ist, und optional der schon gemessene Stand davor (CR-GC-1044). Der Graph geht im selben
 * Prozess zwischen Store, Gate und Messung; `davor` traegt nur den Messwert, den der Bericht liest.
 */
export const ZugAnfrage = z.strictObject({
  before: GraphSchema,
  after: GraphSchema,
  policy: MetricPolicySchema,
  probe: z.boolean(),
  davor: z.looseObject({ steer: z.strictObject({ score: z.number(), elements: z.number().int().min(0) }) }).optional(),
});
/** Die Staende kommen als `Graph`, gerechnet wird auf ihnen. */
export type ZugAnfrage = Omit<z.input<typeof ZugAnfrage>, 'before' | 'after' | 'davor'> & {
  before: Graph;
  after: Graph;
  davor?: Davor;
};

export function zugBericht(anfrage: ZugAnfrage): ZugBericht | BerichtFehlt {
  try {
    // Geprueft sind die Felder; gerechnet wird auf den Originalen, die Kopie des Schemas verloere Felder.
    const { policy, probe } = ZugAnfrage.parse(anfrage);
    const { before, after } = anfrage;
    const davor = anfrage.davor ?? messeDavor(before, policy);
    const bericht: ZugBericht = {
      // `probe` ist der Probelauf: `metricsAfter` hat nur dort einen Leser (CR-GC-790).
      ...(probe ? { metricsAfter: computeMetricsAfter(before, after) } : {}),
      steerAdvisory: steerAdvisoryFrom(davor.steer, after, policy),
      workOrder: congruenceWorkOrder(before, after),
    };
    // CR-GC-982: der Bericht quert die Grenze zur Werkzeugschicht — der Erzeuger prueft ihn (RC-04).
    // Ein Bruch wird `berichtFehlt`, sichtbar statt still; der Bericht selbst bleibt das Original.
    ZugBericht.parse(bericht);
    return bericht;
  } catch (err) {
    return BerichtFehlt.parse({ berichtFehlt: `Bericht zum Zug nicht berechenbar: ${err instanceof Error ? err.message : String(err)}` });
  }
}

/** Das Urteil des Gates mit den Berichten dazu. Ein geblockter Zug hat kein Paar und bleibt ohne Bericht. */
export function mitBericht<R extends object>(
  outcome: { result: R; states: ZugStaende | null },
  policy: MetricPolicy,
  opts: { probe: boolean },
  davor?: Davor,
): R & Partial<ZugBericht & BerichtFehlt> {
  if (!outcome.states) return outcome.result;
  // Ein `davor` gilt nur für den Stand, den es gemessen hat (Identität), nie für einen anderen.
  const passt = davor !== undefined && davor.graph === outcome.states.before ? davor : undefined;
  return { ...outcome.result, ...zugBericht({ before: outcome.states.before, after: outcome.states.after, policy, probe: opts.probe, davor: passt }) };
}
