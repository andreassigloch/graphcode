/** CR-GC-1259 — eine Bindung mit dem Werkzeug von Hand faehrt keine Spur. */
import { describe, it, expect } from 'vitest';
import { manuellWerkzeug } from '../src/kernel/measure/test-selection.js';
import { testFilesOf } from '../src/projections/test-selection-audit.js';

describe('TEST-manuell-werkzeug: manuellWerkzeug (CR-GC-1259)', () => {
  it('stellt den TEST unter manuell, nicht unter die Dateien', () => {
    const testRefs = [{ file: 'docs/pruefung.md', tool: manuellWerkzeug() }];
    const graph = { nodes: [{ uid: 'TEST-hand', type: 'TEST', name: 'Hand', description: '', attributes: { testRefs } }], edges: [] };
    expect(manuellWerkzeug()).toBe('manuell');
    expect(testFilesOf(graph, ['TEST-hand'])).toMatchObject({ files: [], manuell: ['TEST-hand'] });
  });
});
