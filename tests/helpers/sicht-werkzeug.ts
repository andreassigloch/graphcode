/**
 * Hilfen der Tests von graph_sicht: ein Host (Harness mit Kuzu-Store) über einem Wegwerf-Repo, dessen Modell als
 * Exportdatei committet ist, und das Register mit dem Werkzeug. Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import type { HarnessConfig } from '@sigloch/contracts/harness';
import { GraphCodeHarness } from '../../src/kernel/harness.js';
import { bindToolsToHarness } from '../../src/surface/mcp-tools.js';
import { KuzuAdapter } from './store.js';
import { SYSTEM, committeModell, grundModell, neuesRepo } from './sicht-repo.js';

export interface WerkzeugHost {
  repo: string;
  commit: string;
  harness: GraphCodeHarness;
  registry: ReturnType<typeof bindToolsToHarness>;
  schliessen(): Promise<void>;
}

/** Ein Host über einem Git-Repo mit dem Grundmodell als einem Commit; der Store trägt dasselbe Modell (Stand heute). */
export async function startHost(): Promise<WerkzeugHost> {
  const repo = neuesRepo();
  const commit = committeModell(repo, grundModell());
  const store = mkdtempSync(join(tmpdir(), 'sicht-werkzeug-store-'));
  const config: HarnessConfig = { repoRoot: repo, scope: { workspaceId: 'test-ws', systemId: SYSTEM }, consumerType: 'system', preCommitTimeout: 5000 };
  const harness = new GraphCodeHarness({ config, storage: new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(store, 'kuzu') }), lockDir: store });
  await harness.initialize();
  await harness.seedFromJson();
  return {
    repo,
    commit,
    harness,
    registry: bindToolsToHarness({ harness }),
    async schliessen() {
      await harness.close();
      rmSync(store, { recursive: true, force: true });
    },
  };
}
