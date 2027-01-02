/**
 * TEST-service-verbs (CR-GC-1058) — die vier Service-Operationen als CLI-Verben.
 *
 * Echter Host in einem Temp-Repo: Harness auf Kuzu-Platte, Register, Unix-Socket. Das Verb ruft
 * denselben Handler ueber den Socket; der Audit-Eintrag liegt danach in `audit.jsonl` des Hosts.
 * Der letzte Block startet den echten Einstieg `dist/cli.js` gegen diesen Host. Kein Mock,
 * kein Temp-Store auf dem `.graphcode` des Repos.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createConnection } from 'node:net';
import { join } from 'node:path';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { ShimResponseSchema } from '@sigloch/graphcode-client';
import type { HarnessConfig, MutateCommand } from '@sigloch/contracts/harness';
import { KuzuAdapter } from './helpers/store.js';
import { alsFormatE } from './helpers/format-e.js';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import { startHostSocket, HOST_SOCK_BASENAME, type HostSocket } from '../src/surface/host-shim.js';
import { exportGraphJson } from '../src/projections/exporter.js';
import { executeServiceVerb, ServiceVerbError, cliWerkzeuge } from '../src/surface/service-verbs.js';
import type { MCPToolRegistry } from '../src/kernel/tool-contract.js';

/** Startet den Einstieg asynchron (der Host laeuft in diesem Prozess) und liefert Exit-Code und beide Ausgaben. */
function run(args: string[], cwd: string): Promise<{ code: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cli, ...args], { cwd });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (c: Buffer) => (stdout += c.toString('utf8')));
    child.stderr.on('data', (c: Buffer) => (stderr += c.toString('utf8')));
    child.on('error', reject);
    child.on('close', (code) => resolve({ code, stdout, stderr }));
  });
}
const cli = join(import.meta.dirname, '..', 'dist', 'cli.js');

function makeHarness(repoRoot: string): GraphCodeHarness {
  mkdirSync(join(repoRoot, '.graphcode'), { recursive: true });
  const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(repoRoot, '.graphcode/kuzu') });
  const config: HarnessConfig = {
    repoRoot,
    scope: { workspaceId: 'sv-ws', systemId: 'sv-svc' },
    consumerType: 'agent',
    preCommitTimeout: 5000,
  };
  return new GraphCodeHarness({ config, storage });
}

function reqSet(suffix: string): MutateCommand[] {
  return [
    { op: 'add-node', node: { uid: `REQ-${suffix}`, type: 'REQ', name: `r-${suffix}`, description: '', attributes: { kinds: ['functional'] } } },
    { op: 'add-node', node: { uid: `TEST-${suffix}`, type: 'TEST', name: `t-${suffix}`, description: '', attributes: {} } },
    { op: 'add-edge', edge: { sourceId: `TEST-${suffix}`, targetId: `REQ-${suffix}`, edgeType: 'verify', attributes: {} } },
  ];
}

describe('TEST-service-verbs (CR-GC-1058): merge, reseed, audit-trail, audit-stats ueber den laufenden Host', () => {
  let repo: string; // Ziel: hier laeuft der Host
  let branchRepo: string; // Zweig: liefert das Befehlsprotokoll fuer merge
  let host: GraphCodeHarness;
  let branch: GraphCodeHarness;
  let tools: MCPToolRegistry;
  let sock: HostSocket;

  beforeEach(async () => {
    repo = mkdtempSync(join(tmpdir(), 'gc-sv-host-'));
    branchRepo = mkdtempSync(join(tmpdir(), 'gc-sv-branch-'));
    host = makeHarness(repo);
    branch = makeHarness(branchRepo);
    await host.initialize();
    await branch.initialize();
    tools = bindToolsToHarness({ harness: host });
    const branchTools = bindToolsToHarness({ harness: branch });
    await tools.graph_mutate.handler({ formatE: alsFormatE(reqSet('base')), consumerId: 'shared', baseVersion: 0 });
    await branchTools.graph_mutate.handler({ formatE: alsFormatE(reqSet('base')), consumerId: 'shared', baseVersion: 0 });
    await branchTools.graph_mutate.handler({ formatE: alsFormatE(reqSet('b1')), consumerId: 'agent-b', baseVersion: 1 });
    sock = await startHostSocket({ registry: tools, socketPath: join(repo, '.graphcode', HOST_SOCK_BASENAME) });
  });

  afterEach(async () => {
    await sock.close();
    await host.close();
    await branch.close();
    rmSync(repo, { recursive: true, force: true });
    rmSync(branchRepo, { recursive: true, force: true });
  });

  it('die vier Werkzeuge stehen im Register, ein Handler je Operation', () => {
    expect([...cliWerkzeuge()].sort()).toEqual(['audit_stats', 'audit_trail', 'graph_merge', 'graph_reseed']);
    for (const name of cliWerkzeuge()) expect(typeof tools[name].handler).toBe('function');
  });

  it('merge: spielt das Zweigprotokoll ein; der Host schreibt den Audit-Eintrag (audit.jsonl + audit-trail)', async () => {
    const log = join(branchRepo, '.graphcode', 'audit.jsonl');
    const before = readFileSync(join(repo, '.graphcode', 'audit.jsonl'), 'utf8').trim().split('\n').length;

    const report = (await executeServiceVerb({
      repoRoot: repo,
      verb: 'merge',
      input: JSON.stringify({ log, sinceVersion: 1 }),
    })) as { applied: unknown[]; conflicted: unknown[]; graphVersion: number };
    expect(report.applied).toHaveLength(1);
    expect(report.conflicted).toHaveLength(0);
    expect(host.getGraph().nodes.some((n) => n.uid === 'REQ-b1')).toBe(true);

    // Der Eintrag liegt auf Platte, geschrieben vom Host, nicht vom Verb.
    const lines = readFileSync(join(repo, '.graphcode', 'audit.jsonl'), 'utf8').trim().split('\n');
    expect(lines.length).toBe(before + 1);
    expect(JSON.parse(lines[lines.length - 1]!).consumerId).toBe('graph-merge');

    // Dasselbe ueber das Verb audit-trail.
    const trail = (await executeServiceVerb({ repoRoot: repo, verb: 'audit-trail', input: '{"consumerId":"graph-merge"}' })) as {
      entries: Array<{ consumerId: string }>;
    };
    expect(trail.entries).toHaveLength(1);
    expect(trail.entries[0]!.consumerId).toBe('graph-merge');
  });

  it('audit-stats ohne Eingabe: {} wird gelesen, das Ergebnis traegt die Summen', async () => {
    const stats = (await executeServiceVerb({ repoRoot: repo, verb: 'audit-stats' })) as { totals: { applied: number } };
    expect(stats.totals.applied).toBe(1); // der Basis-Batch
  });

  it('reseed: setzt den Store auf den committeten Stand; Eingabe prueft das Schema des Werkzeugs', async () => {
    const snapshot = join(repo, 'docs', 'graph', 'sv-svc.graph.json');
    mkdirSync(join(repo, 'docs', 'graph'), { recursive: true });
    writeFileSync(snapshot, exportGraphJson({ graph: host.getGraph() }));
    await tools.graph_mutate.handler({ formatE: alsFormatE(reqSet('lost')), consumerId: 'x', baseVersion: 1 });
    expect(host.getGraph().nodes.some((n) => n.uid === 'REQ-lost')).toBe(true);

    const out = (await executeServiceVerb({ repoRoot: repo, verb: 'reseed' })) as { reseeded: boolean; nodes: number };
    expect(out.reseeded).toBe(true);
    expect(host.getGraph().nodes.some((n) => n.uid === 'REQ-lost')).toBe(false);

    await expect(executeServiceVerb({ repoRoot: repo, verb: 'reseed', input: '{"path":5}' })).rejects.toThrow();
  });

  it('die Antwort am Socket erfuellt ihren Vertrag, im Erfolg und im Fehler (CR-GC-1252)', async () => {
    const roh = (zeile: string): Promise<unknown> =>
      new Promise((resolve, reject) => {
        const socket = createConnection(join(repo, '.graphcode', HOST_SOCK_BASENAME), () => socket.write(zeile + '\n'));
        let puffer = '';
        socket.on('data', (c: Buffer) => {
          puffer += c.toString('utf8');
          if (!puffer.includes('\n')) return;
          socket.end();
          resolve(JSON.parse(puffer.slice(0, puffer.indexOf('\n'))));
        });
        socket.on('error', reject);
      });
    const gut = ShimResponseSchema.parse(await roh(JSON.stringify({ id: 1, tool: 'audit_stats', args: {} })));
    expect(gut).toMatchObject({ id: 1, ok: true });
    const schlecht = ShimResponseSchema.parse(await roh(JSON.stringify({ id: 2, tool: 'gibt_es_nicht', args: {} })));
    expect(schlecht).toMatchObject({ id: 2, ok: false });
  });

  it('Eingabe, die kein JSON ist: ServiceVerbError, nichts am Host geschehen', async () => {
    await expect(executeServiceVerb({ repoRoot: repo, verb: 'merge', input: '{log' })).rejects.toBeInstanceOf(ServiceVerbError);
  });

  it('kein Host: ServiceVerbError mit Hinweis, wie man ihn startet', async () => {
    const leer = mkdtempSync(join(tmpdir(), 'gc-sv-leer-'));
    try {
      await expect(executeServiceVerb({ repoRoot: leer, verb: 'audit-stats' })).rejects.toThrow(/kein Host.*graphcode mcp/);
    } finally {
      rmSync(leer, { recursive: true, force: true });
    }
  });

  describe('der echte Einstieg dist/cli.js', () => {
    it('audit-stats: JSON auf stdout, Exit 0', async () => {
      const r = await run(['audit-stats', '{}'], repo);
      expect(r.code).toBe(0);
      expect((JSON.parse(r.stdout) as { totals: { applied: number } }).totals.applied).toBe(1);
    });

    it('audit-trail ohne Argument: {} und Exit 0', async () => {
      const r = await run(['audit-trail'], repo);
      expect(r.code).toBe(0);
      expect((JSON.parse(r.stdout) as { entries: unknown[] }).entries.length).toBe(1);
    });

    it('ein Fehler des Werkzeugs: Meldung auf stderr, Exit 1', async () => {
      const r = await run(['reseed', '{"path":5}'], repo);
      expect(r.code).toBe(1);
      expect(r.stdout).toBe('');
      expect(r.stderr).toContain('graphcode');
    });

    it('kein Host: Exit 1, Meldung auf stderr, nichts auf stdout', async () => {
      const leer = mkdtempSync(join(tmpdir(), 'gc-sv-leer-'));
      try {
        const r = await run(['merge'], leer);
        expect(r.code).toBe(1);
        expect(r.stdout).toBe('');
        expect(r.stderr).toContain('kein Host');
      } finally {
        rmSync(leer, { recursive: true, force: true });
      }
    });

    it('--help fuehrt nichts aus: Exit 0, Hilfe, Audit-Spur unveraendert', async () => {
      const logPath = join(repo, '.graphcode', 'audit.jsonl');
      const vorher = readFileSync(logPath, 'utf8');
      const r = await run(['merge', '--help'], repo);
      expect(r.code).toBe(0);
      expect(r.stderr).toContain('graphcode merge|reseed|audit-trail|audit-stats');
      expect(readFileSync(logPath, 'utf8')).toBe(vorher);
    });
  });
});
