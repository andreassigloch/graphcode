/**
 * TEST-kontextgrenze-scaffold (CR-GC-1192, REQ-sitzung-einstieg) — aus dem einen Wert `contextLimitTokens`
 * erzeugen init/upgrade zwei Stellen in `.claude/settings.json` des Ziel-Repos: das Argument des Hooks
 * warn-context-size.sh und den obersten Schluessel `autoCompactWindow`; remove nimmt beide weg.
 * opencode kennt keine Grenze in Token: nichts wird geschrieben, ein Satz meldet es.
 * Die eigene settings.json dieses Repos ist die Vorlage des Pakets und weicht nicht vom Startwert ab.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DEFAULT_METRIC_POLICY } from '@sigloch/contracts/se';
import { scaffold } from '../src/surface/scaffold.js';
import { DEFAULT_CONFIG } from '../src/kernel/config.js';
import { executeInit, formatInit } from '../src/surface/init-verb.js';
import { mergedSettingsContent, OPENCODE_CONTEXT_NOTE } from '../src/surface/scaffold-templates.js';

type Settings = { autoCompactWindow?: unknown; hooks?: Record<string, Array<{ hooks?: Array<{ command?: string }> }>>; [k: string]: unknown };
const SETTINGS = join('.claude', 'settings.json');
const lies = (repo: string): Settings => JSON.parse(readFileSync(join(repo, SETTINGS), 'utf8'));
const hookArg = (s: Settings): string | undefined => {
  const cmds = (s.hooks?.UserPromptSubmit ?? []).flatMap((e) => (e.hooks ?? []).map((h) => h.command ?? ''));
  return cmds.find((c) => c.includes('warn-context-size.sh'))?.match(/" (\d+)$/)?.[1];
};

describe('TEST-kontextgrenze-scaffold: ein Wert, zwei Stellen (CR-GC-1192)', () => {
  let repo: string;
  beforeEach(() => { repo = mkdtempSync(join(tmpdir(), 'gc-ctxscaf-')); });
  afterEach(() => rmSync(repo, { recursive: true, force: true }));
  const config = (limit?: number) =>
    writeFileSync(join(repo, 'graphcode.config.jsonc'), JSON.stringify({
      metricPolicy: DEFAULT_METRIC_POLICY, frameTextLanguage: 'de', importDoc: { maxTextChars: 100, maxPdfBytes: 100 },
      ...(limit === undefined ? {} : { contextLimitTokens: limit }),
    }));

  it('init ohne Schluessel: Startwert an beiden Stellen', async () => {
    await scaffold({ action: 'init', repoRoot: repo });
    const s = lies(repo);
    expect(s.autoCompactWindow).toBe(DEFAULT_CONFIG.contextLimitTokens);
    expect(hookArg(s)).toBe(String(DEFAULT_CONFIG.contextLimitTokens));
  });

  it('init mit Schluessel: der Wert der Config an beiden Stellen', async () => {
    config(170_000);
    await scaffold({ action: 'init', repoRoot: repo });
    const s = lies(repo);
    expect(s.autoCompactWindow).toBe(170_000);
    expect(hookArg(s)).toBe('170000');
  });

  it('update zieht eine geaenderte Config nach; ein zweiter Lauf aendert nichts', async () => {
    config(170_000);
    await scaffold({ action: 'init', repoRoot: repo });
    config(190_000);
    await scaffold({ action: 'update', repoRoot: repo });
    const roh = readFileSync(join(repo, SETTINGS), 'utf8');
    expect(lies(repo).autoCompactWindow).toBe(190_000);
    expect(hookArg(lies(repo))).toBe('190000');
    await scaffold({ action: 'update', repoRoot: repo });
    expect(readFileSync(join(repo, SETTINGS), 'utf8')).toBe(roh);
  });

  it('ein fremder Schluessel bleibt, ein eigener autoCompactWindow wird vom erzeugten Wert abgeloest', () => {
    const merged = JSON.parse(mergedSettingsContent(JSON.stringify({ model: 'x', autoCompactWindow: 123_456 }), null, 200_000)) as Settings;
    expect(merged.model).toBe('x');
    expect(merged.autoCompactWindow).toBe(200_000);
  });

  it('remove nimmt Hook-Argument und autoCompactWindow weg, fremde Schluessel bleiben', async () => {
    await scaffold({ action: 'init', repoRoot: repo });
    const abs = join(repo, SETTINGS);
    expect(lies(repo).autoCompactWindow).toBe(DEFAULT_CONFIG.contextLimitTokens);
    writeFileSync(abs, JSON.stringify({ ...lies(repo), model: 'x' }, null, 2) + '\n');
    await scaffold({ action: 'remove', repoRoot: repo });
    expect(lies(repo)).toEqual({ model: 'x' });
  });

  it('remove laesst einen autoCompactWindow, der nicht der erzeugte Wert ist', async () => {
    await scaffold({ action: 'init', repoRoot: repo });
    writeFileSync(join(repo, SETTINGS), JSON.stringify({ ...lies(repo), autoCompactWindow: 123_456 }, null, 2) + '\n');
    await scaffold({ action: 'remove', repoRoot: repo });
    expect(lies(repo)).toEqual({ autoCompactWindow: 123_456 });
  });

  it('opencode: nichts zur Grenze geschrieben, init meldet es in einem Satz', async () => {
    config(170_000);
    await scaffold({ action: 'init', repoRoot: repo });
    expect(readFileSync(join(repo, 'opencode.json'), 'utf8')).not.toMatch(/170000|compaction|autoCompact/);
    const text = formatInit(await executeInit({ repoRoot: repo }, { run: () => ({ status: 0, stdout: '', stderr: '' }), onPath: () => false }));
    expect(OPENCODE_CONTEXT_NOTE).toMatch(/OpenCode/);
    expect(OPENCODE_CONTEXT_NOTE.split('\n')).toHaveLength(1);
    expect(text).toContain(OPENCODE_CONTEXT_NOTE);
  });

  it('die eigene settings.json (Vorlage des Pakets) traegt den Startwert an beiden Stellen', () => {
    const eigene = JSON.parse(readFileSync(join(__dirname, '..', SETTINGS), 'utf8')) as Settings;
    expect(eigene.autoCompactWindow).toBe(DEFAULT_CONFIG.contextLimitTokens);
    expect(hookArg(eigene)).toBe(String(DEFAULT_CONFIG.contextLimitTokens));
    expect(existsSync(join(__dirname, '..', SETTINGS))).toBe(true);
  });
});
