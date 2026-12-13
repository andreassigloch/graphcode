/**
 * gate-modus.ts — welcher neu eingefuehrte Befund das Apply-Gate blockt, je Modus (CR-GC-1088).
 *
 * `normal`: jeder error (CR-SM-353 / CR-GC-605). `import`: nur ein error der Art `grammatik` und einer, dessen
 * Regel der Katalog nicht kennt (fail closed). Die Art steht an der Regel in `@sigloch/contracts/se`
 * (`ALL_RULE_DEFS[].art`, CR-SM-489), nicht am Befund. Den Modus `import` setzen nur die Import-Verben; das
 * Werkzeug `graph_mutate` kennt ihn nicht.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import type { RuleViolation } from '@sigloch/contracts/harness';
import { ALL_RULE_DEFS } from '@sigloch/contracts/se';

export const GateModusSchema = z.enum(['normal', 'import']);
export type GateModus = z.infer<typeof GateModusSchema>;

/** Die Art jeder error-Regel des Katalogs, einmal gelesen. */
const ART = new Map(ALL_RULE_DEFS.map((r) => [r.id, r.art] as const));

/** Blockt dieser neu eingefuehrte Befund im Modus? Unbekannte Regel im Import: ja (fail closed). */
export function blocktAmGate(v: RuleViolation, modus: GateModus): boolean {
  if (v.severity !== 'error') return false;
  if (modus === 'normal') return true;
  return ART.get(v.ruleId) !== 'inhalt';
}
