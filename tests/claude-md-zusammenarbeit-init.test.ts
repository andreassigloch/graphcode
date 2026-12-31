/**
 * CR-GC-1158 — `graphcode init` schreibt in ein Repo ohne CLAUDE.md eine CLAUDE.md mit dem Absatz
 * „Zusammenarbeit“ (Wortlaut des Autors, wörtlich) und einem Satz, der GRAPHCODE.md nennt, ohne `@`.
 * Der Text steht einmal im Code (eine Konstante in src/surface/claude-md.ts).
 *
 * TEST-claude-md-zusammenarbeit-init
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scaffold } from '../src/surface/scaffold.js';

const ABSATZ = [
  '# Zusammenarbeit',
  'Ich definiere Use Cases. Alles andere verantwortest du.',
  '',
  'Zu mir kommst du nur in zwei Fällen:',
  '1. Ein neuer Use Case: Du formulierst ihn und wartest auf meine Freigabe.',
  '2. Eine Architekturentscheidung mit echtem Trade-off: Du legst mir zwei Optionen',
  '   mit Vor- und Nachteilen und deiner Empfehlung vor. Ich entscheide.',
  '',
  'Alles darunter entscheidest du selbst und hältst es im Modell fest.',
  'Wir sprechen über Use Cases, Optionen und Modell, nicht über Code. Den Stand berichtest du',
  'als Use Cases, Anforderungen und Module aus dem Modell, nicht als Dateien.',
  'Was sonst meine Freigabe braucht (Veröffentlichen, Regeltext, kostenpflichtiger Lauf), steht in',
  'der Tabelle „Wer stellt ab, wer gibt frei“ in `bok/docs/governance/ITEM-UND-CR.md`.',
].join('\n');

function dateien(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...dateien(p));
    else out.push(p);
  }
  return out;
}

describe('init schreibt CLAUDE.md mit dem Absatz Zusammenarbeit (CR-GC-1158)', () => {
  let repo: string;
  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), 'graphcode-claudemd-'));
  });
  afterEach(() => {
    rmSync(repo, { recursive: true, force: true });
  });

  it('im leeren Repo entsteht CLAUDE.md, und der Bericht nennt sie als angelegt', async () => {
    const res = await scaffold({ action: 'init', repoRoot: repo });
    expect(existsSync(join(repo, 'CLAUDE.md'))).toBe(true);
    expect(res.created).toContain('CLAUDE.md');
  });
  it('der Absatz steht wörtlich in der Datei', async () => {
    await scaffold({ action: 'init', repoRoot: repo });
    const md = readFileSync(join(repo, 'CLAUDE.md'), 'utf8');
    expect(md).toContain(ABSATZ);
  });
  it('ein Satz nennt GRAPHCODE.md, und keine erzeugte Datei trägt @GRAPHCODE.md', async () => {
    await scaffold({ action: 'init', repoRoot: repo });
    const md = readFileSync(join(repo, 'CLAUDE.md'), 'utf8');
    expect(md).toMatch(/`GRAPHCODE\.md`/);
    for (const f of dateien(repo)) {
      if (statSync(f).size > 2_000_000) continue;
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/@GRAPHCODE\.md/);
    }
  });
  it('der Text des Absatzes steht einmal im Code', () => {
    const treffer = dateien(join(__dirname, '..', 'src')).filter((f) =>
      /Ich definiere Use Cases\. Alles andere verantwortest du\./.test(readFileSync(f, 'utf8')),
    );
    expect(treffer.map((f) => f.slice(f.indexOf('/src/')))).toEqual(['/src/surface/claude-md.ts']);
  });
});
