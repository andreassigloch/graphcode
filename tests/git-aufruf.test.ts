/**
 * CR-GC-1256 — der eine Zugang zu git: Ausgabe, Arbeitsordner, Fehlerausgabe und Puffergrenze.
 * Echtes git in einem Wegwerf-Verzeichnis.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rufeGit } from '../src/projections/git.js';

let dir: string;
beforeAll(() => {
  dir = realpathSync(mkdtempSync(join(tmpdir(), 'gc-git-')));
  rufeGit({ argumente: ['init', '-q'], ordner: dir });
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe('rufeGit', () => {
  it('liefert die Standardausgabe unveraendert, mit Arbeitsordner oder mit -C', () => {
    expect(rufeGit({ argumente: ['rev-parse', '--show-toplevel'], ordner: dir })).toBe(`${dir}\n`);
    expect(rufeGit({ argumente: ['-C', dir, 'rev-parse', '--show-toplevel'] })).toBe(`${dir}\n`);
  });

  it('wirft bei Fehlschlag; erfasste Fehlerausgabe steht an der Ausnahme und in der Meldung', () => {
    let fehler: (Error & { status?: number; stderr?: string }) | undefined;
    try {
      rufeGit({ argumente: ['rev-parse', '--verify', 'gibtsnicht'], ordner: dir, fehlerausgabeErfassen: true });
    } catch (e) {
      fehler = e as Error;
    }
    expect(fehler?.status).toBe(128);
    expect(fehler?.stderr).toContain('fatal:');
    expect(fehler?.message).toContain('Command failed: git rev-parse --verify gibtsnicht');
    expect(fehler?.message).toContain('fatal:');
  });

  it('wirft, wenn die Ausgabe die Puffergrenze ueberschreitet', () => {
    expect(() => rufeGit({ argumente: ['rev-parse', '--show-toplevel'], ordner: dir, maxPuffer: 2 })).toThrow('ENOBUFS');
  });

  it('ohne Angabe gilt die Puffergrenze von Node (1 MB)', () => {
    writeFileSync(join(dir, 'gross.txt'), 'x'.repeat(2 * 1024 * 1024));
    const sha = rufeGit({ argumente: ['hash-object', '-w', 'gross.txt'], ordner: dir }).trim();
    const lesen = { argumente: ['cat-file', 'blob', sha], ordner: dir };
    expect(() => rufeGit(lesen)).toThrow('ENOBUFS');
    expect(rufeGit({ ...lesen, maxPuffer: 4 * 1024 * 1024 })).toHaveLength(2 * 1024 * 1024);
  });

  it('lehnt eine Anfrage mit falscher Form ab', () => {
    expect(() => rufeGit({ argumente: 'status' } as never)).toThrow();
  });
});
