/**
 * TEST-sicht-bild-fehlend (CR-GC-1211) — Fehlendes steht im Bild.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { SichtBildSchema } from '@sigloch/graph-api-core';
import { sichtZeichnen } from '../src/projections/sicht-zeichnen.js';
import { befund, el, lies, mitKlasse } from './helpers/sicht-befund.js';

describe('Nicht im Stand', () => {
  it('zwei fehlende Kennungen: Gruppe sicht-fehlend, erster Text Nicht im Stand, dann je Kennung in der Reihenfolge des Befunds; dieselben im Feld fehlend', () => {
    const bild = sichtZeichnen(befund({ elemente: [el('A', 'MOD', 'A')], fehlend: ['FUNC-zweite', 'FUNC-erste'] }));
    const g = mitKlasse(lies(bild.svg), 'sicht-fehlend');
    expect(g).toHaveLength(1);
    const texte = g[0].kinder.filter((k) => k.name === 'text').map((t) => t.text);
    expect(texte).toEqual(['Nicht im Stand', 'FUNC-zweite', 'FUNC-erste']);
    expect(bild.fehlend).toEqual(['FUNC-zweite', 'FUNC-erste']);
    expect(SichtBildSchema.safeParse(bild).success).toBe(true);
  });

  it('ohne fehlende Kennungen gibt es die Gruppe nicht und das Feld ist leer', () => {
    const bild = sichtZeichnen(befund({ elemente: [el('A', 'MOD', 'A')] }));
    expect(mitKlasse(lies(bild.svg), 'sicht-fehlend')).toHaveLength(0);
    expect(bild.svg).not.toContain('Nicht im Stand');
    expect(bild.fehlend).toEqual([]);
  });
});
