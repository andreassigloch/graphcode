/**
 * TEST-skill-bau-stopp-nach-rang (CR-GC-977) — der Umsetzer von se-bau entscheidet bei einer Lücke nach dem
 * Rang aus se-cdr: `behaviour` stoppt und meldet, `detail` baut mit der engeren Annahme weiter und nennt sie.
 *
 * Entscheidung des Autors 2026-11-21: ändert die Regel „stoppe und melde, nimm nichts an“ für `detail`.
 * Quelle: immo-infra CR-INF-198, Auswertung von 47 Rückfragen im Bau.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const text = readFileSync(join(__dirname, '..', '.claude', 'commands', 'se-bau.md'), 'utf8');
const umsetzer = text.split(/^## /m).find((t) => /^Umsetzer/.test(t)) ?? '';
const koordinator = text.split(/^## /m).find((t) => /^Koordinator/.test(t)) ?? '';
const punkt5 = umsetzer.slice(umsetzer.indexOf('\n5. '), umsetzer.indexOf('\n6. '));

describe('TEST-skill-bau-stopp-nach-rang (CR-GC-977)', () => {
  it('Punkt 5: der Rang aus se-cdr entscheidet', () => {
    expect(punkt5.length).toBeGreaterThan(0);
    expect(punkt5).toMatch(/entscheidet der Rang aus se-cdr/);
  });

  it('Punkt 5: bei behaviour stoppt der Umsetzer, meldet und nimmt nichts an', () => {
    expect(punkt5).toMatch(/Verhalten \(`behaviour`\): stoppe und melde es, nimm nichts an/);
  });

  it('Punkt 5: bei detail baut der Umsetzer mit der engeren Annahme weiter und nennt sie im Abschlussbericht', () => {
    expect(punkt5).toMatch(/Detail \(`detail`\): baue mit der engeren Annahme weiter/);
    expect(punkt5).toMatch(/im Abschlussbericht unter „Annahmen:“/);
  });

  it('Koordinator Punkt 6: nur eine Annahme zu einem behaviour-Wert geht an se-cdr zurück', () => {
    expect(koordinator).toMatch(/Eine Annahme zu einem\s+`behaviour`-Wert ist eine Lücke und geht wie in Punkt 5 zurück/);
    expect(koordinator).toMatch(/eine `detail`-Annahme trägt der Umsetzer in „Im Bau entschieden“ ein/);
  });
});
