/**
 * gve.ts — Start und Aufsicht des Live-Dashboards (CR-GC-369/371/404).
 *
 * Aus `mcp-server.ts` herausgelöst, als die Aufsicht dazukam: Starten ist ein Vorgang,
 * Am-Leben-Halten ein zweiter, und der Host-Bootstrap sollte keinen von beiden im Detail
 * kennen.
 *
 * Seit CR-GC-404 gehört der Viewer dem REPO, nicht der Session, die zufällig die
 * Store-Wahl gewonnen hat: JEDE Session (Host wie Proxy) sorgt dafür, dass einer läuft,
 * und erst die LETZTE beendet ihn. Vorher hing das Dashboard am ältesten Fenster —
 * wer es schloss, nahm es allen anderen mit.
 *
 * @author andreas@siglochconsulting
 */
import { isAlive } from '../kernel/store-lock.js';
import { z } from 'zod/v4';
import { closeSync, mkdirSync, openSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { spawn, type ChildProcess } from 'node:child_process';
import { forgetViewer, liveSessions, rememberViewer, rememberedViewerPid, registerSession, reserveSpawn, unregisterSession, viewerAdresse } from './gve-sessions.js';
import { RepoPfadSchema } from '../kernel/repo-pfad-contract.js';
import { AufrufOhneDatenSchema } from './aufruf-ohne-daten-contract.js';
import { ViewerAnfrageSchema, ViewerKonfigurationSchema } from './viewer-config-contract.js';

/**
 * A path in its physical form — the only form two processes can compare. A path
 * that cannot be resolved (a repo the viewer serves but this machine doesn't
 * have) stays as given: it will simply not match, which is the correct verdict.
 */
function physicalPath(p: string): string {
  try {
    return realpathSync(p);
  } catch {
    return p;
  }
}

/** Wohin der Viewer schreibt: `.graphcode/gve.log`, neben seinem pid-Vermerk. */
function viewerLogFile(repoRoot: string): string {
  const dir = join(repoRoot, '.graphcode');
  mkdirSync(dir, { recursive: true });
  return join(dir, 'gve.log');
}

/** Beendet eine Prozessgruppe (der Viewer ist `detached`, also ihr Führer). */
export function killProcessGroup(pid: number): void {
  try {
    process.kill(-pid, 'SIGTERM');
  } catch {
    // Schon weg.
  }
}

/** The installed viewer's CLI entry — resolved from THIS package's dependency tree. */
function resolveGveEntry(): string {
  return createRequire(import.meta.url).resolve('@sigloch/graph-view-edit/bin/gve.mjs');
}

const StartGveDepsSchema = z.object({
  spawnImpl: z.function({ input: [z.any(), z.any(), z.any()], output: z.any() }).optional(),
  fetchImpl: z.function({ input: [z.any(), z.any()], output: z.any() }).optional(),
  env: z.record(z.string(), z.string().optional()).optional(),
  resolveGve: z.function({ input: [], output: z.string() }).optional(),
  now: z.function({ input: [], output: z.number() }).optional(),
  /**
   * Darf dieser Durchlauf einen Viewer STARTEN, oder nur nachsehen? Der Poll dreht das
   * ab, wenn sein Startbudget aufgebraucht ist — nachsehen bleibt richtig (jemand kann
   * von Hand einen gestartet haben), ein vierter Startversuch nicht. Default: ja.
   */
  allowSpawn: z.boolean().optional(),
  /** Wie ein Viewer beendet wird; injizierbar, damit Tests keine echte PID abschiessen. */
  killImpl: z.function({ input: [z.number()], output: z.void() }).optional(),
  /** Lebt dieser Prozess? Injizierbar, weil eine Test-PID auf dem Rechner zufaellig leben kann. */
  pidAlive: z.function({ input: [z.number()], output: z.boolean() }).optional(),
});
export type StartGveDeps = z.infer<typeof StartGveDepsSchema>;

/**
 * Budget der Identitaetsprobe; beide Frager teilen sie ueber `viewerProbe` (`ensureViewer` hier,
 * `graphcode status`). Zwei Kopien derselben Zahl waeren ein Parallelpfad: der Starter
 * duerfte einen Viewer fuer abwesend halten, den der Bericht noch sieht (oder umgekehrt),
 * und genau diese Uneinigkeit erzeugt die Waisen.
 *
 * 750 ms reichen, WEIL die Probe `api/config` fragt — eine Antwort ohne Graph-Rechnung
 * (gemessen 0,5 ms). Gegen `api/dashboard` war dasselbe Budget zu knapp; die Antwort war
 * damals aber nicht ein groesseres Budget, sondern der guenstigere Endpunkt.
 */
const PROBE_TIMEOUT_MS = 750;

/** GVE ist der DEFAULT einer graphcode-Session; abschaltbar per Env, nie unter einem Runner. */
function gveDisabled(env: NodeJS.ProcessEnv): boolean {
  return Boolean(env.GRAPHCODE_NO_GVE || env.VITEST || env.CI);
}

/**
 * Bedient ein laufender Viewer GENAU DIESES Repo?
 *
 * Warum Identität und nicht Erreichbarkeit: eine `dashboard.url` kann von einem
 * fremden Viewer beantwortet werden, der den Port geerbt hat — genau der gemeldete
 * Fehler „`graphcode mcp` in Repo A öffnet das Dashboard von B". `GET
 * <url>api/config` nennt das Repo, das dort bedient wird; verglichen wird
 * PHYSISCH (realpath auf beiden Seiten), damit ein symlink-Pfad — /var vs
 * /private/var auf macOS, ein Worktree hinter einem Link — nicht als fremdes Repo
 * liest. Eine Antwort ohne `repoRoot` stammt von einem Viewer vor
 * graph-view-edit 0.8.0: nicht identifizierbar, also fremd.
 *
 * Warum `api/config` und nicht `api/dashboard` (CR-GC-452): dieselbe Identität,
 * aber ohne Rechnung. `api/dashboard` ermittelt zuerst Readiness über den
 * Host-Socket gegen den Store — in graphcode selbst ~1,1 s gemessen, gegen ein
 * Probe-Budget von 750 ms. Die Probe timeoutete also IMMER, `ensureViewer` las
 * das als „kein Viewer da" und startete einen weiteren; Vite bumpte den Port,
 * der neue schrieb seine Adresse, und die vorige Instanz blieb als Waise
 * stehen — sieben Viewer für ein Repo. Die Probe darf deshalb nichts
 * anfragen, was mit dem Graphen wächst.
 *
 * Ein Timeout heisst seit CR-GC-912 nur noch „antwortet nicht", nicht „ist nicht
 * da": ob ein Viewer da ist, entscheidet `ensureViewer` am Prozess, nicht an der Probe.
 */
async function probeViewer(
  repoRoot: string,
  deps: StartGveDeps,
): Promise<{ url: string; servedBy: string | null } | null> {
  const url = viewerAdresse(repoRoot);
  if (url === null) return null;
  const antwort = await viewerProbe({ url, fetchImpl: deps.fetchImpl });
  return antwort && { url, servedBy: antwort.servedBy };
}

/** Die Anfrage an `viewerProbe` (SCHEMA-viewer-probe-anfrage, CR-GC-1261). */
export const ViewerProbeAnfrageSchema = z.object({ url: z.string(), fetchImpl: z.function({ input: [z.any(), z.any()], output: z.any() }).optional() });
/** Wen der Viewer bedient (SCHEMA-viewer-probe-antwort); `null` = keine Antwort. */
export const ViewerProbeAntwortSchema = z.object({ servedBy: z.string().nullable() }).nullable();

/** Die eine Identitaetsprobe an `api/config`, fuer den Starter und fuer `graphcode status`. */
export async function viewerProbe({
  url,
  fetchImpl,
}: z.infer<typeof ViewerProbeAnfrageSchema>): Promise<z.infer<typeof ViewerProbeAntwortSchema>> {
  try {
    const res = await (fetchImpl ?? fetch)(ViewerAnfrageSchema.parse(new URL('api/config', url).href), {
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    });
    const roh: unknown = res.ok ? await res.json() : {};
    if (roh === null) throw new TypeError('api/config antwortet mit null'); // wie keine Antwort
    const served = ViewerKonfigurationSchema.safeParse(roh).data?.repoRoot;
    return { servedBy: typeof served === 'string' ? served : null };
  } catch {
    return null; // Stale file from a crashed instance — no viewer answering.
  }
}

/**
 * Startet den Viewer als eigene Prozessgruppe und vermerkt seine PID im Repo.
 *
 * Der Viewer ist eine DEPENDENCY, gestartet aus `node_modules` (CR-GC-369) — nicht
 * je Session per `npx -y` geholt. Das kostete einen zweiten Registry-Roundtrip,
 * scheiterte offline und band den Viewer an das, was die Registry gerade `latest`
 * nannte, statt an die getestete Version. `process.execPath` statt Shebang: derselbe
 * node wie dieser Host, unabhängig von Exec-Bits und vom `node` auf dem PATH.
 * Ausgabe nach `.graphcode/gve.log`: fd 1 ist der MCP-JSON-RPC-Kanal, fd 2 hielte die Pipe des Hosts offen.
 */
function spawnViewer(repoRoot: string, deps: StartGveDeps): ChildProcess | null {
  const env = deps.env ?? process.env;
  let bin: string;
  let args: string[];
  if (env.GRAPHCODE_GVE_BIN) {
    [bin, ...args] = env.GRAPHCODE_GVE_BIN.split(' ');
  } else {
    let entry: string;
    try {
      entry = (deps.resolveGve ?? resolveGveEntry)();
    } catch (err) {
      // No viewer installed (a stripped install, a broken hoist): warn and serve
      // without a dashboard. A missing viewer must never take the gate down.
      process.stderr.write(
        `[graphcode] WARN: gve not resolvable (${err instanceof Error ? err.message : String(err)}) — ` +
          'reinstall @sigloch/graphcode, set GRAPHCODE_GVE_BIN, or silence with GRAPHCODE_NO_GVE=1\n',
      );
      return null;
    }
    bin = process.execPath;
    args = [entry];
  }
  // Die Ausgabe des Viewers geht in eine eigene Datei, nie in die stderr des Hosts (CR-GC-865).
  // Ein Viewer, der die stderr-Pipe erbt, haelt sie offen, solange er lebt — und er lebt ueber
  // den Host hinaus, wenn eine zweite Sitzung ihn braucht. Der MCP-Client erkennt das Ende des
  // Hosts erst, wenn alle Pipes zu sind; bis dahin blieb jeder Aufruf ohne Antwort.
  const logFd = openSync(viewerLogFile(repoRoot), 'a');
  const child = (deps.spawnImpl ?? spawn)(bin, [...args, '--repo', repoRoot], {
    stdio: ['ignore', logFd, logFd],
    detached: true,
  });
  closeSync(logFd);
  child.on('error', (err: Error) => {
    process.stderr.write(
      `[graphcode] WARN: gve failed to start (${err.message}) — set GRAPHCODE_GVE_BIN or silence with GRAPHCODE_NO_GVE=1\n`,
    );
  });
  if (child.pid !== undefined) rememberViewer({ repoRoot, pid: child.pid });
  return child;
}

/** Was ein Ensure-Durchlauf vorgefunden bzw. getan hat. */
export type EnsureResult =
  /** Ein Viewer bedient dieses Repo — nichts zu tun. */
  | { kind: 'serving'; url: string }
  /** Wir haben einen gestartet. */
  | { kind: 'spawned'; child: ChildProcess }
  /** Der vermerkte Viewer lebt, antwortet aber nicht — beschaeftigt oder haengend, nicht weg. */
  | { kind: 'unresponsive'; pid: number }
  /** Eine andere Session startet gerade — ihr nicht ins Wort fallen. */
  | { kind: 'busy' }
  /** Kein Viewer startbar (nicht auflösbar) oder abgeschaltet. */
  | { kind: 'unavailable'; reason: string };

/**
 * Ein Durchlauf: sorge dafür, dass EIN Viewer dieses Repo bedient.
 *
 * Die Reservierung (`reserveSpawn`) ist der Grund, warum N parallele Sessions
 * nicht N Viewer starten: zwischen „keiner antwortet" und „der neue bindet den
 * Port" liegen Sekunden, in denen die Identitäts-Probe noch nichts sieht.
 *
 * Gestartet wird nur, wenn kein vermerkter Viewer LEBT (CR-GC-912). Antwortet die
 * Probe nicht, waehrend der Prozess aus `gve.pid` lebt, ist er beschaeftigt — am
 * 2026-11-10 eine synchrone History-Messung von 38,8 s. Vorher galt er dann als
 * Waise, bekam SIGTERM und wurde ersetzt; der Ersatz wich auf den naechsten Port
 * aus, und der offene Browser-Tab blieb tot. Beenden ist nicht umkehrbar, also
 * entscheidet der Prozess, nicht ein Zeitlimit. Ein Viewer, der dauerhaft haengt,
 * bleibt stehen: ein Neustart wuerde seinen Fehler verdecken. Damit startet auch
 * niemand mehr neben einem lebenden Viewer — die Waisen aus CR-GC-452 entstehen
 * nicht mehr, und es gibt nichts mehr abzuraeumen.
 */
export async function ensureViewer(repoRoot: string, deps: StartGveDeps = {}): Promise<EnsureResult> {
  // Der Pfad geht als `--repo` an den Viewer: ein leerer Pfad zeigt kein Repo (CR-GC-989).
  RepoPfadSchema.parse(repoRoot);
  const env = deps.env ?? process.env;
  if (gveDisabled(env)) return { kind: 'unavailable', reason: 'disabled' };
  const mine = physicalPath(repoRoot);
  const found = await probeViewer(repoRoot, deps);
  if (found && found.servedBy !== null && physicalPath(found.servedBy) === mine) {
    return { kind: 'serving', url: found.url };
  }
  if (found) {
    process.stderr.write(
      `[graphcode] gve: ${found.url} serves ${found.servedBy ?? 'another repo'}, ` +
        `not ${mine} — starting this repo's own dashboard\n`,
    );
  }
  const remembered = rememberedViewerPid(repoRoot);
  if (remembered !== null && (deps.pidAlive ?? isAlive)(remembered)) {
    return { kind: 'unresponsive', pid: remembered };
  }
  if (deps.allowSpawn === false) return { kind: 'unavailable', reason: 'budget spent' };
  if (!reserveSpawn(repoRoot, (deps.now ?? Date.now)())) return { kind: 'busy' };
  const child = spawnViewer(repoRoot, deps);
  if (!child) return { kind: 'unavailable', reason: 'gve not resolvable' };
  return { kind: 'spawned', child };
}

/** Wie oft nachgesehen wird, ob das Dashboard noch da ist. */
const POLL_MS = 10_000;
/** So lange muss ein Viewer gelebt haben, damit seine Vorgaenger nicht mehr zaehlen. */
const STABLE_MS = 60_000;
/** SCHEMA-gve-supervise-antwort: der Griff zum Abmelden, oder `null`, wenn der Viewer abgeschaltet ist (CR-GC-1253). */
export const GveSuperviseAntwortSchema = z.object({ stop: z.function() }).nullable();

/** So viele erfolglose Startversuche in Folge, dann nur noch eine ehrliche stderr-Zeile. */
const MAX_ATTEMPTS = 3;

export interface GveHandle {
  /** Diese Session braucht das Dashboard nicht mehr (Sessionende). */
  stop(): void;
}

const AttachDepsSchema = z.object({
  ...StartGveDepsSchema.shape,
  setIntervalImpl: z.function({ input: [z.any(), z.any()], output: z.any() }).optional(),
  /** Die eigene Sitzung; injizierbar, damit ein Test zwei Sitzungen stellen kann. */
  pid: z.number().optional(),
});
export type AttachDeps = z.infer<typeof AttachDepsSchema>;

/** Die Anfrage an `attachGve` (SCHEMA-attach-gve-anfrage, CR-GC-1261). */
export const AttachGveAnfrageSchema = z.object({ repoRoot: z.string(), ...AttachDepsSchema.shape });

/**
 * Beendet den Viewer, wenn keine Session dieses Repos mehr lebt.
 *
 * Beendet wird nur, was graphcode selbst gestartet hat (`.graphcode/gve.pid`) — ein
 * von Hand gestarteter `gve --repo .` gehoert seinem Starter und wird nicht abgeraeumt.
 */
function stopViewerIfLastSession(repoRoot: string, kill: (pid: number) => void): void {
  if (liveSessions(repoRoot).length > 0) return;
  const pid = rememberedViewerPid(repoRoot);
  if (pid === null) return;
  kill(pid);
  forgetViewer(repoRoot);
}

/**
 * Haengt diese Session an das Dashboard des Repos (CR-GC-404).
 *
 * Drei Regeln, eine Quelle:
 *   - jede Session sorgt dafuer, dass EIN Viewer laeuft (Wahlgewinner wie Proxy),
 *   - die Aufsicht ist ein Poll, kein Eltern-Kind-Band: so merkt auch eine Session
 *     den Tod des Viewers, die ihn nicht gestartet hat,
 *   - erst die letzte Session beendet ihn.
 *
 * Grenzen sind Absicht: nach drei erfolglosen Startversuchen wird nicht weiter
 * gestartet. Ein Viewer, der dreimal in Folge sofort stirbt, hat ein Problem, das ein
 * vierter Start nicht loest (belegter Port, kaputte Installation) — dann ist eine
 * ehrliche stderr-Zeile besser als eine Neustartschleife. Gepollt wird trotzdem
 * weiter: startet jemand von Hand einen Viewer, zaehlt das Budget wieder von vorn.
 * Ein Viewer, der lange genug lief, setzt es ebenfalls zurueck — sonst wuerde eine
 * Woche alte Session an drei ueber Tage verteilten Abstuerzen verhungern.
 */
export async function attachGve(anfrage: z.infer<typeof AttachGveAnfrageSchema>): Promise<GveHandle | null> {
  const { repoRoot, ...deps } = anfrage;
  const env = deps.env ?? process.env;
  if (gveDisabled(env)) return null;
  const now = deps.now ?? Date.now;
  const pid = deps.pid ?? process.pid;
  registerSession({ repoRoot, pid });

  let stopped = false;
  let attempts = 0;
  let dead = false; // kein Viewer installiert: Pollen waere sinnlos
  let lastSpawnAt = 0;
  let announced = '';

  /** Sagt eine Lage EINMAL — ein 10-Sekunden-Poll darf die stderr nicht zumuellen. */
  const announce = (line: string): void => {
    if (announced === line) return;
    announced = line;
    process.stderr.write(line);
  };

  const tick = async (): Promise<void> => {
    if (stopped || dead) return;
    const result = await ensureViewer(repoRoot, { ...deps, allowSpawn: attempts < MAX_ATTEMPTS });
    switch (result.kind) {
      case 'serving':
        if (lastSpawnAt && now() - lastSpawnAt >= STABLE_MS) attempts = 0;
        announce(`[graphcode] gve: dashboard at ${result.url}\n`);
        return;
      case 'busy':
        return;
      case 'unresponsive':
        announce(
          `[graphcode] gve: viewer pid ${result.pid} lebt, antwortet aber nicht — kein Neustart. ` +
            'Haengt er dauerhaft, von Hand beenden; die naechste Umfrage startet dann neu.\n',
        );
        return;
      case 'spawned':
        attempts++;
        lastSpawnAt = now();
        announce('[graphcode] gve: dashboard starting — URL lands in docs/views/dashboard.url\n');
        return;
      case 'unavailable':
        if (result.reason === 'budget spent') {
          announce(
            `[graphcode] WARN: gve: dashboard did not come up in ${MAX_ATTEMPTS} attempts — no further ` +
              'restarts. Start it by hand with `gve --repo .` after fixing the cause.\n',
          );
          return;
        }
        dead = true; // nicht aufloesbar — daran aendert der naechste Poll nichts
        return;
    }
  };

  await tick();
  const timer = (deps.setIntervalImpl ?? setInterval)(() => void tick(), POLL_MS);
  (timer as { unref?: () => void }).unref?.();

  return {
    stop(daten?: unknown): void {
      // Der Aufruf überträgt nichts; ein Argument ist ein Fehler des Aufrufers (CR-GC-989).
      AufrufOhneDatenSchema.parse(daten);
      if (stopped) return;
      stopped = true;
      clearInterval(timer as NodeJS.Timeout);
      unregisterSession({ repoRoot, pid });
      stopViewerIfLastSession(repoRoot, deps.killImpl ?? killProcessGroup);
    },
  };
}
