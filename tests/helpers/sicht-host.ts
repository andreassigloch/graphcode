/**
 * Hilfen der Systemtests der Sichten (CR-GC-1213, Folge-CRs 1214 bis 1217): ein Wegwerf-Host, also `dist/cli.js mcp`
 * als eigener Prozess über einem Wegwerf-Repo, und ein Client, der seine Werkzeuge über MCP ruft. Keine Mocks.
 * Braucht einen Build.
 *
 * Das Repo trägt das übergebene Modell als committete Exportdatei; weitere Stände committet der Test mit
 * `committeModell(host.repo, …)`.
 *
 * @author andreas@siglochconsulting
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport, getDefaultEnvironment } from '@modelcontextprotocol/sdk/client/stdio.js';
import { SYSTEM, aufraeumen, committeModell, neuesRepo, type Modell } from './sicht-repo.js';

const CLI = join(__dirname, '..', '..', 'dist', 'cli.js');

export interface SichtHost {
  repo: string;
  /** Der Commit, mit dem der Host gestartet ist. */
  commit: string;
  /** Prozess-ID des Hosts. */
  pid: number;
  /** Ruft ein Werkzeug des Hosts und gibt seine Antwort geparst zurück; wirft, wenn das Werkzeug einen Fehler meldet. */
  ruf<T = unknown>(werkzeug: string, eingabe: Record<string, unknown>): Promise<T>;
  /** Beendet den Host und löscht das Wegwerf-Repo. */
  schliessen(): Promise<void>;
}

export async function starteSichtHost(modell: Modell | string): Promise<SichtHost> {
  const repo = neuesRepo();
  writeFileSync(join(repo, 'package.json'), `${JSON.stringify({ name: SYSTEM })}\n`);
  writeFileSync(join(repo, '.gitignore'), '.graphcode/*\ndocs/views/\n');
  const commit = committeModell(repo, modell);
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [CLI, 'mcp'],
    cwd: repo,
    env: { ...getDefaultEnvironment(), GRAPHCODE_NO_GVE: '1' },
    stderr: 'ignore',
  });
  const client = new Client({ name: 'systemtest-sicht', version: '1.0.0' });
  await client.connect(transport);
  return {
    repo,
    commit,
    pid: transport.pid as number,
    async ruf<T>(werkzeug: string, eingabe: Record<string, unknown>): Promise<T> {
      const antwort = await client.callTool({ name: werkzeug, arguments: eingabe }, undefined, { timeout: 60_000 });
      const text = (antwort.content as { text: string }[])[0]?.text ?? '';
      if (antwort.isError) throw new Error(`${werkzeug}: ${text}`);
      return JSON.parse(text) as T;
    },
    async schliessen() {
      await client.close();
      aufraeumen();
    },
  };
}
