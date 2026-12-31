/**
 * TEST-zug-entwurf (CR-GC-1234): der Entwurf eines Zugs entsteht auf einer Kopie.
 *
 * Gate und Sicht-Ablage rechnen beide auf einem Stand, den andere weiter lesen. Schriebe der Entwurf in
 * diesen Stand, stuende ein abgelehnter Zug trotzdem in der Arbeitskopie.
 */
import { describe, expect, it } from 'vitest';
import type { Graph } from '@sigloch/graph-api-core';
import type { MutateCommand } from '@sigloch/contracts/harness';
import { entwurfAus } from '../src/kernel/apply-commands.js';

const stand = (): Graph => ({
  nodes: [
    { uid: 'FUNC-a', type: 'FUNC', name: 'a', description: 'alt', attributes: { status: 'draft' } },
    { uid: 'FUNC-b', type: 'FUNC', name: 'b', description: '', attributes: {} },
  ],
  edges: [{ sourceId: 'FUNC-a', targetId: 'FUNC-b', edgeType: 'compose', attributes: {} }],
});

const zug: MutateCommand[] = [
  { op: 'update-node', node: { uid: 'FUNC-a', type: 'FUNC', name: 'a', description: 'neu', attributes: { status: 'done' } } },
  { op: 'delete-node', uid: 'FUNC-b' },
];

describe('TEST-zug-entwurf: ein Zug wird auf einer Kopie gerechnet', () => {
  it('der Entwurf trägt den Zug, der übergebene Stand bleibt, wie er war', () => {
    const vorher = stand();
    const { graph, delta } = entwurfAus({ graph: vorher, commands: zug });
    expect(graph.nodes.map((n) => [n.uid, n.description, n.attributes.status])).toEqual([['FUNC-a', 'neu', 'done']]);
    expect(graph.edges).toEqual([]);
    expect(delta.deleteNodes).toEqual(['FUNC-b']);
    expect(vorher).toEqual(stand());
  });

  it('ein Kommando außerhalb des Vertrags wird abgewiesen, statt still nichts zu tun', () => {
    expect(() => entwurfAus({ graph: stand(), commands: [{ op: 'add_node' }] as unknown as MutateCommand[] })).toThrow(/op/);
  });
});
