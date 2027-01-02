/**
 * TEST-lesewerkzeuge-nehmen-uid (CR-GC-1272) — graph_context, graph_impact und graph_expand nehmen
 * die Kennung eines Knotens als `uid`, wie graph_get_node. Der alte Name wird abgelehnt, und die
 * Meldung nennt `uid`. Über das echte MCP-Protokoll: dort sieht der Aufrufer die Meldung.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { KuzuAdapter } from './helpers/store.js';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { buildMcpServer } from '../src/surface/mcp-server.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';

const UID = 'REQ-uid';

describe('TEST-lesewerkzeuge-nehmen-uid (CR-GC-1272)', () => {
  let tmp: string;
  let harness: GraphCodeHarness;
  let client: Client;

  beforeAll(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-uid-'));
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') });
    const config = { repoRoot: tmp, scope: { workspaceId: 'test-ws', systemId: 'graphcode' }, consumerType: 'agent' as const, preCommitTimeout: 5000 };
    harness = new GraphCodeHarness({ config, storage });
    await harness.initialize();
    await harness.importGraph({ elements: [{ id: UID, type: 'REQ', name: 'uid', description: 'Kennung' }], traces: [] });
    const [clientSeite, serverSeite] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: 'uid-test', version: '0.0.0' });
    await Promise.all([buildMcpServer({ harness }).connect(serverSeite), client.connect(clientSeite)]);
  });

  afterAll(async () => {
    await client.close();
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  async function ruf(name: string, args: Record<string, unknown>): Promise<{ fehler: boolean; text: string }> {
    const r = await client.callTool({ name, arguments: args });
    return { fehler: r.isError === true, text: (r.content as Array<{ text: string }>)[0]!.text };
  }

  // Schleife statt it.each: der Ergebnis-Eingang (CR-GC-1194) zählt nur `it(` als lebenden Fall.
  for (const [werkzeug, alt] of [
    ['graph_context', 'id'],
    ['graph_impact', 'id'],
    ['graph_expand', 'handle'],
  ] as const) {
  it(`${werkzeug} nimmt \`uid\` und lehnt \`${alt}\` mit einer Meldung ab, die \`uid\` nennt`, async () => {
    const neu = await ruf(werkzeug, { uid: UID });
    expect(neu.fehler, neu.text).toBe(false);
    expect(neu.text).toContain(UID);

    const meldung = new RegExp(`Unbekanntes Argument: ${alt}\\..*heißt \`uid\``);
    for (const args of [{ [alt]: UID }, { uid: UID, [alt]: UID }]) {
      const abgelehnt = await ruf(werkzeug, args);
      expect(abgelehnt.fehler).toBe(true);
      expect(abgelehnt.text).toMatch(meldung);
    }
    // Ohne MCP-Grenze (Host-Socket, Skripte) gilt dasselbe: nichts wird stillschweigend verworfen.
    const tool = bindToolsToHarness({ harness })[werkzeug]!;
    await expect(Promise.resolve().then((): unknown => tool.handler({ uid: UID, [alt]: UID }))).rejects.toThrow(/heißt `uid`/);
  });
  }
});
