/**
 * Ein echter Schreiber-Prozess auf einem Kuzu-Store (CR-GC-1042).
 *
 * Der Test startet ihn mit `node schreiber-prozess.mjs <repo> <tag>`. Der Prozess öffnet den Store
 * über dieselbe Fabrik wie der Host (`dist/surface/create-harness.js`), meldet `bereit` und führt
 * dann je Zeile auf stdin einen Auftrag aus:
 *   `schreibe <n>`  legt n Knoten MOD-<tag>-<i> an, je mit einer compose-Kante von MOD-hub
 *   `ende`          schließt den Store und endet
 * Jede Antwort ist eine JSON-Zeile auf stdout: `{ ok: true }` oder `{ ok: false, fehler }`.
 *
 * @author andreas@siglochconsulting
 */
import { createInterface } from 'node:readline';
import { createHarness } from '../../dist/surface/create-harness.js';

const [repo, tag] = process.argv.slice(2);
const sag = (o) => process.stdout.write(`${JSON.stringify(o)}\n`);

const harness = await createHarness(
  { repoRoot: repo, scope: { workspaceId: 'w', systemId: 'sys' }, consumerType: 'system', preCommitTimeout: 5000 },
  { onLockLost: () => sag({ ereignis: 'lock-verloren' }) },
);
await harness.initialize();
sag({ ereignis: 'bereit' });

let seq = 0;
const rl = createInterface({ input: process.stdin });
for await (const zeile of rl) {
  const [auftrag, n] = zeile.trim().split(' ');
  if (auftrag === 'ende') {
    await harness.close();
    sag({ ereignis: 'zu' });
    process.exit(0);
  }
  if (auftrag === 'hub') {
    const r = await harness.mutate({ commands: [
      { op: 'add-node', node: { uid: 'MOD-hub', type: 'MOD', name: 'hub', description: '', attributes: {} } },
    ] });
    sag({ ok: r.success });
    continue;
  }
  if (auftrag === 'schreibe') {
    try {
      for (let i = 0; i < Number(n); i++, seq++) {
        const uid = `MOD-${tag}-${seq}`;
        const r = await harness.mutate({ commands: [
          { op: 'add-node', node: { uid, type: 'MOD', name: uid, description: '', attributes: {} } },
          { op: 'add-edge', edge: { sourceId: 'MOD-hub', targetId: uid, edgeType: 'compose', attributes: {} } },
        ] });
        if (!r.success) throw new Error('Gate lehnt ab');
      }
      sag({ ok: true });
    } catch (e) {
      sag({ ok: false, fehler: String(e.message) });
    }
  }
}
