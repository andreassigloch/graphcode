/**
 * mit-harness.ts — der eine Weg, auf dem ein Verb der CLI den Store für einen Lauf benutzt (FUNC-mit-harness).
 *
 * Harness auf `repoRoot` öffnen, einen leeren Store aus dem committeten Snapshot füllen, `fn` fahren, den Store
 * immer schließen. Die Folge stand je Verb einmal im Wortlaut gleich (`render`, `render sysml`, `import-sysml`,
 * `import-code`); hier steht sie einmal.
 *
 * Nicht für `serveStdio` (hält den Store bis zum Sitzungsende und meldet Anforderungen ohne Test) und nicht
 * für `executeRewind` (`reseed` statt Füllen bei leerem Store).
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import type { GraphCodeHarness } from '../kernel/harness.js';
import { HarnessHandle } from '../kernel/harness-handle-contract.js';
import { createHarness } from './create-harness.js';
import { deriveMemberName } from './mcp-server.js';

/**
 * Der Auftrag an `mitHarness` (SCHEMA-mit-harness-anfrage): das Repo und die Arbeit am geöffneten Harness.
 * Die Arbeit gibt nichts zurück; ihr Ergebnis legt das Verb in einer eigenen Variablen ab.
 */
export const MitHarnessAnfrageSchema = z.strictObject({
  repoRoot: z.string().min(1),
  /** Die Arbeit bekommt den Griff (Mitglieder aus SCHEMA-harness-handle). Geprüft hat ihn `createHarness` an seiner Grenze. */
  fn: z.function({ input: [z.object(HarnessHandle.shape)], output: z.promise(z.void()) }),
});

/** Harness auf repoRoot öffnen, leeren Store aus dem Snapshot füllen, `fn` fahren, Store immer schließen. */
export async function mitHarness(anfrage: { repoRoot: string; fn: (harness: GraphCodeHarness) => Promise<void> }): Promise<void> {
  MitHarnessAnfrageSchema.parse(anfrage);
  const member = deriveMemberName(anfrage.repoRoot);
  const harness = await createHarness({ repoRoot: anfrage.repoRoot, scope: { workspaceId: member, systemId: member } });
  await harness.initialize();
  try {
    if (harness.getGraph().nodes.length === 0) {
      try {
        await harness.seedFromJson(); // Parität zu `graphcode mcp`: seed-on-empty
      } catch {
        // frisches Repo ohne committeten Graphen — der leere Stand
      }
    }
    await anfrage.fn(harness);
  } finally {
    await harness.close();
  }
}
