/**
 * CR-GC-1158 — `graphcode update` (= `upgrade --refresh-only`) ergänzt den Absatz „Zusammenarbeit“ in einer
 * bestehenden CLAUDE.md, wenn er fehlt, lässt den eigenen Text byte-gleich stehen, ändert bei vorhandenem
 * Absatz nichts, ersetzt nur den Absatz, wenn er in älterer Fassung steht, und bricht bei halber Marke ab.
 *
 * TEST-claude-md-zusammenarbeit-update
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scaffold } from '../src/surface/scaffold.js';

const EIGEN = '# Mein Repo\n\nNur ein Satz, von Hand.\n\n- Regel eins\n- Regel zwei ohne Zeilenende am Schluss';
const ANFANG = '<!-- graphcode:zusammenarbeit -->';
const ENDE = '<!-- /graphcode:zusammenarbeit -->';

describe('update ergänzt den Absatz Zusammenarbeit (CR-GC-1158)', () => {
  let repo: string;
  const md = () => readFileSync(join(repo, 'CLAUDE.md'), 'utf8');
  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), 'graphcode-claudemd-up-'));
  });
  afterEach(() => {
    rmSync(repo, { recursive: true, force: true });
  });

  it('fehlende CLAUDE.md: update legt sie mit dem Absatz an', async () => {
    const res = await scaffold({ action: 'update', repoRoot: repo });
    expect(existsSync(join(repo, 'CLAUDE.md'))).toBe(true);
    expect(md()).toContain('# Zusammenarbeit');
    expect(res.created).toContain('CLAUDE.md');
  });
  it('CLAUDE.md ohne Absatz: der Absatz hängt hinten an, der eigene Text bleibt byte-gleich davor', async () => {
    writeFileSync(join(repo, 'CLAUDE.md'), EIGEN, 'utf8');
    const res = await scaffold({ action: 'update', repoRoot: repo });
    const nachher = md();
    expect(nachher.startsWith(EIGEN)).toBe(true);
    expect(nachher.slice(EIGEN.length)).toMatch(/^\n\n<!-- graphcode:zusammenarbeit -->\n# Zusammenarbeit\n/);
    expect(nachher.match(/# Zusammenarbeit/g)?.length).toBe(1);
    expect(res.updated).toContain('CLAUDE.md');
  });
  it('CLAUDE.md mit Absatz: keine Änderung, der Bericht nennt sie als bewahrt', async () => {
    await scaffold({ action: 'init', repoRoot: repo });
    const vorher = md();
    const res = await scaffold({ action: 'update', repoRoot: repo });
    expect(md()).toBe(vorher);
    expect(res.preserved).toContain('CLAUDE.md');
    expect(res.updated).not.toContain('CLAUDE.md');
  });
  it('zweiter Lauf: nach dem Anhängen ändert ein weiterer update nichts', async () => {
    writeFileSync(join(repo, 'CLAUDE.md'), EIGEN + '\n', 'utf8');
    await scaffold({ action: 'update', repoRoot: repo });
    const nachErstem = md();
    expect(nachErstem).toContain('# Zusammenarbeit');
    const res = await scaffold({ action: 'update', repoRoot: repo });
    expect(md()).toBe(nachErstem);
    expect(res.updated).not.toContain('CLAUDE.md');
    expect(res.created).not.toContain('CLAUDE.md');
  });
  it('älterer Absatz zwischen den Marken: nur er wird ersetzt, der Text davor und danach bleibt', async () => {
    const davor = '# Eigen oben\n\nText oben.\n\n';
    const danach = '\n\n# Eigen unten\n\nText unten.\n';
    writeFileSync(join(repo, 'CLAUDE.md'), `${davor}${ANFANG}\n# Zusammenarbeit\nalte Fassung\n${ENDE}${danach}`, 'utf8');
    await scaffold({ action: 'update', repoRoot: repo });
    const nachher = md();
    expect(nachher.startsWith(davor + ANFANG)).toBe(true);
    expect(nachher.endsWith(ENDE + danach)).toBe(true);
    expect(nachher).not.toContain('alte Fassung');
    expect(nachher).toContain('Ich definiere Use Cases.');
    expect(nachher.match(/# Zusammenarbeit/g)?.length).toBe(1);
  });
  it('eine halbe Marke bricht mit Pfad und Grund ab und ändert die Datei nicht', async () => {
    const kaputt = `# Eigen\n\n${ANFANG}\n# Zusammenarbeit\nohne Ende\n`;
    writeFileSync(join(repo, 'CLAUDE.md'), kaputt, 'utf8');
    await expect(scaffold({ action: 'update', repoRoot: repo })).rejects.toThrow(/CLAUDE\.md.*Marke/);
    expect(md()).toBe(kaputt);
  });
});
