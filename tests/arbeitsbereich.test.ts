/** CR-GC-1259 — die Namen des Arbeitsbereichs kommen aus einer Auskunft. */
import { describe, it, expect } from 'vitest';
import { arbeitsbereich } from '../src/kernel/workspace.js';

describe('TEST-arbeitsbereich: arbeitsbereich (CR-GC-1259)', () => {
  it('nennt Verzeichnis, Store, Feed, Export-Marke und Config-Datei relativ zur Repo-Wurzel', () => {
    expect(arbeitsbereich()).toEqual({
      verzeichnis: '.graphcode',
      kuzu: '.graphcode/kuzu',
      feed: 'trajectory.jsonl',
      exportPending: '.graphcode/EXPORT_PENDING',
      config: 'graphcode.config.jsonc',
    });
  });
});
