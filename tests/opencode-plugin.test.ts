/**
 * CR-GC-1169 — graphcode legt nichts mehr ins Eingabefeld des Nutzers. Das OpenCode-Plugin
 * `graphcode-vorschlag.js` (CR-GC-732) entfaellt: der Agent steuert, graphcode ist das Gummiband
 * (die Liste `offenePunkte` an der Mutationsantwort). `init` legt die Datei nicht mehr an, `update` und
 * `remove` nehmen eine frueher ausgelieferte mit; ein fremdes Plugin im Ordner bleibt.
 *
 * Installiert/entfernt wird echt (Dateisystem).
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scaffold } from '../src/surface/scaffold.js';
import { OPENCODE_PLUGIN } from '../src/surface/scaffold-templates.js';

let repo: string;
beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'gc-ocplugin-'));
});
afterEach(() => {
  rmSync(repo, { recursive: true, force: true });
});

/** Die Datei, wie frueher ausgeliefert — im Ziel-Repo eines Nutzers, der vor CR-GC-1169 installiert hat. */
const altesPlugin = () => {
  const ziel = join(repo, OPENCODE_PLUGIN);
  mkdirSync(join(repo, '.opencode', 'plugin'), { recursive: true });
  writeFileSync(ziel, '// graphcode — Vorschlag an den Nutzer (CR-GC-729/732)\nexport const GraphcodeVorschlag = async () => ({});\n', 'utf8');
  return ziel;
};

describe('CR-GC-1169: kein Plugin mehr, das ins Eingabefeld schreibt', () => {
  it('init legt das Plugin nicht an', async () => {
    const res = await scaffold({ action: 'init', repoRoot: repo });
    expect(existsSync(join(repo, OPENCODE_PLUGIN))).toBe(false);
    expect([...res.created, ...res.updated, ...res.preserved]).not.toContain(OPENCODE_PLUGIN);
  });

  it('update nimmt eine frueher ausgelieferte Datei mit und meldet es', async () => {
    await scaffold({ action: 'init', repoRoot: repo });
    const ziel = altesPlugin();
    const res = await scaffold({ action: 'update', repoRoot: repo });
    expect(existsSync(ziel)).toBe(false);
    expect(res.removed).toContain(OPENCODE_PLUGIN);
    // Der leere Ordner geht mit, die uebrigen OpenCode-Dateien (Skills) bleiben.
    expect(existsSync(join(repo, '.opencode', 'plugin'))).toBe(false);
    expect(existsSync(join(repo, '.opencode', 'skills'))).toBe(true);
  });

  it('update laesst ein fremdes Plugin stehen', async () => {
    await scaffold({ action: 'init', repoRoot: repo });
    altesPlugin();
    const fremd = join(repo, '.opencode', 'plugin', 'mein-plugin.js');
    writeFileSync(fremd, 'export const Mein = async () => ({});\n', 'utf8');
    await scaffold({ action: 'update', repoRoot: repo });
    expect(readdirSync(join(repo, '.opencode', 'plugin'))).toEqual(['mein-plugin.js']);
  });

  it('remove nimmt eine vorhandene Datei weiter mit; ein fremdes Plugin bleibt, leere Ordner gehen', async () => {
    await scaffold({ action: 'init', repoRoot: repo });
    altesPlugin();
    const fremd = join(repo, '.opencode', 'plugin', 'mein-plugin.js');
    writeFileSync(fremd, 'export const Mein = async () => ({});\n', 'utf8');
    await scaffold({ action: 'remove', repoRoot: repo });
    expect(existsSync(join(repo, OPENCODE_PLUGIN))).toBe(false);
    expect(readdirSync(join(repo, '.opencode', 'plugin'))).toEqual(['mein-plugin.js']);
    rmSync(fremd);
    await scaffold({ action: 'init', repoRoot: repo });
    altesPlugin();
    await scaffold({ action: 'remove', repoRoot: repo });
    expect(existsSync(join(repo, '.opencode'))).toBe(false);
  });

  it('das Paket liefert die Datei nicht mehr aus: nicht im Quellbaum, nicht in `files`', () => {
    const wurzel = fileURLToPath(new URL('..', import.meta.url));
    expect(existsSync(join(wurzel, OPENCODE_PLUGIN))).toBe(false);
    const pkg = JSON.parse(readFileSync(join(wurzel, 'package.json'), 'utf8')) as { files: string[] };
    expect(pkg.files.filter((f) => f.includes('opencode'))).toEqual([]);
  });
});
