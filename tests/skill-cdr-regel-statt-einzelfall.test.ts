/**
 * TEST-skill-cdr-regel-statt-einzelfall (CR-GC-977) — se-cdr bündelt die Fragen nach Art; bei zwei Fragen
 * derselben Art erfragt es die Regel für alle Fälle dieser Art, nicht den Einzelfall.
 *
 * Beleg (immo-infra, Auswertung von 47 Rückfragen im Bau): sechs Einzelfragen zu Schlüsseln, dann am
 * 2026-11-19 eine Regel für alle Läufe.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const text = readFileSync(join(__dirname, '..', '.claude', 'commands', 'se-cdr.md'), 'utf8');
const ergebnis = text.slice(text.indexOf('## 5. Result'), text.indexOf('## Boundary to the build'));

describe('TEST-skill-cdr-regel-statt-einzelfall (CR-GC-977)', () => {
  it('§5 bündelt die Fragen nach Art', () => {
    expect(ergebnis.length).toBeGreaterThan(0);
    expect(ergebnis).toMatch(/Bundle the questions by kind/);
  });

  it('bei zwei Fragen derselben Art wird die Regel erfragt, nicht der Einzelfall', () => {
    expect(ergebnis).toMatch(/When two questions share a kind, ask for the rule that answers every case of that kind, not for the single case/);
  });
});
