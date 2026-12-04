/**
 * TEST-uid-schreibweise (CR-GC-1077) — die Schreibweise der Knoten-uid (TYPE-slug, FAQ
 * `uid-schreibweise`) steht in der Startvorlage GRAPHCODE.md und im Format-E-Musterblock,
 * mit einem Beispiel je Elementtyp. Jedes genannte Beispiel besteht `ElementUid.safeParse`.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { ElementUid, MODELING_ELEMENT_TYPES } from '@sigloch/contracts/se';
import { guardrailsContent } from '../src/surface/scaffold-docs.js';
import { formatEExampleFor } from '../src/projections/authoring-example.js';

describe('CR-GC-1077: uid-Schreibweise in den Startanweisungen', () => {
  it('GRAPHCODE.md nennt toElementUid und je Elementtyp ein gueltiges TYPE-slug-Beispiel', () => {
    const g = guardrailsContent();
    expect(g).toContain('toElementUid');
    for (const type of MODELING_ELEMENT_TYPES) {
      const treffer = g.match(new RegExp(`\`(${type}-[a-z0-9-]+)\``));
      expect(treffer, `kein uid-Beispiel fuer ${type}`).not.toBeNull();
      expect(ElementUid.safeParse(treffer![1]).success, `${treffer![1]} besteht ElementUid nicht`).toBe(true);
    }
  });

  it('der Format-E-Musterblock nennt die Schreibweise mit einem gueltigen Beispiel des Typs', () => {
    for (const type of MODELING_ELEMENT_TYPES) {
      const block = formatEExampleFor(type);
      expect(block).toContain('toElementUid');
      const treffer = block.match(new RegExp(`uid: TYPE-slug, z\\. B\\. (${type}-[a-z0-9-]+)`));
      expect(treffer, `${type}: kein uid-Beispiel im Block`).not.toBeNull();
      expect(ElementUid.safeParse(treffer![1]).success).toBe(true);
    }
  });
});
