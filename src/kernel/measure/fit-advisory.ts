/**
 * fit-advisory.ts — der Steuerwert zu einem Zug: Chebyshev-Score vor und nach dem Zug (CR-GC-483).
 *
 * CR-GC-1045: die Anzeige der sechs Architekturwerte (R6: Δm je Dimension) ist entfernt. Sie war seit
 * CR-GC-781, -804 und -853 keine Steuergröße mehr und hatte keinen Leser. Der Steuerwert bleibt:
 * er ist eine MESSUNG am Gate, kein Gate — tier und success entscheiden allein die Regeln.
 */
import { z } from 'zod/v4';
import type { Graph } from '@sigloch/graph-api-core';
import { toOntologyGraph } from '../conformance.js';

// ---------------------------------------------------------------------------
// CR-GC-483 — der STEUER-Score.
//
// CR-SM-281/-287 haben den ℝ⁶ als Ranking-Kriterium an drei Klassen von Gegenbeispielen
// widerlegt, und CR-SM-292 hat den Chebyshev-Score über die Verstoßmasse an seine Stelle
// gesetzt. Er wird HIER berechnet, aus dem Vorher/Nachher-Paar des Gates,
// damit es keinen zweiten Weg zum Steuersignal gibt.
//
// Warum am Gate und nicht beim Client: der Client sieht vom dryRun nur die NEUEN Violations
// (Delta-Semantik), nie den Gesamtzustand. Der Score ist aber eine Aussage über den Zustand
// („wie schlimm ist die schlimmste Stelle"), nicht über die Differenz — er lässt sich aus den
// neuen Befunden allein nicht bilden.
// ---------------------------------------------------------------------------
import { evaluateAllRules, type MetricPolicy } from '@sigloch/contracts/se';
import { steerScore, STEER_RULES } from '@sigloch/se-engine';

export const SteerAdvisory = z.object({
  /** Die Regeln, aus denen der Score kommt — mitgeliefert, damit ein Leser nicht raten muss. */
  rules: z.array(z.string()).readonly(),
  /** Der schlimmste normierte Überschuss vorher / nachher. Kleiner ist besser. */
  before: z.number(),
  after: z.number(),
  /** `before − after`: **positiv = der Zug hat die schlimmste Stelle entschärft.** */
  improvement: z.number(),
  /** Wo die schlimmste Stelle NACH dem Zug sitzt — das WO, nicht nur das WIEVIEL. */
  worstAt: z.object({ ruleId: z.string(), elementId: z.string() }).nullable(),
  /**
   * Entfernt der Zug Elemente? Trägt die Zerstörungs-Sperre (CR-SM-291 §7.2 Grenze 1):
   * der ℝ⁵ misst Form und nie Substanz, also senkt Löschen ihn zuverlässig.
   */
  removesElements: z.boolean(),
});
export type SteerAdvisory = z.infer<typeof SteerAdvisory>;

/**
 * Sagt dieses Steer-Advisory ueberhaupt etwas? (CR-GC-576)
 *
 * Die Bedingung ist bewusst ENG: `before`, `after` und `improvement` alle exakt null, und
 * der Zug entfernt nichts. Gemessen an `runs/opus5-5` war das 21-mal von 21 — durchgehend,
 * bei 4.788 Zeichen.
 *
 * Die weitere Fassung („improvement === 0 genuegt") wurde erwogen und VERWORFEN: bei einem
 * Graphen mit Ueberschuss traegt der Block dann immer noch den absoluten Pegel und `worstAt`,
 * also WO die schlimmste Stelle sitzt. Das ist eine Aussage, auch wenn der Zug sie nicht
 * bewegt hat. Weggelassen wird nur, was nachweislich nichts sagt.
 */
export function steerAdvisoryIsSilent(a: SteerAdvisory): boolean {
  return a.before === 0 && a.after === 0 && a.improvement === 0 && !a.removesElements;
}

/**
 * CR-GC-1044: der Steuerwert liest nur `STEER_RULES` (se-engine `steerScore`); nur diese Regeln laufen
 * (`evaluateAllRules`-Filter, wie se-engine CR-SM-378). Das Ergebnis ist gleich dem des vollen Katalogs.
 */
const STEUERREGELN: ReadonlySet<string> = new Set(STEER_RULES);

/** Der Steuerwert des Standes davor: Score und Elementzahl (CR-GC-1044: einmal je Stand gemessen). */
export interface SteerDavor {
  readonly score: number;
  readonly elements: number;
}

export function measureSteer(before: Graph, policy: MetricPolicy): SteerDavor {
  const b = toOntologyGraph(before);
  return { score: steerScore(evaluateAllRules(b, policy, STEUERREGELN)).score, elements: b.elements.length };
}

/** Der Chebyshev-Score vor und nach dem Zug. Pure Messung, deterministisch. */
export function computeSteerAdvisory(before: Graph, after: Graph, policy: MetricPolicy): SteerAdvisory {
  return steerAdvisoryFrom(measureSteer(before, policy), after, policy);
}

/** Wie `computeSteerAdvisory`, mit dem schon gemessenen Stand davor (`measureSteer(before, policy)`). */
export function steerAdvisoryFrom(davor: SteerDavor, after: Graph, policy: MetricPolicy): SteerAdvisory {
  const a = toOntologyGraph(after);
  const sa = steerScore(evaluateAllRules(a, policy, STEUERREGELN));
  return {
    rules: STEER_RULES,
    before: davor.score,
    after: sa.score,
    improvement: davor.score - sa.score,
    worstAt: sa.worstAt,
    removesElements: a.elements.length < davor.elements,
  };
}
