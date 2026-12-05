/**
 * TEST CR-GC-1101 — die JSON-Zusammenfassung von `import-sysml` kommt auch durch eine Pipe vollstaendig an.
 *
 * Ursache: `process.stderr.write(text)` und danach sofort `process.exit()`. Eine Pipe nimmt auf macOS rund 64 KB
 * auf, der Rest eines groesseren Textes ging mit dem Exit verloren; in eine Datei geschrieben war er vollstaendig.
 * Geprueft wird das gebaute `dist/cli.js` in einem Temp-Repo, mit einer Pipe und mit einer Datei als stderr.
 *
 * @author andreas@siglochconsulting
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { spawn, spawnSync } from 'node:child_process';
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BEISPIEL, legeRepoAn } from './fixtures/sysml-beispiel.js';

const CLI = join(import.meta.dirname, '..', 'dist', 'cli.js');
const KOPF = 'graphcode import-sysml: ';

describe('graphcode import-sysml: grosse Ausgabe (CR-GC-1101)', () => {
  let repo: string;
  let datei: string;

  beforeEach(() => {
    repo = legeRepoAn(mkdtempSync(join(tmpdir(), 'graphcode-pipe-')), BEISPIEL);
    datei = join(repo, 'gross.sysml');
    // Je `attribute def` ein Befund ohne Abbildung: 1 500 Befunde ergeben weit mehr als die 64 KB einer Pipe.
    const zeilen = Array.from({ length: 1500 }, (_, i) => `  attribute def Groesse${i};`);
    writeFileSync(datei, `package Gross {\n${zeilen.join('\n')}\n}\n`);
  });

  afterEach(() => rmSync(repo, { recursive: true, force: true }));

  const nachDatei = (): string => {
    const aus = join(repo, 'stderr.txt');
    const fd = openSync(aus, 'w');
    const r = spawnSync('node', [CLI, 'import-sysml', datei], { cwd: repo, stdio: ['ignore', 'ignore', fd] });
    closeSync(fd);
    expect(r.status).toBe(0);
    return readFileSync(aus, 'utf8');
  };

  const nachPipe = (): Promise<string> =>
    new Promise((fertig, fehler) => {
      const kind = spawn('node', [CLI, 'import-sysml', datei], { cwd: repo, stdio: ['ignore', 'ignore', 'pipe'] });
      const teile: Buffer[] = [];
      kind.stderr.on('data', (t: Buffer) => teile.push(t));
      kind.on('error', fehler);
      kind.on('close', (code) => (code === 0 ? fertig(Buffer.concat(teile).toString('utf8')) : fehler(new Error(`Exit ${code}`))));
    });

  it('die Ausgabe ist groesser als eine Pipe', () => {
    expect(Buffer.byteLength(nachDatei())).toBeGreaterThan(65_536 * 2);
  });

  it('durch eine Pipe kommt dieselbe Ausgabe an wie in eine Datei, und sie ist gueltiges JSON', async () => {
    const ausDatei = nachDatei();
    const ausPipe = await nachPipe();
    expect(Buffer.byteLength(ausPipe)).toBe(Buffer.byteLength(ausDatei));
    const json = JSON.parse(ausPipe.slice(KOPF.length)) as { befunde: unknown[] };
    expect(json.befunde.length).toBeGreaterThanOrEqual(1500);
  }, 60_000);
});
