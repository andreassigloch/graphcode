/**
 * vertragstest-verb.ts — `graphcode vertragstest [SCHEMA-uid …] [--ziel <dir>]` (CR-GC-962).
 *
 * Erzeugt je SCHEMA mit Zod-`realRef` einen Vertragstest aus dem Schema selbst
 * (`erzeugeVertragstests`), je SCHEMA mit Vertragsdatei (`realRef` auf `.md` ohne Symbol) den Test
 * von Hand (CR-GC-965). Der Satz kommt aus dem committeten Snapshot `docs/graph/*.graph.json`;
 * das Verb oeffnet keinen Store und kollidiert deshalb nicht mit einem laufenden Host. Ohne uids
 * nimmt es jedes SCHEMA, dessen `realRef`-Datei im Repo liegt, und jedes `external`-SCHEMA mit
 * `realRef` nach `packages/<name>/src/…`: den Test dafuer erzeugt der Import aus dem Paket
 * `@sigloch/<name>` (CR-GC-981); ist es nicht aufloesbar, nennt der Bericht den Grund.
 *
 * Die TS-Quellen des Repos laedt ein Kindprozess mit `--experimental-transform-types` und einem
 * Lade-Hook `.js → .ts`: Node 22 ohne Flag kann nur Typen streichen und scheitert an
 * Parameter-Properties (gemessen an status.ts, scaffold.ts, init-verb.ts, upgrade.ts).
 *
 * @author andreas@siglochconsulting
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { z } from 'zod/v4';
import { snapshotPfad } from '../kernel/harness-import.js';
import { ModellDatei } from '../kernel/modell-datei.js';
import {
  VertragstestBerichtSchema,
  VertragstestSatzSchema,
  type VertragstestBericht,
  type VertragstestSatz,
} from '../projections/vertragstest.js';

/** Ziel ohne `--ziel`, relativ zum Repo. */
export const VERTRAGSTEST_ZIEL = 'tests/vertrag';

/** Falscher Aufruf: unbekannte oder ungebundene uid, kein Snapshot. Die CLI endet mit Exit-Code 2. */
export class VertragstestAufrufFehler extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'VertragstestAufrufFehler';
  }
}

interface SnapshotElement {
  id: string;
  type: string;
  external?: boolean;
  realRef?: { file?: string; symbol?: string };
}

/** `@sigloch/<name>` fuer ein external-SCHEMA mit `realRef` unter `packages/<name>/src/`, sonst undefined. */
function paketVon(e: SnapshotElement): string | undefined {
  const name = e.external ? /^packages\/([a-z0-9-]+)\/src\/.+\.ts$/.exec(e.realRef?.file ?? '')?.[1] : undefined;
  return name ? `@sigloch/${name}` : undefined;
}

/** Der Satz aus dem Snapshot: die genannten uids, sonst jedes SCHEMA mit `realRef` im Repo. */
export function vertragstestSatz(repoRoot: string, ids: readonly string[]): VertragstestSatz {
  let pfad: string;
  try {
    pfad = join(repoRoot, snapshotPfad({ repoRoot }));
  } catch (err) {
    throw new VertragstestAufrufFehler(err instanceof Error ? err.message : String(err));
  }
  const elements = (JSON.parse(new ModellDatei().text(pfad)!) as { elements: SnapshotElement[] }).elements;
  const satz = elements
    .filter((e) => e.type === 'SCHEMA' && e.realRef?.file && (e.realRef.symbol || e.realRef.file.endsWith('.md')))
    .filter((e) => (ids.length > 0 ? ids.includes(e.id) : paketVon(e) !== undefined || existsSync(join(repoRoot, e.realRef?.file as string))))
    .map((e) => {
      const { file, symbol } = e.realRef as { file: string; symbol?: string };
      const paket = paketVon(e);
      if (!symbol) return { id: e.id, file };
      return paket ? { id: e.id, file, symbol, paket } : { id: e.id, file, symbol };
    });
  const fehlend = ids.filter((i) => !satz.some((s) => s.id === i));
  if (fehlend.length > 0) throw new VertragstestAufrufFehler(`kein SCHEMA mit realRef: ${fehlend.join(', ')}`);
  return VertragstestSatzSchema.parse(satz);
}

/** Laeuft im Kindprozess: Hook registrieren, Erzeuger laden, Bericht als JSON nach stdout. */
const KIND = `
import { register } from 'node:module';
const hook = "export async function resolve(s, c, n) { try { return await n(s, c); } catch (e) { if (e && e.code === 'ERR_MODULE_NOT_FOUND' && (/^\\\\.\\\\.?\\\\//.test(s) || s.startsWith('file:')) && s.endsWith('.js')) return n(s.slice(0, -3) + '.ts', c); throw e; } }";
register('data:text/javascript,' + encodeURIComponent(hook));
const [erzeuger, auftrag] = process.argv.slice(1);
const { satz, root, ziel } = JSON.parse(auftrag);
const { erzeugeVertragstests } = await import(erzeuger);
const bericht = await erzeugeVertragstests({ satz, root, zielDir: ziel });
process.stdout.write(JSON.stringify(bericht));
`;

/** Der Auftrag an `executeVertragstest` (SCHEMA-vertragstest-verb-anfrage, CR-GC-1244). */
export const VertragstestVerbAnfrageSchema = z.strictObject({
  repoRoot: z.string(),
  ids: z.array(z.string()).readonly().optional(),
  ziel: z.string().optional(),
});

/** Erzeugt die Vertragstests und liefert den Bericht je SCHEMA. */
export function executeVertragstest(anfrage: z.infer<typeof VertragstestVerbAnfrageSchema>): VertragstestBericht {
  const opt = VertragstestVerbAnfrageSchema.parse(anfrage);
  const root = resolve(opt.repoRoot);
  const satz = vertragstestSatz(root, opt.ids ?? []);
  const ziel = resolve(root, opt.ziel ?? VERTRAGSTEST_ZIEL);
  const erzeuger = new URL('../projections/vertragstest.js', import.meta.url).href;
  const lauf = spawnSync(
    process.execPath,
    ['--experimental-transform-types', '--no-warnings', '--input-type=module', '-e', KIND, erzeuger, JSON.stringify({ satz, root, ziel })],
    { cwd: root, encoding: 'utf8' },
  );
  if (lauf.status !== 0) {
    throw new Error(`Vertragstest-Kindprozess endete mit ${lauf.status ?? lauf.signal}: ${lauf.stderr.trim()}`);
  }
  return VertragstestBerichtSchema.parse(JSON.parse(lauf.stdout));
}
