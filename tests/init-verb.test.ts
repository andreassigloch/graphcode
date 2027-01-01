/**
 * TEST-init-verb (CR-GC-900, CR-GC-902) — `graphcode init` installiert die Abhaengigkeit und nennt dem
 * Menschen die naechsten Schritte. Der Scaffold laeuft echt in ein Temp-Repo; nur der
 * Paketmanager ist injiziert, damit der Test weder Netz noch Registry braucht. Die echte
 * Installation prueft der Smoke-Lauf im CR.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { executeInit, formatInit, packageManager, type Run, type OnPath } from '../src/surface/init-verb.js';
import { checkVerbArgs } from '../src/surface/cli-args.js';

describe('TEST-init-verb (CR-GC-900)', () => {
  let repo: string;
  let calls: string[];

  function runner(fail = false): Run {
    return (cmd, args, cwd) => {
      calls.push(`${cmd} ${args.join(' ')} @${cwd === repo ? 'repo' : cwd}`);
      return fail ? { status: 1, stdout: '', stderr: 'npm ERR! 404' } : { status: 0, stdout: '', stderr: '' };
    };
  }

  const nurClaude: OnPath = (p) => p === 'claude';
  const keins: OnPath = () => false;

  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), 'gc-init-verb-'));
    calls = [];
  });
  afterEach(() => rmSync(repo, { recursive: true, force: true }));

  it('scaffoldet, traegt die Abhaengigkeit ein und installiert sie im Repo', async () => {
    const report = await executeInit({ repoRoot: repo }, { run: runner(), onPath: nurClaude });
    expect(existsSync(join(repo, '.mcp.json'))).toBe(true);
    expect(existsSync(join(repo, 'package.json'))).toBe(true);
    expect(calls).toEqual(['npm install @repo']);
    expect(report.installOk).toBe(true);
    expect(report.result.action).toBe('init');
  });

  it('nennt nach erfolgreicher Installation die vier naechsten Schritte', async () => {
    const text = formatInit(await executeInit({ repoRoot: repo }, { run: runner(), onPath: nurClaude }));
    expect(text).toContain('Installed @sigloch/graphcode (`npm install`)');
    expect(text).toContain('.graphcode/` to .gitignore');
    expect(text).toContain('Reload your agent host');
    expect(text).toContain('Read GRAPHCODE.md, then call graph_readiness');
    expect(text).toContain('Read GRAPHCODE-STEERING.md');
    expect(text).not.toContain('"created"');
  });

  it('fehlgeschlagene Installation: Meldung nennt den Befehl, Dateien bleiben stehen', async () => {
    const report = await executeInit({ repoRoot: repo }, { run: runner(true), onPath: nurClaude });
    const text = formatInit(report);
    expect(report.installOk).toBe(false);
    expect(text).toContain('Install failed: `npm install`');
    expect(text).toContain('npm ERR! 404');
    expect(text).not.toContain('Next steps');
    expect(existsSync(join(repo, '.mcp.json'))).toBe(true);
  });

  it('folgt der Lockdatei: pnpm und yarn statt npm', async () => {
    expect(packageManager(repo)).toBe('npm');
    writeFileSync(join(repo, 'yarn.lock'), '');
    expect(packageManager(repo)).toBe('yarn');
    writeFileSync(join(repo, 'pnpm-lock.yaml'), '');
    await executeInit({ repoRoot: repo }, { run: runner(), onPath: nurClaude });
    expect(calls).toEqual(['pnpm install @repo']);
  });

  it('nennt das gefundene Agent-Programm und traegt es im Bericht (CR-GC-902)', async () => {
    const report = await executeInit({ repoRoot: repo }, { run: runner(), onPath: nurClaude });
    expect(report.agentHosts).toEqual(['claude']);
    expect(formatInit(report)).toContain('Reload your agent host (found: Claude Code)');
  });

  it('ohne Agent-Programm: Hinweis mit beiden Installationsbefehlen, Dateien trotzdem (CR-GC-902)', async () => {
    const report = await executeInit({ repoRoot: repo }, { run: runner(), onPath: keins });
    const text = formatInit(report);
    expect(report.agentHosts).toEqual([]);
    expect(report.installOk).toBe(true);
    expect(text).toContain('No agent host found on PATH');
    expect(text).toContain('Claude Code: npm install -g @anthropic-ai/claude-code');
    expect(text).toContain('OpenCode: npm install -g opencode-ai');
    expect(text).toContain('VS Code or the desktop app');
    expect(text).not.toContain('Reload your agent host');
    expect(text).toContain('Read GRAPHCODE.md, then call graph_readiness');
    expect(existsSync(join(repo, '.mcp.json'))).toBe(true);
  });

  it('init kennt --json und kein anderes Flag', () => {
    expect(checkVerbArgs('init', ['--json'])).toEqual({ kind: 'run' });
    expect(checkVerbArgs('init', ['--yes']).kind).toBe('error');
  });
});

describe('init liest PATH (CR-GC-1256)', () => {
  it('findet nur die Agenten, die in einem Verzeichnis von PATH liegen', async () => {
    const repo = mkdtempSync(join(tmpdir(), 'gc-init-path-'));
    const bin = join(repo, 'bin');
    mkdirSync(bin);
    writeFileSync(join(bin, 'opencode'), '');
    const vorher = process.env.PATH;
    process.env.PATH = bin;
    try {
      const report = await executeInit({ repoRoot: repo }, { run: () => ({ status: 0, stdout: '', stderr: '' }) });
      expect(report.agentHosts).toEqual(['opencode']);
    } finally {
      process.env.PATH = vorher;
      rmSync(repo, { recursive: true, force: true });
    }
  });
});
