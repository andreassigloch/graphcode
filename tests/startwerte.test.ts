/** CR-GC-1259 — die Startwerte sind die Config eines Repos ohne Datei. */
import { describe, it, expect } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadGraphcodeConfig, startwerte } from '../src/kernel/config.js';

describe('TEST-startwerte: startwerte (CR-GC-1259)', () => {
  it('ist dieselbe vollstaendige Config, die ohne Datei gilt', () => {
    const repo = mkdtempSync(join(tmpdir(), 'gc-startwerte-'));
    try {
      expect(startwerte()).toEqual(loadGraphcodeConfig(repo).config);
      expect(startwerte()).toMatchObject({ contextLimitTokens: 200_000, focusThreshold: 0.8, frameTextLanguage: 'de' });
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });
});
