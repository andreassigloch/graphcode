/**
 * service-verbs.ts — die vier Service-Operationen als CLI-Verben (CR-GC-1058).
 *
 * `graph_merge`, `graph_reseed`, `audit_trail` und `audit_stats` stehen nicht in der MCP-Liste,
 * die ein Agent sieht (`cliWerkzeuge`, gelesen von `bindRegistryToMcpServer`). Ihre Handler
 * bleiben im Werkzeug-Register — genau einer je Operation. Das Verb ruft diesen Handler ueber den
 * Host-Socket des laufenden Hosts: kein zweiter Store-Zugriff, kein zweiter Schreibweg, und die
 * Audit-Spur schreibt der Host. Laeuft kein Host, endet das Verb mit einer Meldung.
 *
 * @author andreas@siglochconsulting
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod/v4';
import { callHost, HOST_SOCK_BASENAME } from '@sigloch/graphcode-client';

/** Die Verben dieser Datei; `cli-args.ts` nimmt sie in `CliVerbSchema` auf. */
export const ServiceVerbSchema = z.enum(['merge', 'reseed', 'audit-trail', 'audit-stats']);
export type ServiceVerb = z.infer<typeof ServiceVerbSchema>;

/** Anfrage von `executeServiceVerb` (SCHEMA-service-verb-anfrage, CR-GC-1252): Repo, Verb und die Eingabe als JSON-Text. */
export const ServiceVerbAnfrageSchema = z.strictObject({
  repoRoot: z.string().min(1),
  verb: ServiceVerbSchema,
  input: z.string().optional(),
});

/**
 * Antwort von `executeServiceVerb` (SCHEMA-service-verb-antwort, CR-GC-1252): das Ergebnisobjekt des
 * gerufenen Werkzeugs. Die Felder je Werkzeug gehoeren dem Werkzeug; das Verb gibt sie als JSON aus.
 */
export const ServiceVerbAntwortSchema = z.record(z.string(), z.unknown());

/** Welches Werkzeug im Register ein Verb ruft. */
export const SERVICE_VERB_TOOL: Readonly<Record<ServiceVerb, string>> = {
  merge: 'graph_merge',
  reseed: 'graph_reseed',
  'audit-trail': 'audit_trail',
  'audit-stats': 'audit_stats',
};

/** Werkzeuge, die im Register stehen, aber nicht in `tools/list` (SCHEMA-cli-werkzeuge, CR-GC-1261). */
export const CliWerkzeugeSchema = z.array(z.string()).readonly();

/** Die Namen dieser Werkzeuge: je eines je Service-Verb. */
export function cliWerkzeuge(): z.infer<typeof CliWerkzeugeSchema> {
  return Object.values(SERVICE_VERB_TOOL);
}

/** Eine Meldung fuer den Aufrufer des Verbs: falsche Eingabe oder kein Host. */
export class ServiceVerbError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ServiceVerbError';
  }
}

function keinHost(repoRoot: string): ServiceVerbError {
  return new ServiceVerbError(
    `kein Host läuft für ${repoRoot} — das Verb ruft den Handler des laufenden Hosts. ` +
      'Start: Agent-Sitzung im Repo öffnen (startet `graphcode mcp`).',
  );
}

/**
 * Ruft das Werkzeug des Verbs am Host des Repos. `input` ist die Eingabe des Werkzeugs als JSON-Text
 * (fehlt sie: `{}`); das Eingabeschema des Werkzeugs prueft sie im Register des Hosts.
 */
export async function executeServiceVerb(anfrage: z.infer<typeof ServiceVerbAnfrageSchema>): Promise<z.infer<typeof ServiceVerbAntwortSchema>> {
  const opts = ServiceVerbAnfrageSchema.parse(anfrage);
  let input: unknown;
  try {
    input = JSON.parse(opts.input ?? '{}');
  } catch (err) {
    throw new ServiceVerbError(`die Eingabe ist kein JSON: ${err instanceof Error ? err.message : String(err)}`);
  }
  const socketPath = join(opts.repoRoot, '.graphcode', HOST_SOCK_BASENAME);
  if (!existsSync(socketPath)) throw keinHost(opts.repoRoot);
  try {
    return ServiceVerbAntwortSchema.parse(await callHost(socketPath, SERVICE_VERB_TOOL[opts.verb], input));
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === 'ENOENT' || code === 'ECONNREFUSED') throw keinHost(opts.repoRoot);
    throw err;
  }
}
