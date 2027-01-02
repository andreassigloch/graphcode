/**
 * CR-GC-1271 — vor dem Einhängen vergleicht der Koordinator die Marken und die Kettenbewertbarkeit mit dem
 * Hauptzweig; ein Rückfall steht im CR, mit Regel, Element und Grund, und sperrt nicht.
 *
 * TEST-skill-bau-marken-vor-einhaengen
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { VerlaufSchema } from '../src/projections/verlauf.js';

const text = readFileSync(join(__dirname, '..', '.claude', 'commands', 'se-bau.md'), 'utf8');
const koordinator = text.split(/^## /m).find((t) => /^Koordinator/.test(t)) ?? '';
const punkt3 = koordinator.slice(koordinator.indexOf('3. **Vor dem Einhängen'), koordinator.indexOf('4. **Beim Einhängen'));

describe('se-bau: Marken und Kettenbewertbarkeit vor dem Einhängen (CR-GC-1271)', () => {
  it('se-bau Version 27', () => {
    expect(text).toMatch(/^version: 27$/m);
  });
  it('Punkt 3 liest beide Stände aus dem Verlauf; den Hauptzweig nennt sein letzter Graph-Commit', () => {
    expect(punkt3).toContain('`graph_readiness({ verlauf: 10 })`');
    expect(punkt3).toContain("`git log -1 --format=%H <Hauptzweig> -- 'docs/graph/*.graph.json'`");
    expect(punkt3).toContain('`git worktree list`');
  });
  it('die genannten Felder stehen im Vertrag des Verlaufs', () => {
    const stand = VerlaufSchema.shape.states.element.shape;
    for (const feld of ['hash', 'marks', 'chains'] as const) {
      expect(punkt3).toContain(`\`${feld}\``);
      expect(stand).toHaveProperty(feld);
    }
  });
  it('ein Rückfall steht unter „Im Bau entschieden“ mit Regel, Element und Grund, und sperrt nicht', () => {
    expect(punkt3).toMatch(/Fällt eine Marke oder der Anteil bewertbarer Ketten/);
    expect(punkt3).toMatch(/unter „Im Bau entschieden“ Regel, Element und Grund/);
    expect(punkt3).toContain('`marks[].holding`');
    expect(punkt3).toContain('`graph_metrics`');
    expect(punkt3).toMatch(/Gesperrt wird dadurch nichts/);
  });
});
