/**
 * host-shim.ts — ONE write channel per store: host-owned gate + thin socket proxy
 * (CR-GC-235, Phase A).
 *
 * Topology: every `graphcode mcp` start runs the singleton ELECTION via the O2
 * store lock (CR-GC-218 — the loser no longer dies, it degrades):
 *   - WINNER = host : owns store + gate, serves its own session via MCP-stdio AND
 *     this local Unix socket (`.graphcode/host.sock`) for later sessions.
 *   - LOSER  = client: a thin stdio→socket proxy — the SAME tool surface, every
 *     call forwarded to the host, every write through the ONE gate (O3 + OCC).
 *
 * Transport lock held in letter + spirit: agents still speak MCP-stdio; the
 * socket is an internal shim hop (newline-delimited JSON, one request per
 * connection), NOT a second API surface — no HTTP, no new outward protocol.
 *
 * Host death: the next tool call reconnects once; if the socket stays dead the
 * proxy attempts ONE re-election (`promote` — the CR-218 stale-lock reclaim makes
 * the dead host's lock winnable) and continues as host; otherwise it fails with a
 * clear error. A fresh `graphcode mcp` start after a host kill wins the election
 * the same way — no dead state.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import { createServer, type Server, type Socket } from 'node:net';
import { fremdaufruf } from './tool-context.js';
import { rmSync } from 'node:fs';
import type { AuditLog } from '@sigloch/graph-api-core';
import {
  HOST_SOCK_BASENAME,
  SUBSCRIBE_TOOL,
  callHost,
  ShimRequestSchema,
  ShimResponseSchema,
  type ShimRequest,
  type ShimResponse,
} from '@sigloch/graphcode-client';
import { GraphCodeHarness } from '../kernel/harness.js';
import { bindToolsToHarness } from './mcp-tools.js';
import type { MCPToolRegistry } from '../kernel/tool-contract.js';
import type { LiveFeed } from './live-feed.js';

// The CLIENT half (socket name, wire types, `callHost`) lives in
// @sigloch/graphcode-client (CR-GC-264) so a consumer that only forwards tool
// calls does not install kuzu-wasm + the MCP SDK. Re-exported here so every
// existing `from './host-shim.js'` import keeps resolving — one definition.
export { HOST_SOCK_BASENAME, callHost };
export type { ShimRequest, ShimResponse };

/** A running host-side socket endpoint. */
export interface HostSocket {
  socketPath: string;
  /** Ein Werkzeugruf eines fremden Prozesses, wie er über den Socket kommt. */
  beantworte(anfrage: ShimRequest): Promise<ShimResponse>;
  close(): Promise<void>;
}

/** Ein Werkzeugregister, soweit der Socket und der Proxy es rufen: je Name ein Handler. */
const RufbaresRegisterSchema = z.record(z.string(), z.object({ handler: z.function({ input: [z.any()], output: z.promise(z.unknown()) }) }));

/** SCHEMA-host-socket-anfrage: das Werkzeugregister, der Socket-Pfad und der Live-Feed (CR-GC-1253). */
export const HostSocketAnfrageSchema = z.object({
  registry: RufbaresRegisterSchema,
  socketPath: z.string().min(1),
  feed: z
    .object({
      subscribe: z.function({
        input: [z.function({ input: [z.unknown()], output: z.void() })],
        output: z.function({ input: [], output: z.void() }),
      }),
    })
    .optional(),
});
/** SCHEMA-host-socket-antwort: der laufende Socket. */
export const HostSocketAntwortSchema = z.object({
  socketPath: z.string(),
  beantworte: z.function(),
  close: z.function(),
});

/**
 * Serve `registry` on a local Unix socket. Only the elected host (the lock
 * owner) calls this, so a leftover socket FILE from a crashed host is safely
 * removed before listen. The registry parses every input against the tool's own
 * Zod schema (CR-GC-866) — the proxy hop adds NO semantics (gate symmetry, CR-124 analog).
 */
export function startHostSocket({ registry, socketPath, feed }: z.infer<typeof HostSocketAnfrageSchema>): Promise<HostSocket> {
  rmSync(socketPath, { force: true }); // stale file from a killed host; we hold the lock
  const sockets = new Set<Socket>();

  const server: Server = createServer((socket) => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
    let buffer = '';
    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      let nl: number;
      while ((nl = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, nl);
        buffer = buffer.slice(nl + 1);
        if (line.trim()) void handleLine(line, socket);
      }
    });
    socket.on('error', () => socket.destroy()); // a dying client never kills the host
  });

  async function beantworte(req: ShimRequest): Promise<ShimResponse> {
    try {
      const tool = registry[req.tool];
      if (!tool) throw new Error(`unknown tool '${req.tool}'`);
      // Serving another session (CR-GC-357): while this is in flight, no write in this
      // process may stamp OUR relayed prompt onto it — see fremdaufruf.
      fremdaufruf('beginn');
      try {
        // Die Eingangspruefung macht das Register selbst (CR-GC-866).
        const result = await tool.handler(req.input ?? {});
        const antwort: ShimResponse = { id: req.id, ok: true, result };
        ShimResponseSchema.parse(antwort); // Erzeuger parst an der Grenze (CR-GC-1252); gesendet wird das Original
        return antwort;
      } finally {
        fremdaufruf('ende');
      }
    } catch (err) {
      return { id: req.id, ok: false, error: err instanceof Error ? err.message : String(err) };
    }
  }

  async function handleLine(line: string, socket: Socket): Promise<void> {
    let response: ShimResponse;
    let id = -1;
    try {
      const req = ShimRequestSchema.parse(JSON.parse(line)); // CR-GC-1020: die Zeile kommt aus einem anderen Prozess
      id = req.id;
      if (req.tool === SUBSCRIBE_TOOL && feed) {
        // Stand und Abo im selben synchronen Schritt: dazwischen geht kein Event verloren (CR-GC-809).
        const unsubscribe = feed.subscribe((frame) => { if (!socket.destroyed) socket.write(JSON.stringify(frame) + '\n'); });
        socket.on('close', unsubscribe);
        return;
      }
      response = await beantworte(req);
    } catch (err) {
      response = { id, ok: false, error: err instanceof Error ? err.message : String(err) };
    }
    if (!socket.destroyed) socket.write(JSON.stringify(response) + '\n');
  }

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(socketPath, () => {
      resolve({
        socketPath,
        beantworte,
        close(): Promise<void> {
          return new Promise<void>((done) => {
            for (const s of sockets) s.destroy();
            server.close(() => {
              rmSync(socketPath, { force: true });
              done();
            });
          });
        },
      });
    });
  });
}

/** Thrown when the host socket is gone for good (after the reconnect attempt). */
export class HostGoneError extends Error {
  constructor(socketPath: string, cause: string) {
    super(
      `graphcode: the host process behind ${socketPath} is gone (${cause}). ` +
        `One reconnect + one re-election were attempted. Restart your session — ` +
        `the next \`graphcode mcp\` start wins the election and becomes the new host.`,
    );
    this.name = 'HostGoneError';
  }
}

function isDeadSocket(err: unknown): boolean {
  const code = (err as NodeJS.ErrnoException).code;
  return code === 'ENOENT' || code === 'ECONNREFUSED' || code === 'ECONNRESET' || code === 'EPIPE';
}

/**
 * Befoerderung nur mit aktuellem Code (CR-GC-1041). Ein Proxy, dessen Code aelter ist als der
 * Build auf der Platte, wird nicht zum Host: er liefe mit altem Code weiter und hielte den Lock.
 * `veraltet` nennt den Grund oder `null`; der Proxy meldet ihn als `HostGoneError` (Session neu starten).
 */
export function promoteNurMitAktuellemCode(
  promote: () => Promise<MCPToolRegistry>,
  veraltet: () => string | null,
): () => Promise<MCPToolRegistry> {
  return async () => {
    const grund = veraltet();
    if (grund) throw new Error(`Befoerderung abgelehnt, Proxy-Code ist veraltet: ${grund}`);
    return promote();
  };
}

/** Die Anfrage an `dispatch` (SCHEMA-proxy-ruf-anfrage, CR-GC-1254): ein Werkzeugruf eines Proxys. */
export const ProxyRufAnfrageSchema = z.object({
  tool: z.string(),
  input: z.unknown(),
  socketPath: z.string(),
  /** Neuwahl, wenn der Host nicht mehr antwortet. */
  promote: z.function({ input: [], output: z.promise(RufbaresRegisterSchema) }).optional(),
  /** Nach der Neuwahl das eigene Register; der Halter gehört der Proxy-Registry. */
  lokal: z.object({ register: RufbaresRegisterSchema.nullable() }),
});

/** Die Antwort von `dispatch` (SCHEMA-proxy-ruf-antwort): was das gerufene Werkzeug zurückgibt. */
export const ProxyRufAntwortSchema = z.unknown();

/** Die Anfrage an `buildProxyRegistry` (SCHEMA-proxy-bau-anfrage, CR-GC-1254): Socket und Neuwahl. */
export const ProxyBauAnfrageSchema = z.object({
  socketPath: z.string(),
  /** Neuwahl, wenn der Host nicht mehr antwortet. */
  promote: z.function({ input: [], output: z.promise(RufbaresRegisterSchema) }).optional(),
});

/** Werkzeug rufen: über den Socket zum Host, nach einer Neuwahl lokal. */
export async function dispatch({ tool, input, socketPath, promote, lokal }: z.infer<typeof ProxyRufAnfrageSchema>): Promise<unknown> {
  if (lokal.register) return lokal.register[tool].handler(input);
  try {
    // connectWithRetry inside callHost IS the reconnect attempt.
    return await callHost(socketPath, tool, input);
  } catch (err) {
    if (!isDeadSocket(err)) throw err;
    if (!promote) throw new HostGoneError(socketPath, (err as Error).message);
    try {
      lokal.register = await promote(); // re-election: CR-218 stale reclaim makes the lock winnable
    } catch (electionErr) {
      throw new HostGoneError(socketPath, `${(err as Error).message}; re-election failed: ${(electionErr as Error).message}`);
    }
    return lokal.register[tool].handler(input);
  }
}

/**
 * The proxy's tool surface: the SAME registry shape (names, descriptions, Zod
 * input schemas) as the host binds — taken from `bindToolsToHarness` itself so
 * the surface can never drift — with every handler replaced by a socket forward.
 *
 * The template bind never touches the harness (handlers are closures, invoked
 * only on call), so an access-trapping stand-in guards that invariant at runtime.
 *
 * `promote` is the ONE re-election attempt on a dead socket: boot a real host
 * over the (now reclaimable) store and continue locally. Without `promote`, a
 * dead socket is a clear `HostGoneError`.
 */
export function buildProxyRegistry(opts: z.infer<typeof ProxyBauAnfrageSchema>): MCPToolRegistry {
  // Der Prototyp macht die Vorlage zu einem Harness (`instanceof`), jeder Zugriff darauf wirft.
  const unboundHarness = new Proxy<GraphCodeHarness>(
    Object.create(GraphCodeHarness.prototype),
    {
      get(_t, prop) {
        throw new Error(`proxy registry: harness.${String(prop)} accessed at bind time — the template must stay unbound`);
      },
    },
  );
  const unboundLog: AuditLog = {
    record: async () => {
      throw new Error('proxy registry: audit log accessed at bind time');
    },
    query: async () => {
      throw new Error('proxy registry: audit log accessed at bind time');
    },
  };
  const template = bindToolsToHarness({ harness: unboundHarness, auditLog: unboundLog, template: true });

  // After a successful promotion the proxy IS the host — dispatch goes local.
  const lokal: z.infer<typeof ProxyRufAnfrageSchema>['lokal'] = { register: null };

  return Object.fromEntries(
    Object.entries(template).map(([name, tool]) => [
      name,
      { ...tool, handler: (input: unknown) => dispatch({ tool: name, input, socketPath: opts.socketPath, promote: opts.promote, lokal }) },
    ]),
  );
}
