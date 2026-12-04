/**
 * CR-GC-915 — eine Config, die vor einem neuen Pflichtfeld der Metrik-Policy entstand, wird von
 * `graphcode upgrade` (Schritt `--refresh-only`, intern `scaffold(update)`) nachgezogen, statt den Host am Start
 * zu brechen.
 *
 * Der gemessene Mangel: contracts 12.12 macht `needNameTerms` zum Pflichtfeld (CR-SM-434). Alle
 * 14 `graphcode.config.jsonc` der Familie trugen es nicht; `loadGraphcodeConfig` warf
 * `ConfigError`, der Host startete nicht. Echte Dateien im tmp-Verzeichnis, keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DEFAULT_METRIC_POLICY } from '@sigloch/contracts/se';
import { CONFIG_FILENAME, ConfigError, loadGraphcodeConfig } from '../src/kernel/config.js';
import { policyNachziehen } from '../src/surface/config-nachziehen.js';
import { scaffold } from '../src/surface/scaffold.js';

const roots: string[] = [];
afterEach(() => { for (const r of roots.splice(0)) rmSync(r, { recursive: true, force: true }); });

/** Eine Config wie vor CR-SM-434: vollstaendig bis auf `needNameTerms`, mit Kommentar. */
function alteConfig(): { root: string; text: string } {
  const root = mkdtempSync(join(tmpdir(), 'graphcode-nachziehen-'));
  roots.push(root);
  const { needNameTerms: _weg, ...alt } = DEFAULT_METRIC_POLICY;
  const policy = { ...alt, instability: null };
  const text = [
    '// Repo-Config',
    '{',
    '  "metricPolicy": {',
    '    // MT-01 still: gesetzt, nicht gemessen',
    ...Object.entries(policy).map(([k, v]) => `    "${k}": ${JSON.stringify(v)},`),
    '  },',
    '  "focusThreshold": 0.8,',
    '  "frameTextLanguage": "de"',
    '}',
    '',
  ].join('\n');
  writeFileSync(join(root, CONFIG_FILENAME), text);
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'probe', version: '0.0.0' }));
  return { root, text };
}

describe('CR-GC-915: fehlende Policy-Felder nachziehen', () => {
  it('Ausgangslage: die alte Config bricht das Laden', () => {
    const { root } = alteConfig();
    expect(() => loadGraphcodeConfig(root)).toThrow(ConfigError);
  });

  it('traegt needNameTerms mit dem Startwert ein, alles andere bleibt zeichengleich', () => {
    const { root, text } = alteConfig();
    expect(policyNachziehen(root)).toEqual(['metricPolicy.needNameTerms']);

    const neu = readFileSync(join(root, CONFIG_FILENAME), 'utf8');
    for (const zeile of text.split('\n')) expect(neu).toContain(zeile);
    expect(neu).toMatch(/\/\/ needNameTerms: Startwert aus @sigloch\/contracts/);

    const geladen = loadGraphcodeConfig(root).config.metricPolicy;
    expect(geladen.needNameTerms).toEqual(DEFAULT_METRIC_POLICY.needNameTerms);
    expect(geladen.instability).toBeNull();
  });

  it('dry schreibt nichts, meldet aber das fehlende Feld', () => {
    const { root, text } = alteConfig();
    expect(policyNachziehen(root, { dry: true })).toEqual(['metricPolicy.needNameTerms']);
    expect(readFileSync(join(root, CONFIG_FILENAME), 'utf8')).toBe(text);
  });

  it('ein gesetztes Feld wird nie ueberschrieben, auch nicht null', () => {
    const { root } = alteConfig();
    const pfad = join(root, CONFIG_FILENAME);
    writeFileSync(pfad, readFileSync(pfad, 'utf8').replace('"metricPolicy": {', '"metricPolicy": {\n    "needNameTerms": null,'));
    const vorher = readFileSync(pfad, 'utf8');
    expect(policyNachziehen(root)).toEqual([]);
    expect(readFileSync(pfad, 'utf8')).toBe(vorher);
  });

  it('CR-GC-937: Config ohne metricPolicy meldet keinen Mangel und bleibt unveraendert', () => {
    const root = mkdtempSync(join(tmpdir(), 'graphcode-nachziehen-'));
    roots.push(root);
    const pfad = join(root, CONFIG_FILENAME);
    writeFileSync(pfad, '{ "knowledgeFile": "~/w.md", "frameTextLanguage": "de" }');
    expect(policyNachziehen(root, { dry: true })).toEqual([]);
    expect(policyNachziehen(root)).toEqual([]);
    expect(readFileSync(pfad, 'utf8')).toBe('{ "knowledgeFile": "~/w.md", "frameTextLanguage": "de" }');
  });

  it('ohne Config gibt es nichts nachzuziehen', () => {
    const root = mkdtempSync(join(tmpdir(), 'graphcode-nachziehen-'));
    roots.push(root);
    expect(policyNachziehen(root)).toEqual([]);
  });

  it('upgrade --refresh-only (scaffold update) zieht die Config nach und meldet es', async () => {
    const { root } = alteConfig();
    const res = await scaffold('update', { repoRoot: root });
    expect(res.updated).toContain(`${CONFIG_FILENAME}#metricPolicy.needNameTerms`);
    expect(() => loadGraphcodeConfig(root)).not.toThrow();
  });
});

describe('CR-GC-1095: fehlendes frameTextLanguage nachziehen', () => {
  const OHNE_FELD = [
    '// Repo-Config { mit Klammer im Kommentar',
    '{',
    '  // bleibt erhalten',
    '  "focusThreshold": 0.7',
    '}',
    '',
  ].join('\n');

  function ohneFeld(text = OHNE_FELD): { root: string; pfad: string } {
    const root = mkdtempSync(join(tmpdir(), 'graphcode-nachziehen-'));
    roots.push(root);
    const pfad = join(root, CONFIG_FILENAME);
    writeFileSync(pfad, text);
    writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'probe', version: '0.0.0' }));
    return { root, pfad };
  }

  it('Ausgangslage: ohne das Feld scheitert das Laden', () => {
    const { root } = ohneFeld();
    expect(() => loadGraphcodeConfig(root)).toThrow(/frameTextLanguage/);
  });

  it('scaffold update (Einstieg von upgrade) traegt de ein, Kommentare bleiben, zweiter Lauf aendert nichts', async () => {
    const { root, pfad } = ohneFeld();
    const res = await scaffold('update', { repoRoot: root });
    expect(res.updated).toContain(`${CONFIG_FILENAME}#frameTextLanguage`);

    expect(loadGraphcodeConfig(root).config.frameTextLanguage).toBe('de');
    const neu = readFileSync(pfad, 'utf8');
    for (const zeile of OHNE_FELD.split('\n')) expect(neu).toContain(zeile);
    expect(loadGraphcodeConfig(root).config.focusThreshold).toBe(0.7);

    await scaffold('update', { repoRoot: root });
    expect(readFileSync(pfad, 'utf8')).toBe(neu);
  });

  it('ein vorhandenes Feld bleibt byte-gleich, auch "en"', () => {
    const text = '{ "frameTextLanguage": "en" }';
    const { root, pfad } = ohneFeld(text);
    expect(policyNachziehen(root)).toEqual([]);
    expect(readFileSync(pfad, 'utf8')).toBe(text);
  });

  it('dry meldet das Feld und schreibt nichts', () => {
    const { root, pfad } = ohneFeld();
    expect(policyNachziehen(root, { dry: true })).toEqual(['frameTextLanguage']);
    expect(readFileSync(pfad, 'utf8')).toBe(OHNE_FELD);
  });

  it('beide Felder fehlen: beide werden in einem Lauf eingetragen', () => {
    const text = '{ "metricPolicy": { "instability": null } }';
    const { root } = ohneFeld(text);
    const fehlend = policyNachziehen(root);
    expect(fehlend).toContain('frameTextLanguage');
    expect(fehlend).toContain('metricPolicy.needNameTerms');
    expect(loadGraphcodeConfig(root).config.frameTextLanguage).toBe('de');
  });
});
