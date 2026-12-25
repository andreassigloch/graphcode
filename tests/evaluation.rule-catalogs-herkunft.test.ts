/**
 * CR-GC-1179 — `ruleCatalogs(harness)`: die Herkunft der Zahlenblöcke einer Auswertung, aus dem
 * GELADENEN Katalog gezählt.
 *
 * Die Eingabe ist die Fläche, die die Funktion liest (`getLoadedRuleIds`), mit Regel-IDs, die der Test
 * stellt. Die Stellgröße ist der geladene Katalog: die Gate-Zahl und `notInGate` folgen ihm, die
 * Steering-Zahl nicht. Kein Zahlenwert des Katalogs steht im Test; er kommt aus `ALL_RULE_DEFS`.
 */
import { describe, it, expect } from 'vitest';
import { ALL_RULE_DEFS } from '@sigloch/contracts/se';
import { ruleCatalogs, RuleCatalogsSchema } from '../src/kernel/evaluation.js';

const alleIds = ALL_RULE_DEFS.map((r) => r.id);
const zugang = (ids: string[]) => ({ getLoadedRuleIds: () => ids });

describe('ruleCatalogs', () => {
  it('zählt die Gate-Regeln aus den geladenen IDs und nennt die übrigen als notInGate, sortiert', () => {
    const fehlend = [alleIds[3]!, alleIds[1]!];
    const geladen = alleIds.filter((id) => !fehlend.includes(id));
    const k = ruleCatalogs(zugang(geladen));
    expect(k.gate.ruleCount).toBe(geladen.length);
    expect(k.notInGate).toEqual([...fehlend].sort());
    expect(RuleCatalogsSchema.safeParse(k).success).toBe(true);
  });

  it('folgt dem geladenen Katalog: ein Katalog ohne Regeln lässt alle Regeln außerhalb des Gates, ein voller keine', () => {
    const leer = ruleCatalogs(zugang([]));
    expect(leer.gate.ruleCount).toBe(0);
    expect(leer.notInGate).toEqual([...alleIds].sort());

    const voll = ruleCatalogs(zugang(alleIds));
    expect(voll.gate.ruleCount).toBe(alleIds.length);
    expect(voll.notInGate).toEqual([]);
  });

  it('zählt den Steering-Katalog unabhängig vom geladenen: dieselbe Zahl bei jedem Gate-Katalog', () => {
    const a = ruleCatalogs(zugang([]));
    const b = ruleCatalogs(zugang(alleIds));
    expect(a.steering.ruleCount).toBe(b.steering.ruleCount);
    expect(a.steering.ruleCount).toBe(alleIds.length);
    expect(a.steering.fields).toEqual(['steer']);
    expect(a.gate.fields).toEqual(['violations', 'violationsByRule', 'marks', 'stages']);
  });

  it('zählt eine ID doppelt gelistet einmal bei notInGate und ignoriert IDs, die contracts nicht kennt', () => {
    const k = ruleCatalogs(zugang([alleIds[0]!, alleIds[0]!, 'GIBT-ES-NICHT']));
    expect(k.notInGate).toEqual(alleIds.slice(1).sort());
  });
});
