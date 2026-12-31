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
 * CR-GC-1044: der Steuerwert liest nur `STEER_RULES` (se-engine `steerScore`); nur diese Regeln laufen
 * (`evaluateAllRules`-Filter, wie se-engine CR-SM-378). Das Ergebnis ist gleich dem des vollen Katalogs.
 */
const STEUERREGELN: ReadonlySet<string> = new Set(STEER_RULES);

/**
 * Der Chebyshev-Score vor und nach dem Zug. Pure Messung, deterministisch. `scoreDavor` ist der schon
 * gemessene Score von `before` (CR-GC-1044: einmal je Stand); ohne Angabe wird er hier gemessen.
 */
export function computeSteerAdvisory(before: Graph, after: Graph, policy: MetricPolicy, scoreDavor?: number): SteerAdvisory {
  const b = toOntologyGraph(before);
  const a = toOntologyGraph(after);
  const davor = scoreDavor ?? steerScore(evaluateAllRules(b, policy, STEUERREGELN)).score;
  const sa = steerScore(evaluateAllRules(a, policy, STEUERREGELN));
  return {
    rules: STEER_RULES,
    before: davor,
    after: sa.score,
    improvement: davor - sa.score,
    worstAt: sa.worstAt,
    removesElements: a.elements.length < b.elements.length,
  };
}
