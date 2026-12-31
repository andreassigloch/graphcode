/**
 * CR-GC-1158 — `graphcode remove` nimmt nur den Absatz „Zusammenarbeit“ wieder heraus; eigener Text bleibt,
 * und eine CLAUDE.md, die nur aus dem Absatz besteht, verschwindet (restlos, REQ-repo-uninstall).
 *
 * TEST-claude-md-zusammenarbeit-remove
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scaffold } from '../src/surface/scaffold.js';

describe('remove nimmt den Absatz Zusammenarbeit heraus (CR-GC-1158)', () => {
  let repo: string;
  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), 'graphcode-claudemd-rm-'));
  });
  afterEach(() => {
    rmSync(repo, { recursive: true, force: true });
  });

  it('eine von init angelegte CLAUDE.md verschwindet', async () => {
    await scaffold({ action: 'init', repoRoot: repo });
    const res = await scaffold({ action: 'remove', repoRoot: repo });
    expect(existsSync(join(repo, 'CLAUDE.md'))).toBe(false);
    expect(res.removed).toContain('CLAUDE.md');
  });
  it('eine CLAUDE.md mit eigenem Text behält ihn byte-gleich, nur der Absatz geht', async () => {
    const eigen = '# Mein Repo\n\nVon Hand.\n';
    writeFileSync(join(repo, 'CLAUDE.md'), eigen, 'utf8');
    await scaffold({ action: 'init', repoRoot: repo });
    expect(readFileSync(join(repo, 'CLAUDE.md'), 'utf8')).toContain('# Zusammenarbeit');
    await scaffold({ action: 'remove', repoRoot: repo });
    expect(readFileSync(join(repo, 'CLAUDE.md'), 'utf8')).toBe(eigen);
  });
});
