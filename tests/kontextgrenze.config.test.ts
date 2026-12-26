/**
 * TEST-kontextgrenze-config (CR-GC-1192, REQ-sitzung-einstieg) — die Kontextgrenze steht genau einmal
 * in der Repo-Config: Schluessel `contextLimitTokens`, ganze Zahl ab 100000 (darunter nimmt Claude Code
 * den Wert nicht an), Startwert aus DEFAULT_CONFIG. Gelesen wird sie ueber `loadGraphcodeConfig`.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DEFAULT_METRIC_POLICY } from '@sigloch/contracts/se';
import { CONFIG_FILENAME, ConfigError, DEFAULT_CONFIG, loadGraphcodeConfig } from '../src/kernel/config.js';

const rumpf = { metricPolicy: DEFAULT_METRIC_POLICY, frameTextLanguage: 'de', importDoc: { maxTextChars: 100, maxPdfBytes: 100 } };

function quellen(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? quellen(p) : p.endsWith('.ts') ? [p] : [];
  });
}

describe('TEST-kontextgrenze-config: contextLimitTokens (CR-GC-1192)', () => {
  let repo: string;
  beforeEach(() => { repo = mkdtempSync(join(tmpdir(), 'gc-ctxlimit-')); });
  afterEach(() => rmSync(repo, { recursive: true, force: true }));
  const schreibe = (extra: Record<string, unknown>) =>
    writeFileSync(join(repo, CONFIG_FILENAME), JSON.stringify({ ...rumpf, ...extra }));

  it('Startwert 200000, wenn die Datei fehlt oder den Schluessel nicht traegt', () => {
    expect(DEFAULT_CONFIG.contextLimitTokens).toBe(200_000);
    expect(loadGraphcodeConfig(repo).config.contextLimitTokens).toBe(200_000);
    schreibe({});
    expect(loadGraphcodeConfig(repo).config.contextLimitTokens).toBe(200_000);
  });

  it('der Wert der Datei gilt', () => {
    schreibe({ contextLimitTokens: 180_000 });
    expect(loadGraphcodeConfig(repo).config.contextLimitTokens).toBe(180_000);
  });

  it.each([99_999, 150_000.5, '200000', 0, -1])('ungueltiger Wert %s bricht mit Pfad und Feld ab', (wert) => {
    schreibe({ contextLimitTokens: wert });
    expect(() => loadGraphcodeConfig(repo)).toThrow(ConfigError);
    expect(() => loadGraphcodeConfig(repo)).toThrow(/contextLimitTokens/);
  });

  it('genau 100000 ist erlaubt', () => {
    schreibe({ contextLimitTokens: 100_000 });
    expect(loadGraphcodeConfig(repo).config.contextLimitTokens).toBe(100_000);
  });

  it('die Zahl 200000 steht in src/ genau einmal', () => {
    const treffer = quellen(join(__dirname, '..', 'src')).flatMap((f) =>
      readFileSync(f, 'utf8').split('\n').filter((z) => /\b200_?000\b/.test(z)).map((z) => `${f}: ${z.trim()}`),
    );
    expect(treffer).toHaveLength(1);
    expect(treffer[0]).toContain('config.ts');
  });
});
