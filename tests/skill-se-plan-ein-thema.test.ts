/**
 * CR-GC-1191 — se-plan kennt kein Dateilimit je CR; der Schnitt heisst: ein CR, ein Thema.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const plan = readFileSync(join(__dirname, '..', '.claude', 'commands', 'se-plan.md'), 'utf8');

describe('TEST-skill-se-plan-ein-thema (CR-GC-1191)', () => {
  it('nennt keine Dateigrenze je CR, weder 10 noch 5 noch einen Schnitt nach Dateizahl', () => {
    expect(plan).not.toMatch(/≤ ?\d+ files|> ?\d+ files|\d+ files and/);
    expect(plan).not.toMatch(/implementable in one chat/);
  });

  it('nennt als Schnitt: ein CR, ein Thema, ohne Dateilimit', () => {
    expect(plan).toMatch(/\*\*One CR, one topic\.\*\*/);
    expect(plan).toMatch(/no file limit/);
  });

  it('die Beschreibung im Kopf nennt ein Thema statt einer Dateigrenze', () => {
    const kopf = plan.match(/^description: .*$/m)![0];
    expect(kopf).toMatch(/one CR, one topic/);
    expect(kopf).not.toMatch(/files/);
  });

  it('Skill-Version ist mindestens 20', () => {
    expect(Number(plan.match(/^version: (\d+)$/m)![1])).toBeGreaterThanOrEqual(20);
  });
});
