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
import { CONFIG_FILENAME, ConfigError, DEFAULT_CONFIG, loadGraphcodeConfig } from '../src/kernel/config.js';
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
    '  "frameTextLanguage": "de",',
    '  "importDoc": { "maxTextChars": 100, "maxPdfBytes": 100 }',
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
    expect(policyNachziehen({ repoRoot: root })).toEqual(['metricPolicy.needNameTerms']);

    const neu = readFileSync(join(root, CONFIG_FILENAME), 'utf8');
    for (const zeile of text.split('\n')) expect(neu).toContain(zeile);
    expect(neu).toMatch(/\/\/ needNameTerms: Startwert aus @sigloch\/contracts/);

    const geladen = loadGraphcodeConfig(root).config.metricPolicy;
    expect(geladen.needNameTerms).toEqual(DEFAULT_METRIC_POLICY.needNameTerms);
    expect(geladen.instability).toBeNull();
  });

  it('dry schreibt nichts, meldet aber das fehlende Feld', () => {
    const { root, text } = alteConfig();
    expect(policyNachziehen({ repoRoot: root, options: { dry: true } })).toEqual(['metricPolicy.needNameTerms']);
    expect(readFileSync(join(root, CONFIG_FILENAME), 'utf8')).toBe(text);
  });

  it('ein gesetztes Feld wird nie ueberschrieben, auch nicht null', () => {
    const { root } = alteConfig();
    const pfad = join(root, CONFIG_FILENAME);
    writeFileSync(pfad, readFileSync(pfad, 'utf8').replace('"metricPolicy": {', '"metricPolicy": {\n    "needNameTerms": null,'));
    const vorher = readFileSync(pfad, 'utf8');
    expect(policyNachziehen({ repoRoot: root })).toEqual([]);
    expect(readFileSync(pfad, 'utf8')).toBe(vorher);
  });

  it('CR-GC-937: Config ohne metricPolicy meldet keinen Mangel und bleibt unveraendert', () => {
    const root = mkdtempSync(join(tmpdir(), 'graphcode-nachziehen-'));
    roots.push(root);
    const pfad = join(root, CONFIG_FILENAME);
    writeFileSync(pfad, '{ "knowledgeFile": "~/w.md", "frameTextLanguage": "de", "importDoc": { "maxTextChars": 100, "maxPdfBytes": 100 } }');
    expect(policyNachziehen({ repoRoot: root, options: { dry: true } })).toEqual([]);
    expect(policyNachziehen({ repoRoot: root })).toEqual([]);
    expect(readFileSync(pfad, 'utf8')).toBe('{ "knowledgeFile": "~/w.md", "frameTextLanguage": "de", "importDoc": { "maxTextChars": 100, "maxPdfBytes": 100 } }');
  });

  it('ohne Config gibt es nichts nachzuziehen', () => {
    const root = mkdtempSync(join(tmpdir(), 'graphcode-nachziehen-'));
    roots.push(root);
    expect(policyNachziehen({ repoRoot: root })).toEqual([]);
  });

  it('upgrade --refresh-only (scaffold update) zieht die Config nach und meldet es', async () => {
    const { root } = alteConfig();
    const res = await scaffold({ action: 'update', repoRoot: root });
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
    const res = await scaffold({ action: 'update', repoRoot: root });
    expect(res.updated).toContain(`${CONFIG_FILENAME}#frameTextLanguage`);
    expect(res.updated).toContain(`${CONFIG_FILENAME}#importDoc`);

    expect(loadGraphcodeConfig(root).config.frameTextLanguage).toBe('de');
    expect(loadGraphcodeConfig(root).config.importDoc).toEqual(DEFAULT_CONFIG.importDoc);
    const neu = readFileSync(pfad, 'utf8');
    for (const zeile of OHNE_FELD.split('\n')) expect(neu).toContain(zeile);
    expect(loadGraphcodeConfig(root).config.focusThreshold).toBe(0.7);

    await scaffold({ action: 'update', repoRoot: root });
    expect(readFileSync(pfad, 'utf8')).toBe(neu);
  });

  it('ein vorhandenes Feld bleibt byte-gleich, auch "en"', () => {
    const text = '{ "frameTextLanguage": "en", "importDoc": { "maxTextChars": 5, "maxPdfBytes": 6 } }';
    const { root, pfad } = ohneFeld(text);
    expect(policyNachziehen({ repoRoot: root })).toEqual([]);
    expect(readFileSync(pfad, 'utf8')).toBe(text);
  });

  it('dry meldet das Feld und schreibt nichts', () => {
    const { root, pfad } = ohneFeld();
    expect(policyNachziehen({ repoRoot: root, options: { dry: true } })).toEqual(['frameTextLanguage', 'importDoc']);
    expect(readFileSync(pfad, 'utf8')).toBe(OHNE_FELD);
  });

  it('CR-GC-910: fehlt nur importDoc, trägt das Nachziehen den Standard ein und lässt den Rest zeichengleich', () => {
    const text = '{ "frameTextLanguage": "en" }';
    const { root, pfad } = ohneFeld(text);
    expect(policyNachziehen({ repoRoot: root })).toEqual(['importDoc']);
    expect(loadGraphcodeConfig(root).config.importDoc).toEqual(DEFAULT_CONFIG.importDoc);
    expect(loadGraphcodeConfig(root).config.frameTextLanguage).toBe('en');
    expect(readFileSync(pfad, 'utf8')).toContain(text.slice(1, -1).trim());
  });

  it('beide Felder fehlen: beide werden in einem Lauf eingetragen', () => {
    const text = '{ "metricPolicy": { "instability": null } }';
    const { root } = ohneFeld(text);
    const fehlend = policyNachziehen({ repoRoot: root });
    expect(fehlend).toContain('frameTextLanguage');
    expect(fehlend).toContain('metricPolicy.needNameTerms');
    expect(loadGraphcodeConfig(root).config.frameTextLanguage).toBe('de');
  });
});
