/**
 * status.ts — `graphcode status` (CR-GC-368): läuft mein Host, und wo ist MEIN Dashboard?
 *
 * Beantwortet genau die zwei Fragen, die ein Mensch beim Öffnen eines Repos hat,
 * ohne dass er einen Port kennen, `lsof` bedienen oder eine Datei interpretieren muss.
 *
 * Warum die Identitätsprobe (und nicht „Datei lesen, URL zeigen"): jede GVE-Instanz
 * startet auf demselben Default-Port (4317) und Vite bumpt bei Konflikt. Repo A kann
 * `:4317` in seine `dashboard.url` schreiben, sterben, und Repo Bs Viewer übernimmt den
 * Port — die Datei zeigt dann auf ein FREMDES Repo. `GET <url>api/config` nennt den
 * bedienten `repoRoot`; nur der zählt. Gefragt wird `api/config` und nicht
 * `api/dashboard`, weil dessen Antwort erst Readiness rechnet (~1,1 s in diesem Repo)
 * und damit regelmäßig über dem Probe-Budget lag — ein laufendes Dashboard las sich
 * dann als „läuft nicht" (CR-GC-452). Verglichen wird physisch (realpath beidseitig),
 * sonst liest ein Symlink-Start (/var vs. /private/var auf macOS, ein Worktree über
 * einen Link) als fremdes Repo. Dieselbe Regel wie in `maybeStartGve` — eine Wahrheit
 * über „gehört dieser Viewer zu mir", zwei Aufrufer.
 *
 * Warum die Versions-Zeile (CR-GC-376): eine angezeigte Version, die nicht die
 * laufende ist, ist derselbe Defekt wie ein Dashboard, das ein fremdes Repo zeigt.
 * Drei Builds können hier auseinanderlaufen — das getippte CLI, der Host, der den
 * Store besitzt (er lebt mit dem Code, mit dem er gebootet hat), und der Repo-Install
 * in `node_modules`, den `npx` aus `.mcp.json` ZUERST nimmt. Verglichen wird rein
 * lokal; „gibt es in der Registry etwas Neueres" ist eine andere Frage mit Netz,
 * Timeout und Cache (FUNC-search-updates, Entwurf) und gehört nicht in ein Verb,
 * das immer antworten muss.
 *
 * Read-only: `status` startet und stoppt nichts. Gestartet wird das Dashboard vom
 * MCP-Host, beendet mit ihm.
 *
 * @author andreas@siglochconsulting
 */
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { z } from 'zod';
import { join, dirname } from 'node:path';
import { hostname } from 'node:os';
import { deriveMemberName } from './mcp-server.js';
import { paketStand } from '../kernel/package-version.js';
import { PACKAGE_NAME, HOST_ENTRY } from './scaffold-templates.js';
import { readLockOwner } from '../kernel/store-lock.js';
import { LockOwner } from '../kernel/lock-owner-contract.js';
import { neuesteAenderung, installierteContracts, bootStempel } from '../kernel/build-stamp.js';
// Das Probe-Budget gehoert dem Viewer-Modul: Bericht und Starter muessen sich ueber
// „laeuft ein Viewer" einig sein, sonst startet der eine, was der andere schon sieht.
import { PROBE_TIMEOUT_MS } from './gve.js';
// „Lebt diese PID" hat EINEN Besitzer (CR-GC-452) — die lokale Kopie ist geloescht.
import { isAlive, rememberedViewerPid } from './gve-sessions.js';
import { ViewerAnfrageSchema, ViewerKonfigurationSchema } from './viewer-config-contract.js';


export const HostStatusSchema = z.object({
  /** `running` = Lock gehört einem lebenden Prozess; `stale` = Owner tot; `none` = kein Lock. */
  state: z.enum(['running', 'stale', 'none']),
  pid: z.number().optional(),
  hostname: z.string().optional(),
  startedAt: z.string().optional(),
  /** Der Build des Owners (Lock-Stempel, CR-GC-376) — fehlt bei Locks älterer Owner. */
  version: z.string().optional(),
  /** Womit der Owner gebootet hat (CR-GC-620) — fehlt bei Locks älterer Owner. */
  boot: LockOwner.shape.boot.optional(),
});
export type HostStatus = z.infer<typeof HostStatusSchema>;

export const DashboardStatusSchema = z.object({
  /**
   * `running` = bedient DIESES Repo; `foreign` = antwortet, bedient ein anderes;
   * `unidentified` = antwortet, nennt sein Repo aber nicht (Viewer älter als das
   * `repoRoot`-Feld) — nicht als meiner verwertbar; `unresponsive` = antwortet nicht, der
   * vermerkte Viewer-Prozess lebt aber (beschaeftigt oder haengend, CR-GC-912);
   * `not-running` = keine/tote Adresse und kein lebender Viewer.
   */
  state: z.enum(['running', 'foreign', 'unidentified', 'unresponsive', 'not-running']),
  url: z.string().optional(),
  /** Bei `unresponsive`: der lebende, stumme Viewer-Prozess. */
  pid: z.number().optional(),
  /** Bei `foreign`: das Repo, das die antwortende Instanz tatsächlich bedient. */
  servedRepo: z.string().optional(),
});
export type DashboardStatus = z.infer<typeof DashboardStatusSchema>;

export const VersionStatusSchema = z.object({
  /** Der Build, der DIESEN Bericht schreibt. */
  cli: z.string(),
  /** Der Build, der den Store besitzt (Lock-Stempel) — fehlt, wenn kein Host läuft. */
  host: z.string().optional(),
  /** Der Build, den eine Agent-Session in diesem Repo bootet (`node_modules`). */
  repo: z.string().optional(),
  /** Wie `.mcp.json` den Host startet: `repo` = node_modules (CR-GC-528), `npx` = Auflösung (Drift). Fehlt bei fremder oder keiner Startzeile. */
  start: z.enum(['repo', 'npx']).optional(),
  /**
   * `ok` = alle vorhandenen Zahlen gleich; `drift` = mindestens eine ist älter;
   * `host-unknown` = ein Host läuft, sein Lock nennt aber keine Version (Build vor
   * diesem Stempel) — nicht als gleich verwertbar.
   */
  state: z.enum(['ok', 'drift', 'host-unknown']),
  /** Bei `drift`/`host-unknown`: die EINE nächste Aktion. */
  action: z.string().optional(),
});
export type VersionStatus = z.infer<typeof VersionStatusSchema>;

/** `RepoStatus` (SCHEMA-repo-status, FLOW-install-result-collect-status, CR-GC-959) — der Bericht von `graphcode status`. */
export const RepoStatusSchema = z.object({
  repoRoot: z.string(),
  member: z.string(),
  host: HostStatusSchema,
  dashboard: DashboardStatusSchema,
  version: VersionStatusSchema,
});
export type RepoStatus = z.infer<typeof RepoStatusSchema>;

interface StatusDeps {
  fetchImpl?: typeof fetch;
  /** Liveness-Probe des Lock-Owners; injizierbar, weil `process.kill` im Test nicht steuerbar ist. */
  pidAlive?: (pid: number) => boolean;
  hostnameImpl?: () => string;
  /** Die eigene Version; injizierbar, damit ein Test nicht gegen die echte package.json driftet. */
  cliVersion?: string;
  /**
   * Der JETZIGE Stand des Code-Verzeichnisses, aus dem der HOST gebootet hat (CR-GC-620).
   * Injizierbar, weil ein Test keine Datei anfassen muss, um eine mtime zu setzen.
   */
  plattenStand?: (codeRoot: string) => PlattenStand;
}

/**
 * Ein Pfad in seiner physischen Form — die einzige Form, in der zwei Prozesse
 * vergleichen können. Nicht auflösbar (ein Repo, das der Viewer bedient, das diese
 * Maschine aber nicht hat) → wie geliefert: passt dann schlicht nicht, was das
 * richtige Urteil ist.
 */
function physicalPath(p: string): string {
  try {
    return realpathSync(p);
  } catch {
    return p;
  }
}

/**
 * Host-Zustand aus `.graphcode/owner.lock` — derselben Datei, die `StoreLock` schreibt,
 * gelesen über DENSELBEN Vertrag (`readLockOwner`, CR-GC-420). Die frühere lokale
 * `typeof`-Prüfung ist gelöscht: ein Vertrag mit zwei Auslegungen ist ein Parallelpfad.
 */
export function readHostStatus(repoRoot: string, deps: StatusDeps = {}): HostStatus {
  const lockPath = join(repoRoot, '.graphcode', 'owner.lock');
  if (!existsSync(lockPath)) return { state: 'none' };
  const owner = readLockOwner(lockPath);
  // Unlesbar oder nicht vertragskonform = kein Owner, den man benennen könnte.
  if (!owner) return { state: 'stale' };
  const base = { pid: owner.pid, hostname: owner.hostname, startedAt: owner.startedAt, version: owner.version, boot: owner.boot };
  // Fremder Host: Liveness ist von hier aus nicht prüfbar — als laufend melden statt
  // einen fremden Rechner für tot zu erklären (dieselbe Vorsicht wie StoreLock).
  const here = (deps.hostnameImpl ?? hostname)();
  if (owner.hostname !== here) return { state: 'running', ...base };
  const alive = (deps.pidAlive ?? isAlive)(owner.pid);
  return { state: alive ? 'running' : 'stale', ...base };
}

/** Dashboard-Zustand: Adresse aus `docs/views/dashboard.url`, Wahrheit aus `api/config`. */
async function readDashboardStatus(repoRoot: string, deps: StatusDeps): Promise<DashboardStatus> {
  const urlFile = join(repoRoot, 'docs', 'views', 'dashboard.url');
  if (!existsSync(urlFile)) return { state: 'not-running' };
  const url = readFileSync(urlFile, 'utf8').trim();
  if (!url) return { state: 'not-running' };
  try {
    const res = await (deps.fetchImpl ?? fetch)(ViewerAnfrageSchema.parse(new URL('api/config', url).href), {
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    });
    const roh: unknown = res.ok ? await res.json() : {};
    if (roh === null) throw new TypeError('api/config antwortet mit null'); // wie keine Antwort
    const served = ViewerKonfigurationSchema.safeParse(roh).data?.repoRoot;
    if (typeof served === 'string' && physicalPath(served) === physicalPath(repoRoot)) {
      return { state: 'running', url };
    }
    // Antwortet, ist aber nicht meiner. Ein Viewer ohne `repoRoot` ist zu alt für das
    // Feld: nicht identifizierbar — eigener Zustand, weil die nächste Aktion eine andere
    // ist (Viewer erneuern statt Adresse ignorieren).
    if (typeof served !== 'string') return { state: 'unidentified', url };
    return { state: 'foreign', url, servedRepo: served };
  } catch {
    // Stumm heisst nicht weg (CR-GC-912): lebt der vermerkte Viewer, ist er beschaeftigt.
    // Sonst ist die Datei aus einer hart gekillten Instanz (kein Shutdown, keine Aufräumung).
    const pid = rememberedViewerPid(repoRoot);
    if (pid !== null && (deps.pidAlive ?? isAlive)(pid)) return { state: 'unresponsive', url, pid };
    return { state: 'not-running' };
  }
}

/**
 * Die Version, die eine Agent-Session in diesem Repo tatsächlich bootet.
 *
 * `.mcp.json` startet `node node_modules/@sigloch/graphcode/dist/cli.js mcp`
 * (CR-GC-528) — ein Repo mit altem `node_modules` bootet also den alten Build,
 * während dasselbe Verb im Terminal (globales Paket) den neuen fährt. Genau diese
 * Zahl fehlt sonst im Bericht.
 */
export function readRepoInstallVersion(repoRoot: string): string | undefined {
  const manifest = join(repoRoot, 'node_modules', '@sigloch', 'graphcode', 'package.json');
  if (!existsSync(manifest)) return undefined;
  try {
    const version = (JSON.parse(readFileSync(manifest, 'utf8')) as { version?: unknown }).version;
    return typeof version === 'string' && version.length > 0 ? version : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Wie `.mcp.json` den Host startet (CR-GC-529) — ersetzt den Pin-Leser aus CR-GC-378.
 *
 * `repo` = die von `init`/`upgrade` geschriebene Zeile `node HOST_ENTRY mcp` (CR-GC-528):
 * sie bootet, was `node_modules` hält; die Version ist `readRepoInstallVersion`.
 * `npx` = eine graphcode-npx-Zeile, mit oder ohne Version: was sie bootet, entscheidet
 * die Auflösung, und ein `npm link` erreicht sie nicht — Drift.
 * `foreign` = eine eigene Startzeile (graphcodes Repo: `node dist/cli.js mcp`), über die
 * dieser Bericht nicht urteilt. `undefined` = kein graphcode-Eintrag.
 */
export function readHostStart(repoRoot: string): 'repo' | 'npx' | 'foreign' | undefined {
  const cfgPath = join(repoRoot, '.mcp.json');
  if (!existsSync(cfgPath)) return undefined;
  try {
    const cfg = JSON.parse(readFileSync(cfgPath, 'utf8')) as {
      mcpServers?: Record<string, { command?: unknown; args?: unknown }>;
    };
    const entry = cfg.mcpServers?.graphcode;
    if (!entry) return undefined;
    const args = Array.isArray(entry.args) ? (entry.args as unknown[]) : [];
    if (entry.command === 'node' && args[0] === HOST_ENTRY) return 'repo';
    const namesGraphcode = args.some((a) => typeof a === 'string' && (a === PACKAGE_NAME || a.startsWith(`${PACKAGE_NAME}@`)));
    if (entry.command === 'npx' && namesGraphcode) return 'npx';
    return 'foreign';
  } catch {
    return undefined;
  }
}

/** Vergleicht `1.10.0` > `1.9.0` numerisch je Stelle; Vorabkennung entscheidet zuletzt. */
export function compareVersions(a: string, b: string): number {
  const parts = (v: string): number[] => v.split('-')[0].split('.').map((n) => Number.parseInt(n, 10) || 0);
  const [pa, pb] = [parts(a), parts(b)];
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return a === b ? 0 : a < b ? -1 : 1;
}

/**
 * Der Versions-Befund. Rein lokal — KEINE Registry-Abfrage: `status` ist read-only
 * und darf nicht an einem Proxy hängen, und die Frage „ist woanders etwas Neueres"
 * ist eine andere als „widersprechen sich die Zahlen HIER" (FUNC-search-updates,
 * Entwurf).
 *
 * Ziel ist die höchste vorhandene Zahl — der neueste Build, der auf dieser Maschine
 * schon liegt. Die Reihenfolge der Aktion ist nicht kosmetisch: der Repo-Install ist
 * zuerst dran, weil er das ist, was die nächste Agent-Session bootet.
 */
/** Was JETZT auf der Platte liegt: neueste Änderung (0 = nicht lesbar) und installierte contracts-Version. */
const PlattenStandSchema = z.object({ codeMtimeMs: z.number().min(0), contracts: z.string().min(1).optional() });
type PlattenStand = z.infer<typeof PlattenStandSchema>;

/** Der jetzige Stand eines fremden Code-Verzeichnisses — die Paketwurzel liegt eine Ebene darüber. */
function plattenStandVon(codeRoot: string): PlattenStand {
  return { codeMtimeMs: neuesteAenderung(codeRoot), contracts: installierteContracts(dirname(codeRoot)) };
}

/** Die Anfrage an `judgeBootDrift`: der Stempel des Prozesses; `stand` ersetzt das Lesen der Platte (CR-GC-1236). */
export const HostAlterAnfrageSchema = z.object({ boot: LockOwner.shape.boot, stand: PlattenStandSchema.optional() });
export type HostAlterAnfrage = z.infer<typeof HostAlterAnfrageSchema>;

/** Der Grund, warum der Code des Prozesses veraltet ist; `null` = aktuell oder nicht beurteilbar (CR-GC-1236). */
export const HostAlterSchema = z.string().min(1).nullable();
export type HostAlter = z.infer<typeof HostAlterSchema>;

/**
 * CR-GC-620 — laeuft der Host noch mit dem, was auf der Platte liegt? Der Stempel
 * des Prozesses rein, Grund raus; den Stand der Platte liest die Funktion selbst (CR-GC-1236).
 *
 * `judgeVersions` darunter vergleicht drei Versions-STRINGS. Die bewegen sich bei einem
 * `npm run build` nicht (`rm -rf dist && tsc` laesst die Nummer stehen) und auch nicht bei einem
 * contracts-Tausch unter derselben graphcode-Version. Gemessen 2026-09-23: Host pid 2422 vom
 * Vortag 19:28, `dist` gebaut 07:04 — Bericht `Version OK`. Nach dem Reconnect (pid 67732, 07:32)
 * stand dieselbe Zeile. Ob der Host 27 Minuten juenger als der Build ist oder elf Stunden aelter,
 * war am Werkzeug nicht zu unterscheiden.
 *
 * Kein Urteil ohne Messwert: fehlt der Stempel (aelterer Build) oder ist eine der beiden
 * mtime-Zahlen `0` (Verzeichnis nicht lesbar), gibt es `null` — „nicht beurteilbar", nie
 * „unveraendert". Ein Vergleich gegen 0 meldete sonst jedem Host Drift.
 */
export function judgeBootDrift(anfrage: HostAlterAnfrage): HostAlter {
  const { boot, stand } = HostAlterAnfrageSchema.parse(anfrage);
  let grund: HostAlter = null;
  if (boot) {
    const jetzt = stand ?? plattenStandVon(boot.codeRoot);
    if (boot.codeMtimeMs > 0 && jetzt.codeMtimeMs > boot.codeMtimeMs) {
      grund = `Code unter ${boot.codeRoot} wurde nach dem Boot des Hosts gebaut`;
    } else if (boot.contracts && jetzt.contracts && boot.contracts !== jetzt.contracts) {
      grund = `contracts ${boot.contracts} beim Boot, ${jetzt.contracts} installiert`;
    }
  }
  return HostAlterSchema.parse(grund);
}

/** Ist der Code dieses Prozesses (Stempel beim Laden) aelter als der Build auf der Platte? Grund oder `null`. */
export function eigenerCodeVeraltet(): HostAlter {
  return judgeBootDrift({ boot: bootStempel });
}

/** Die EINE Aktion, wenn der Host mit altem Code laeuft. Der Reconnect ersetzt den Prozess. */
const RECONNECT = 'MCP-Server neu verbinden (/mcp → reconnect), sonst Agent-Session neu starten';

function judgeVersions(repoRoot: string, host: HostStatus, deps: StatusDeps): VersionStatus {
  const cli = deps.cliVersion ?? paketStand().version;
  const repo = readRepoInstallVersion(repoRoot);
  const hostVersion = host.state === 'running' ? host.version : undefined;
  const start = readHostStart(repoRoot);
  const base: VersionStatus = {
    cli,
    host: hostVersion,
    repo,
    start: start === 'foreign' ? undefined : start,
    state: 'ok',
  };

  // Eine npx-Startzeile bootet, was die Auflösung ergibt — keine Zahl im Repo sagt, welcher
  // Build das ist, und ein Link erreicht ihn nicht (CR-GC-528). `upgrade` schreibt die Zeile neu.
  if (start === 'npx') {
    return { ...base, state: 'drift', action: 'graphcode upgrade' };
  }
  // Die Repo-Startzeile ohne Install bootet nichts: der Host bricht beim Start ab.
  if (start === 'repo' && !repo) {
    return { ...base, state: 'drift', action: 'npm install' };
  }

  const known = [cli, hostVersion, repo].filter((v): v is string => typeof v === 'string');
  const target = known.reduce((max, v) => (compareVersions(v, max) > 0 ? v : max), known[0]);
  const behind = (v: string | undefined): boolean => typeof v === 'string' && compareVersions(v, target) < 0;

  // Eine Aktion für jeden Fall: `graphcode upgrade` zieht den Repo-Install, schreibt die
  // Artefakte aus dem neuen Build und beendet den alten Host. Der Mensch soll nicht
  // wissen muessen, WELCHE der drei Zahlen hinterherhinkt — nur, dass sie es tun.
  if (behind(repo) || behind(hostVersion)) {
    return { ...base, state: 'drift', action: 'graphcode upgrade' };
  }
  // Nur das getippte CLI ist alt: das liegt ausserhalb des Repos, deshalb `--global`.
  if (behind(cli)) {
    return { ...base, state: 'drift', action: 'graphcode upgrade --global' };
  }
  // CR-GC-620: die Zahlen stimmen überein — läuft der Host trotzdem mit altem Code? Gefragt
  // wird der Stand DES HOSTS (`boot.codeRoot`), nicht der eigene: `status` kann aus einem
  // anderen Install laufen als der Host, und dessen `dist` ist die Antwort.
  if (host.state === 'running' && host.boot) {
    const grund = judgeBootDrift({ boot: host.boot, stand: deps.plattenStand?.(host.boot.codeRoot) });
    if (grund) return { ...base, state: 'drift', action: `${grund} → ${RECONNECT}` };
  }
  // Der fehlende Stempel kommt ZULETZT: ein Host ohne Versionsangabe ist ein
  // Erkenntnis-, kein Handlungsproblem — solange eine BEKANNTE Zahl hinterherhinkt,
  // ist deren Fix die nuetzlichere Aktion.
  if (host.state === 'running' && !hostVersion) {
    return {
      ...base,
      state: 'host-unknown',
      action: 'graphcode upgrade — sein Build stempelt seine Version nicht in den Lock',
    };
  }
  // CR-GC-620: gleiche Nummer, aber kein Boot-Stempel — dann ist „aktuell" eine Behauptung,
  // keine Messung. Das ist genau der Zustand, den dieser CR beseitigt, und er beseitigt sich
  // selbst: ein Reconnect stempelt den neuen Host, danach ist die Zeile wieder eine Aussage.
  if (host.state === 'running' && !host.boot) {
    return {
      ...base,
      state: 'host-unknown',
      action: `sein Lock sagt nicht, womit er gebootet hat → ${RECONNECT}`,
    };
  }
  return base;
}

/** Erhebt den Zustand des Repos. Read-only, ohne Store-Zugriff (nimmt keinen Lock). */
export async function collectStatus(repoRoot: string, deps: StatusDeps = {}): Promise<RepoStatus> {
  const host = readHostStatus(repoRoot, deps);
  const status: RepoStatus = {
    repoRoot,
    member: deriveMemberName(repoRoot),
    host,
    dashboard: await readDashboardStatus(repoRoot, deps),
    version: judgeVersions(repoRoot, host, deps),
  };
  RepoStatusSchema.parse(status); // Erzeuger parst an der Grenze und gibt das Original zurück (CR-GC-959)
  return status;
}

/** Feste Spaltenbreite, damit die zwei Zeilen als Tabelle lesbar sind. */
function row(label: string, state: string, detail: string): string {
  return `  ${label.padEnd(11)} ${state.padEnd(14)} ${detail}`;
}

/**
 * Der Bericht. Jede Nicht-OK-Zeile nennt EINE nächste Aktion — nie ein Menü, sonst
 * wird der Bericht gelesen und weggelegt (dieselbe Regel wie `firstStepHint`).
 */
export function formatStatus(s: RepoStatus): string {
  const host =
    s.host.state === 'running'
      ? row('MCP-Host', 'OK', `pid ${s.host.pid}${s.host.startedAt ? `, seit ${s.host.startedAt}` : ''}`)
      : s.host.state === 'stale'
        ? row('MCP-Host', 'läuft nicht', `→ Lock von pid ${s.host.pid ?? '?'} ist verwaist; graphcode mcp`)
        : row('MCP-Host', 'läuft nicht', '→ graphcode mcp');
  const dash =
    s.dashboard.state === 'running'
      ? row('Dashboard', 'OK', s.dashboard.url ?? '')
      : s.dashboard.state === 'foreign'
        ? row('Dashboard', 'fremdes Repo', `${s.dashboard.url} bedient ${s.dashboard.servedRepo}`)
        : s.dashboard.state === 'unidentified'
          ? row('Dashboard', 'unbekannt', `${s.dashboard.url} nennt sein Repo nicht (Viewer veraltet) → Agent-Session neu starten`)
          : s.dashboard.state === 'unresponsive'
            ? row('Dashboard', 'antwortet nicht', `pid ${s.dashboard.pid} lebt, ${s.dashboard.url} schweigt → rechnet er noch? Haengt er, von Hand beenden`)
            : row('Dashboard', 'läuft nicht', '→ startet mit dem MCP-Host; GRAPHCODE_NO_GVE gesetzt?');
  const parts = [
    `CLI ${s.version.cli}`,
    s.version.host ? `Host ${s.version.host}` : null,
    s.version.repo ? `Repo ${s.version.repo}` : null,
    s.version.start === 'npx' ? 'Start npx' : null,
  ].filter((p): p is string => p !== null);
  const ver =
    s.version.state === 'ok'
      ? row('Version', 'OK', parts.join(' · '))
      : row('Version', s.version.state === 'drift' ? 'Drift' : 'unbekannt', `${parts.join(' · ')} → ${s.version.action}`);
  return `graphcode status — ${s.member}  (${s.repoRoot})\n${host}\n${dash}\n${ver}\n`;
}

/** Beide grün? Bestimmt den Exit-Code, damit ein Skript den Zustand abfragen kann. */
export function statusIsHealthy(s: RepoStatus): boolean {
  // Versions-Drift zählt als ungesund: eine angezeigte Zahl, die nicht die laufende
  // ist, ist derselbe Defekt wie ein Dashboard, das ein fremdes Repo zeigt.
  return s.host.state === 'running' && s.dashboard.state === 'running' && s.version.state === 'ok';
}
