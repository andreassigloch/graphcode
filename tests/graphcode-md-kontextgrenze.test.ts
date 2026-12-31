/**
 * TEST-graphcode-md-kontextgrenze (CR-GC-1192, REQ-graphcode-md-einstieg) — die Vorlage von GRAPHCODE.md nennt
 * die geltende Grenze aus demselben Wert wie Hook und Werkzeug-Einstellung: verdichten und weiterarbeiten,
 * nicht neu starten. Und sie folgt dem Wert der Config des Ziel-Repos.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DEFAULT_METRIC_POLICY } from '@sigloch/contracts/se';
import { guardrailsContent } from '../src/surface/scaffold-docs.js';
import { scaffold } from '../src/surface/scaffold.js';

describe('TEST-graphcode-md-kontextgrenze: Vorlage nennt die Grenze (CR-GC-1192)', () => {
  it('Startwert 200 k, verdichten statt neu starten', () => {
    const g = guardrailsContent();
    expect(g).toMatch(/at about 200 k tokens/);
    expect(g).toMatch(/keep working/);
    expect(g).not.toMatch(/New session after/);
    expect(g).not.toMatch(/150 k/);
  });

  describe('gescaffoldet', () => {
    let repo: string;
    beforeEach(() => { repo = mkdtempSync(join(tmpdir(), 'gc-md-ctx-')); });
    afterEach(() => rmSync(repo, { recursive: true, force: true }));
    it('GRAPHCODE.md traegt die Grenze der Config', async () => {
      writeFileSync(join(repo, 'graphcode.config.jsonc'), JSON.stringify({
        metricPolicy: DEFAULT_METRIC_POLICY, frameTextLanguage: 'de', importDoc: { maxTextChars: 100, maxPdfBytes: 100 }, contextLimitTokens: 170_000,
      }));
      await scaffold({ action: 'init', repoRoot: repo });
      expect(readFileSync(join(repo, 'GRAPHCODE.md'), 'utf8')).toMatch(/at about 170 k tokens/);
    });
  });
});
