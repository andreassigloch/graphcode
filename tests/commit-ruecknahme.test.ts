/**
 * TEST-commit-withdraws-results (CR-GC-1082) — der pre-commit-Hook nimmt die Testergebnisse betroffener TEST zurück.
 *
 * Echter Host (`dist/cli.js mcp` über MCP-stdio) in einem Wegwerf-Repo, echtes `git commit` mit dem echten Hook
 * `scripts/githooks/pre-commit`. Kein Mock. Setzt einen Build voraus.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, mkdtempSync, mkdirSync, rmSync, writeFileSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const GC_ROOT = join(__dirname, '..');
const CLI = join(GC_ROOT, 'dist', 'cli.js');
const PASSED = { result: 'passed', ranAt: '2026-12-01T07:00:00.000Z' };

const SNAPSHOT = {
  graphVersion: 1,
  elements: [
    { id: 'SYS-m', type: 'SYS', name: 'System', description: 'System.' },
    { id: 'MOD-m', type: 'MOD', name: 'Module', description: 'Module.', path: 'src/m' },
    { id: 'FUNC-a', type: 'FUNC', name: 'A', description: 'A.', realRef: { file: 'src/m/a.ts', symbol: 'a' } },
    { id: 'FUNC-b', type: 'FUNC', name: 'B', description: 'B.', realRef: { file: 'src/m/b.ts', symbol: 'b' } },
    { id: 'REQ-a', type: 'REQ', name: 'Req a', description: 'Req a.', kinds: ['functional'] },
    { id: 'REQ-b', type: 'REQ', name: 'Req b', description: 'Req b.', kinds: ['functional'] },
    { id: 'TEST-a', type: 'TEST', name: 'Test a', description: 'Test a.', testRefs: [{ file: 'tests/a.test.ts', tool: 'vitest', ...PASSED }] },
    { id: 'TEST-b', type: 'TEST', name: 'Test b', description: 'Test b.', testRefs: [{ file: 'tests/b.test.ts', tool: 'vitest', ...PASSED }] },
  ],
  traces: [
    { source: 'SYS-m', target: 'REQ-a', type: 'compose' },
    { source: 'SYS-m', target: 'REQ-b', type: 'compose' },
    { source: 'FUNC-a', target: 'MOD-m', type: 'allocate' },
    { source: 'FUNC-b', target: 'MOD-m', type: 'allocate' },
    { source: 'FUNC-a', target: 'REQ-a', type: 'satisfy' },
    { source: 'FUNC-b', target: 'REQ-b', type: 'satisfy' },
    { source: 'TEST-a', target: 'REQ-a', type: 'verify' },
    { source: 'TEST-b', target: 'REQ-b', type: 'verify' },
  ],
};

const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' });
const commit = (cwd: string, msg: string) =>
  spawnSync('git', ['-c', `core.hooksPath=${join(GC_ROOT, 'scripts', 'githooks')}`, 'commit', '-m', msg], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, VERIFY_MODEL_CMD: 'true' },
  });

describe('TEST-commit-withdraws-results: der Hook nimmt Ergebnisse zurück (CR-GC-1082)', () => {
  let repo: string;
  let client: Client | undefined;

  const ergebnisse = async (uid: string): Promise<Array<{ result?: string }>> => {
    const res = await client!.callTool({ name: 'graph_get_node', arguments: { uid } });
    const text = (res.content as Array<{ text: string }>)[0].text;
    return (JSON.parse(text).node?.attributes?.testRefs ?? []) as Array<{ result?: string }>;
  };

  beforeAll(() => {
    repo = realpathSync(mkdtempSync(join(tmpdir(), 'gc-rn-')));
    mkdirSync(join(repo, 'docs/graph'), { recursive: true });
    mkdirSync(join(repo, 'src/m'), { recursive: true });
    writeFileSync(join(repo, 'package.json'), JSON.stringify({ name: 'ruecknahme' }));
    // Wie in einem Repo nach `graphcode init` (CR-GC-1098): die Sichten sind ignoriert, nur das Modell ist versioniert.
    writeFileSync(join(repo, '.gitignore'), '.graphcode/*\ndocs/views/\n');
    writeFileSync(join(repo, 'docs/graph/ruecknahme.graph.json'), JSON.stringify(SNAPSHOT));
    writeFileSync(join(repo, 'src/m/a.ts'), 'export const a = 1;\n');
    writeFileSync(join(repo, 'src/m/b.ts'), 'export const b = 1;\n');
    // CR-GC-1194: ein passed braucht eine Datei mit lebendem Fall.
    mkdirSync(join(repo, 'tests'), { recursive: true });
    for (const n of ['a', 'b']) writeFileSync(join(repo, `tests/${n}.test.ts`), "it('x', () => {});\n");
    git(repo, 'init', '-q');
    git(repo, 'config', 'user.email', 't@example.invalid');
    git(repo, 'config', 'user.name', 't');
    git(repo, 'add', '-A');
    git(repo, '-c', 'core.hooksPath=/dev/null', 'commit', '-q', '-m', 'init');
  });

  afterAll(async () => {
    await client?.close();
    rmSync(repo, { recursive: true, force: true });
  });

  it('ohne Host bleibt der Commit moeglich und der Hook meldet es auf stderr', () => {
    writeFileSync(join(repo, 'src/m/a.ts'), 'export const a = 2;\n');
    git(repo, 'add', 'src/m/a.ts');
    const res = commit(repo, 'feat: ohne host');
    expect(res.status, res.stderr).toBe(0);
    expect(res.stderr).toMatch(/kein Host/);
  }, 120_000);

  it('mit Host nimmt der Commit das Ergebnis des betroffenen TEST zurueck, das des anderen bleibt', async () => {
    client = new Client({ name: 'ruecknahme-test', version: '1' });
    await client.connect(new StdioClientTransport({ command: process.execPath, args: [CLI, 'mcp'], cwd: repo, stderr: 'ignore' }));
    expect((await ergebnisse('TEST-a'))[0].result).toBe('passed');

    writeFileSync(join(repo, 'src/m/a.ts'), 'export const a = 3;\n');
    git(repo, 'add', 'src/m/a.ts');
    const res = commit(repo, 'feat: mit host');
    expect(res.status, res.stderr).toBe(0);
    expect(res.stderr).toMatch(/zurueckgenommen: TEST-a/);
    expect(res.stderr).toMatch(/\d+ ms/);

    expect((await ergebnisse('TEST-a'))[0].result).toBeUndefined();
    expect((await ergebnisse('TEST-b'))[0].result).toBe('passed');
  }, 120_000);

  it('der Commit traegt die Ruecknahme im Snapshot, der Baum bleibt sauber und der naechste Commit geht sofort', async () => {
    const marke = join(repo, '.graphcode', 'EXPORT_PENDING');
    // Stand nach dem vorigen Test: TEST-a ist zurueckgenommen. Ein neues Ergebnis kommt ueber den Host, wie nach einem Lauf.
    const bericht = join(repo, 'vitest.json');
    writeFileSync(
      bericht,
      JSON.stringify({ testResults: [{ name: join(repo, 'tests/a.test.ts'), status: 'passed', assertionResults: [{ status: 'passed' }] }] }),
    );
    await client!.callTool({ name: 'graph_test_ingest', arguments: { ingest: { art: 'report', report: readFileSync(bericht, 'utf8') }, consumerId: 'test' } });
    await client!.callTool({ name: 'graph_export', arguments: {} });
    git(repo, 'add', '-A');
    git(repo, '-c', 'core.hooksPath=/dev/null', 'commit', '-q', '-m', 'chore: Ergebnis wieder da');
    expect((await ergebnisse('TEST-a'))[0].result).toBe('passed');

    writeFileSync(join(repo, 'src/m/a.ts'), 'export const a = 4;\n');
    git(repo, 'add', 'src/m/a.ts');
    const res = commit(repo, 'feat: ruecknahme');
    expect(res.status, res.stderr).toBe(0);
    expect(res.stderr).toMatch(/zurueckgenommen: TEST-a/);

    // (1) gleich nach dem Hook: kein offener Export, nichts Ungestagtes
    expect(existsSync(marke), 'EXPORT_PENDING nach dem Hook').toBe(false);
    expect(git(repo, 'status', '--porcelain').trim(), 'Baum direkt nach dem Commit').toBe('');
    // (2) der Commit selbst traegt die Ruecknahme
    const snap = JSON.parse(git(repo, 'show', 'HEAD:docs/graph/ruecknahme.graph.json')) as { elements: Array<{ id: string; testRefs?: Array<{ result?: string }> }> };
    expect(snap.elements.find((e) => e.id === 'TEST-a')?.testRefs?.[0].result).toBeUndefined();
    // (2b) die Sichten stehen auf der Platte, aber weder im Commit noch im Index (CR-GC-1099)
    expect(existsSync(join(repo, 'docs/views/srs.md')), 'Sicht auf der Platte').toBe(true);
    expect(git(repo, 'show', '--name-only', '--format=', 'HEAD')).not.toMatch(/docs\/views/);
    expect(git(repo, 'ls-files', 'docs/views').trim(), 'versionierte Sichten').toBe('');
    // (3) der naechste Commit ist nicht gesperrt
    writeFileSync(join(repo, 'src/m/b.ts'), 'export const b = 2;\n');
    git(repo, 'add', 'src/m/b.ts');
    const zweiter = commit(repo, 'feat: gleich der naechste');
    expect(zweiter.status, zweiter.stderr).toBe(0);
    // (4) der verzoegerte Export des Hosts (Entprellung) schreibt nichts Neues in den Baum
    await new Promise((r) => setTimeout(r, 1000));
    expect(git(repo, 'status', '--porcelain').trim(), 'Baum nach der Entprellung').toBe('');
  }, 120_000);
});
