/**
 * TEST-mutate-klammer-zeilenende (CR-GC-1069) — eine Beschreibung, die mit einer Parameterklammer
 * `[limit ≤ 100]` endet, geht durch `graph_mutate` (Format-E, Gate, echter Kuzu in temporärem Ordner)
 * und kommt über `graph_get_node` unverändert zurück. Seit CR-SM-446 liest der Codec eine Klammer am
 * Zeilenende nur dann als Attributblock, wenn jedes Glied `schluessel:wert` ist.
 *
 * Positivkontrolle: endet die Beschreibung mit `[limit:100]`, liest der Codec die Klammer als Attribute
 * und der Text verliert sie. Ohne diese Zeile belegte das Grün nichts.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness, type ToolRegistry } from '../src/surface/mcp-tools.js';
import type { HarnessConfig } from '@sigloch/contracts/harness';

const config = (repoRoot: string): HarnessConfig => ({
  repoRoot,
  scope: { workspaceId: 'test-ws', systemId: 'graphcode' },
  consumerType: 'system',
  preCommitTimeout: 5000,
});

const batch = (reqText: string) =>
  '## Nodes\n### REQ\n' +
  `+ REQ-suche|${reqText}\n@kinds ["functional"]\n` +
  '### TEST\n+ TEST-suche|Vertragstest prueft das Zod-Feld limit gegen die Obergrenze 100. [__name:Suche]\n' +
  '## Edges\n+ TEST-suche -verify-> REQ-suche\n';

describe('TEST-mutate-klammer-zeilenende: Parameterklammer am Zeilenende bleibt im Text (CR-GC-1069)', () => {
  let tmp: string;
  let harness: GraphCodeHarness;
  let tools: ToolRegistry;

  beforeEach(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-klammer-'));
    harness = new GraphCodeHarness({ config: config(tmp), storage: new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') }) });
    await harness.initialize();
    tools = bindToolsToHarness({ harness });
  });

  afterEach(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  const schreibeUndLies = async (text: string) => {
    const res = (await tools.graph_mutate.handler({ consumerId: 't', formatE: batch(text) } as never)) as Record<
      string,
      unknown
    >;
    const gelesen = (await tools.graph_get_node.handler({ uid: 'REQ-suche' } as never)) as {
      node: { description?: string } | null;
    };
    return { res, beschreibung: gelesen.node?.description };
  };

  it('endet die Beschreibung mit [limit ≤ 100], liest graph_get_node den Text unverändert', async () => {
    const text = 'Die Suche liefert höchstens [limit ≤ 100]';
    const { res, beschreibung } = await schreibeUndLies(text);
    expect(res['success']).toBe(true);
    expect(beschreibung).toBe(text);
  });

  it('Positivkontrolle: [limit:100] am Zeilenende liest der Codec als Attribute, der Text verliert die Klammer', async () => {
    const { beschreibung } = await schreibeUndLies('Die Suche liefert höchstens [limit:100]');
    expect(beschreibung).toBe('Die Suche liefert höchstens');
  });
});
