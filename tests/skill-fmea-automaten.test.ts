/**
 * CR-GC-1102 — `se-fmea` liest die Tabelle Modus × Ereignis eines Automaten als Fehlerliste (Quelle G).
 * Die Tabelle kommt aus `graph_get_node` am SCHEMA (Feld `modeMachine`, CR-GC-1091); der Skill rechnet sie nicht nach.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ALL_RULE_DEFS } from '@sigloch/contracts/se';

const skill = readFileSync(join(__dirname, '..', '.claude', 'commands', 'se-fmea.md'), 'utf8');
const quelleG = skill.slice(skill.indexOf('**Quelle G'), skill.indexOf('Danach, für jede Funktion:'));

describe('se-fmea Quelle G: Modus-Automaten (CR-GC-1102)', () => {
  it('der Kopf von se-fmea trägt eine Version', () => {
    expect(skill).toMatch(/^version: \d+$/m);
  });
  it('Quelle G steht in Step 4 nach Quelle F, vor der freien Ableitung', () => {
    expect(quelleG.length).toBeGreaterThan(400);
    expect(skill.indexOf('**Quelle G')).toBeGreaterThan(skill.indexOf('**Quelle F'));
  });
  it('die Tabelle kommt aus graph_get_node (modeMachine), nicht aus eigener Rechnung', () => {
    expect(quelleG).toMatch(/`graph_get_node`/);
    expect(quelleG).toMatch(/`modeMachine`/);
    expect(quelleG).toMatch(/rechnest sie nicht nach/);
  });
  it('jede offene Zelle (MA-01) ist eine Fehlerart', () => {
    expect(quelleG).toMatch(/MA-01/);
    expect(quelleG).toMatch(/jede offene Zelle/);
  });
  it('jeder Übergang in einen Modus, von dem kein Weg in den sicheren Modus führt (MA-04), ist eine Fehlerart', () => {
    expect(quelleG).toMatch(/MA-04/);
    expect(quelleG).toMatch(/jeder Übergang in einen unsicheren Modus/);
  });
  it('je Zeile, je ignored-Paar und je Modus ein Fehlermodus: Übergang bleibt aus, ignoriertes Paar löst doch aus, Modus ist falsch gehalten', () => {
    expect(quelleG).toMatch(/je Zeile/i);
    expect(quelleG).toMatch(/je `ignored`-Paar/i);
    expect(quelleG).toMatch(/je Modus/i);
  });
  it('ein SCHEMA ohne modeMachine ist kein Befund, sondern außerhalb der Quelle', () => {
    expect(quelleG).toMatch(/ohne `modeMachine`/);
  });
  it('die genannten Regeln gibt es im Katalog', () => {
    const ids = new Set(ALL_RULE_DEFS.map((r) => r.id));
    expect(ids.has('MA-01') && ids.has('MA-04')).toBe(true);
  });
});
