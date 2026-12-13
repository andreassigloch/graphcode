/**
 * TEST-to-ontology-graph
 *
 * toOntologyGraph (src/kernel/conformance.ts) ist rein: Store-Graph rein, Ontologie-Graph raus.
 * Von Hand gebaute Graphen, kein Store.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import type { Graph } from '@sigloch/graph-api-core';
import { toOntologyGraph } from '../src/kernel/conformance.js';

const knoten = (uid: string, attributes: Record<string, unknown> = {}): Graph['nodes'][number] => ({
  uid,
  type: 'REQ',
  name: uid,
  attributes,
});
const kante = (sourceId: string, edgeType: string, targetId: string): Graph['edges'][number] => ({
  sourceId,
  edgeType,
  targetId,
  attributes: {},
});

describe('TEST-to-ontology-graph: toOntologyGraph', () => {
  const a = knoten('REQ-a');
  const b = knoten('REQ-b');
  const c = knoten('REQ-c');
  const k1 = kante('REQ-a', 'verify', 'REQ-b');
  const k2 = kante('REQ-b', 'verify', 'REQ-c');
  const k3 = kante('REQ-a', 'relation', 'REQ-c');

  it('übernimmt jeden Knoten und jede Kante', () => {
    const onto = toOntologyGraph({ nodes: [a, b, c], edges: [k1, k2, k3] });
    expect(onto.elements.map((e) => e.id).sort()).toEqual(['REQ-a', 'REQ-b', 'REQ-c']);
    expect(onto.traces.map((t) => `${t.source}>${t.type}>${t.target}`).sort()).toEqual([
      'REQ-a>relation>REQ-c',
      'REQ-a>verify>REQ-b',
      'REQ-b>verify>REQ-c',
    ]);
  });

  it('liefert dieselbe Reihenfolge bei vertauschter Eingabe', () => {
    const vorwaerts = toOntologyGraph({ nodes: [a, b, c], edges: [k1, k2, k3] });
    const rueckwaerts = toOntologyGraph({ nodes: [c, a, b], edges: [k3, k1, k2] });
    expect(rueckwaerts).toEqual(vorwaerts);
    expect(vorwaerts.elements.map((e) => e.id)).toEqual(['REQ-a', 'REQ-b', 'REQ-c']);
  });

  it('wandelt kinds aus Zeichenkette oder Liste in eine getrimmte Liste', () => {
    const onto = toOntologyGraph({
      nodes: [
        knoten('REQ-s', { kinds: 'functional, safety' }),
        knoten('REQ-l', { kinds: [' functional ', ''] }),
        knoten('REQ-n'),
      ],
      edges: [],
    });
    const kinds = new Map(onto.elements.map((e) => [e.id, e.kinds]));
    expect(kinds.get('REQ-s')).toEqual(['functional', 'safety']);
    expect(kinds.get('REQ-l')).toEqual(['functional']);
    expect(kinds.get('REQ-n')).toBeUndefined();
  });
});
