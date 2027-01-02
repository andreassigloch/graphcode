/**
 * upgrade.ts — `graphcode upgrade` (CR-GC-377): ein Befehl, der wirklich alles aktuell macht.
 *
 * Vorgänger war `graphcode update`, und dessen Name war eine Lüge: es refreshte
 * Artefakte und schrieb einen Dep-Range, installierte aber nichts und beendete keinen
 * Host. Wer „update" tippte, blieb mit drei ungetanen Schritten zurück (Install,
 * Artefakte aus dem NEUEN Build, alter Host im Speicher) — und musste dafür wissen,
 * wie npx auflöst und wer den Store besitzt. Genau das soll ein Nutzer NICHT lernen
 * müssen. `update` ist deshalb ersatzlos gestrichen, nicht umbenannt.
 *
 * Die Reihenfolge ist die ganze Logik:
 *
 *   1. Ziel bestimmen — `npm view` (oder `--to <version>`, damit der Befehl auch
 *      ohne Registry benutzbar bleibt).
 *   2. Repo-Install ziehen — das ist der Build, den `npx` aus `.mcp.json` ZUERST
 *      nimmt, also der, den die nächste Agent-Session bootet.
 *   3. Artefakte vom NEU installierten Build schreiben lassen (Re-Exec), nicht vom
 *      laufenden. Sonst schreibt der alte Build die Skills der neuen Version — genau
 *      die Drift, die dieser Befehl beseitigt.
 *   4. Den alten Host beenden. Ein Prozess lebt mit dem Code, mit dem er gebootet hat;
 *      ohne diesen Schritt ist nach dem Upgrade weiter die alte Ontologie im Betrieb.
 *
 * Kein Schritt ist optional-still: jeder landet im Bericht, auch wenn er übersprungen
 * wurde. `--check` macht nichts und berichtet nur.
 *
 * @author andreas@siglochconsulting
 */
import { spawnSync } from 'node:child_process';
import { z } from 'zod';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { hostname } from 'node:os';
import { OPENCODE_CONTEXT_NOTE, PACKAGE_NAME } from './scaffold-templates.js';
// CR-GC-538: die Bestandsquelle. Dieselbe Funktion, die `graphcode skills sync` fährt —
// im Trockenlauf, damit `--check` nichts schreibt.
import { packageRepoKind } from './scaffold.js';
import { syncSkills } from './skill-sync.js';
import { policyNachziehen } from './config-nachziehen.js';
import { paketStand } from '../kernel/package-version.js';
import { readHostStatus, readRepoInstallVersion, compareVersions } from './status.js';
// „Lebt diese PID" hat EINEN Besitzer (CR-GC-452) — die lokale Kopie ist geloescht.
import { StoreLock, isAlive } from '../kernel/store-lock.js';
import { ProgrammAufrufSchema, ProgrammErgebnisSchema } from './programm-lauf-contract.js';

/**
 * Ab dieser Version kennt der installierte Build `upgrade --refresh-only`.
 * Darunter heißt der Artefakt-Refresh noch `update` — Migrations-Schalter für genau
 * diesen Übergang, löschbar, sobald kein Repo mehr unter 0.17.0 liegt.
 */
const REFRESH_ONLY_SINCE = '0.17.0';

/** Wie lange auf das Verschwinden des Locks gewartet wird, nachdem der Host SIGTERM bekam. */
const HOST_STOP_TIMEOUT_MS = 5000;
const HOST_STOP_POLL_MS = 100;

export class UpgradeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UpgradeError';
  }
}

/** Anfrage von `executeUpgrade` (SCHEMA-upgrade-anfrage, CR-GC-1252). */
export const UpgradeAnfrageSchema = z.strictObject({
  repoRoot: z.string().min(1),
  /** Nur berichten, nichts ändern. */
  check: z.boolean().optional(),
  /** Den laufenden Host NICHT beenden (er fährt dann weiter auf altem Code). */
  keepHost: z.boolean().optional(),
  /** Auch das global installierte Paket ziehen — sonst fasst dieser Befehl nur das Repo an. */
  global: z.boolean().optional(),
  /** Zielversion explizit; überspringt die Registry-Abfrage (offline benutzbar). */
  to: z.string().optional(),
  /** Programmlauf, Prozesse, Rechnername, eigene Version, Pause: injizierbar für Tests. */
  run: z.function({ input: [z.any(), z.any(), z.any()], output: z.any() }).optional(),
  pidAlive: z.function({ input: [z.number()], output: z.boolean() }).optional(),
  killPid: z.function({ input: [z.number()], output: z.void() }).optional(),
  hostnameImpl: z.function({ input: [], output: z.string() }).optional(),
  cliVersion: z.string().optional(),
  sleep: z.function({ input: [z.any()], output: z.any() }).optional(),
});

export interface UpgradeDeps {
  /** Kommando-Ausführung; injizierbar, damit ein Test weder npm noch Netz braucht. */
  run?: (cmd: string, args: string[], cwd: string) => { status: number; stdout: string; stderr: string };
  pidAlive?: (pid: number) => boolean;
  killPid?: (pid: number) => void;
  hostnameImpl?: () => string;
  cliVersion?: string;
  sleep?: (ms: number) => Promise<void>;
}

/** `UpgradeReport` (SCHEMA-upgrade-report, FLOW-install-result-upgrade, CR-GC-959) — der Bericht von `graphcode upgrade`. */
export const UpgradeReportSchema = z.object({
  target: z.string(),
  cli: z.string(),
  repoBefore: z.string().optional(),
  repoAfter: z.string().optional(),
  hostBefore: z.string().optional(),
  /**
   * Hinkte vor dem Lauf irgendetwas her? Seit CR-GC-538 aus DREI unabhängig erhobenen
   * Quellen: die drei Versionsnummern, der Artefakt-Bestand (`missingSkills`) und der
   * Stand der Familienpakete (`staleDeps`). Vorher war es nur die erste — und eine
   * Kennzahl ohne Gegenzahl misst ihre eigene Existenz.
   */
  drift: z.boolean(),
  /**
   * CR-GC-538: ausgelieferte Skills, die im Repo FEHLEN (Trockenlauf von `syncSkills`).
   * Der Fall, der den CR ausgelöst hat: bok meldete "aktuell" bei gleicher Version,
   * während `se/optimize.md` von 31 Skills fehlte. Strukturell unsichtbar für eine
   * Versionsprüfung, weil bok `@sigloch/graphcode` als SYMLINK auf den Arbeitsbaum
   * fährt — ein dort ergänzter Skill bekommt nie einen Versions-Bump.
   */
  missingSkills: z.array(z.string()),
  /**
   * CR-GC-879: `se*`-Kopien im Repo, die das Paket nicht mehr kennt (z. B. `se-view/*` nach
   * CR-GC-876). Ein Rest ist Drift wie ein fehlender Skill; `--check` zählt ihn, das Entfernen macht `update`.
   */
  staleSkills: z.array(z.string()),
  /**
   * CR-GC-915: Pflichtfelder der Metrik-Policy, die in `graphcode.config.jsonc` fehlen. Mit
   * ihnen bricht der Host beim Start ab; `upgrade` traegt sie mit dem Startwert ein.
   */
  missingPolicy: z.array(z.string()),
  /**
   * CR-GC-538 (graphcode-Hälfte von ITEM-2026-107): Familienpakete, die hinter dem
   * zurückliegen, was ihr eigener Range schon zulässt. Ohne sie meldet jedes Repo
   * "aktuell", während ein Zug, der nur contracts oder den Viewer bewegt hat, nicht
   * angekommen ist. Aus `npm outdated` — npms eigene Antwort, keine zweite Rechnung.
   */
  staleDeps: z.array(z.object({ name: z.string(), current: z.string(), wanted: z.string() })),
  /**
   * Konnte der Bestand überhaupt erhoben werden? `false` heisst NICHT "alles gut",
   * sondern "nicht geprüft" — ein Urteil ohne Reichweite ist schlimmer als keins,
   * also steht die Blindheit im Bericht statt unter einem grünen Haken.
   */
  depsChecked: z.boolean(),
  /** Was getan (oder bewusst nicht getan) wurde, in Reihenfolge. */
  steps: z.array(z.string()),
  hostStopped: z.boolean(),
});
export type UpgradeReport = z.infer<typeof UpgradeReportSchema>;

/**
 * CR-GC-538: der Stand der @sigloch-Familienpakete, aus `npm outdated --json`.
 *
 * `current` ist, was liegt; `wanted` ist, was der deklarierte Range schon hergäbe.
 * Beides npms eigene Antwort — hier wird kein Range selbst aufgelöst. Nur die Familie,
 * nie fremde Abhängigkeiten: für die ist dieser Befehl nicht zuständig.
 *
 * `npm outdated` endet mit Status 1, SOBALD etwas veraltet ist — das ist kein Fehler,
 * sondern sein Ergebnis. Unterschieden wird an der Ausgabe: parsebares JSON = geprüft,
 * alles andere = nicht prüfbar (und das wird gesagt, nicht verschwiegen).
 */
function familyDrift(
  repoRoot: string,
  run: NonNullable<UpgradeDeps['run']>,
): { checked: boolean; stale: Array<{ name: string; current: string; wanted: string }> } {
  const r = run('npm', ['outdated', '--json', '--long=false'], repoRoot);
  const raw = r.stdout.trim();
  if (!raw) {
    // Leere Ausgabe bei Status 0 heisst bei `npm outdated`: nichts veraltet.
    return r.status === 0 ? { checked: true, stale: [] } : { checked: false, stale: [] };
  }
  let parsed: Record<string, { current?: string; wanted?: string }>;
  try {
    parsed = JSON.parse(raw) as Record<string, { current?: string; wanted?: string }>;
  } catch {
    return { checked: false, stale: [] };
  }
  const stale: Array<{ name: string; current: string; wanted: string }> = [];
  for (const [name, e] of Object.entries(parsed)) {
    if (!name.startsWith('@sigloch/')) continue;
    // Ohne `current` ist das Paket gar nicht installiert — das ist ein anderer Befund
    // (fehlende Abhängigkeit) und gehört nicht in diese Zahl.
    if (!e.current || !e.wanted) continue;
    if (compareVersions(e.current, e.wanted) < 0) stale.push({ name, current: e.current, wanted: e.wanted });
  }
  stale.sort((a, b) => a.name.localeCompare(b.name));
  return { checked: true, stale };
}

function defaultRun(cmd: string, args: string[], cwd: string): { status: number; stdout: string; stderr: string } {
  const { programm, argumente, ordner } = ProgrammAufrufSchema.parse({ programm: cmd, argumente: args, ordner: cwd });
  const r = spawnSync(programm, argumente, { cwd: ordner, encoding: 'utf8', shell: false });
  return ProgrammErgebnisSchema.parse({ status: r.status ?? 1, stdout: r.stdout ?? '', stderr: r.stderr ?? (r.error?.message ?? '') });
}


/** Der Artefakt-Refresh als eigener Einstieg — das, was der NEUE Build für uns tut. */
function refreshArgs(target: string): string[] {
  return compareVersions(target, REFRESH_ONLY_SINCE) < 0 ? ['update'] : ['upgrade', '--refresh-only'];
}

/**
 * Beendet den Host, der den Store besitzt, und wartet, bis sein Lock weg ist.
 *
 * Nur der Host auf DIESER Maschine: ein Lock von einem anderen Rechner ist von hier
 * aus weder prüf- noch beendbar (dieselbe Vorsicht wie in `StoreLock`).
 */
async function stopHost(repoRoot: string, deps: UpgradeDeps, steps: string[]): Promise<boolean> {
  const host = readHostStatus(repoRoot, { pidAlive: deps.pidAlive, hostnameImpl: deps.hostnameImpl });
  if (host.state !== 'running' || typeof host.pid !== 'number') {
    steps.push('Host: läuft nicht — nichts zu beenden');
    return false;
  }
  const here = (deps.hostnameImpl ?? hostname)();
  if (host.hostname && host.hostname !== here) {
    steps.push(`Host: pid ${host.pid} läuft auf ${host.hostname} — von hier nicht beendbar`);
    return false;
  }
  (deps.killPid ?? ((pid: number) => process.kill(pid, 'SIGTERM')))(host.pid);
  const lockPath = join(repoRoot, '.graphcode', 'owner.lock');
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  for (let waited = 0; waited < HOST_STOP_TIMEOUT_MS; waited += HOST_STOP_POLL_MS) {
    if (!StoreLock.vorhanden(lockPath)) {
      steps.push(`Host: pid ${host.pid} beendet — startet mit der nächsten Agent-Session neu`);
      return true;
    }
    await sleep(HOST_STOP_POLL_MS);
  }
  steps.push(`Host: pid ${host.pid} hat auf SIGTERM nicht losgelassen — Lock prüfen`);
  return false;
}

/** Führt das Upgrade aus (oder berichtet nur, mit `check`). */
/** Erzeuger parst an der Grenze und gibt das Original zurück (CR-GC-959). */
function geprueft(report: UpgradeReport): UpgradeReport {
  UpgradeReportSchema.parse(report);
  return report;
}

export async function executeUpgrade(opts: z.infer<typeof UpgradeAnfrageSchema>): Promise<UpgradeReport> {
  const { repoRoot } = UpgradeAnfrageSchema.parse(opts);
  const deps: UpgradeDeps = opts;
  const run = deps.run ?? defaultRun;
  const pidAlive = deps.pidAlive ?? isAlive;
  if (!existsSync(join(repoRoot, 'package.json'))) {
    throw new UpgradeError(`graphcode upgrade: ${repoRoot} hat keine package.json — zuerst \`graphcode init\``);
  }

  const cli = deps.cliVersion ?? paketStand().version;
  const repoBefore = readRepoInstallVersion(repoRoot);
  const host = readHostStatus(repoRoot, { pidAlive, hostnameImpl: deps.hostnameImpl });
  const hostBefore = host.state === 'running' ? host.version : undefined;

  let target = opts.to;
  if (!target) {
    const view = run('npm', ['view', PACKAGE_NAME, 'version'], repoRoot);
    target = view.stdout.trim();
    if (view.status !== 0 || !/^\d+\.\d+\.\d+/.test(target)) {
      throw new UpgradeError(
        `graphcode upgrade: Registry nicht erreichbar (npm view ${PACKAGE_NAME}) — ` +
          `mit \`--to <version>\` läuft der Befehl auch offline.\n${view.stderr.trim()}`,
      );
    }
  }

  const behind = (v: string | undefined): boolean => typeof v === 'string' && compareVersions(v, target) < 0;
  const versionDrift =
    behind(repoBefore) || behind(hostBefore) || behind(cli) || (host.state === 'running' && !hostBefore);

  // CR-GC-538: die zweite und dritte Quelle. BEIDE beschreiben den Zustand VOR dem Lauf,
  // werden also auch im Ernstfall erhoben — `drift` ist eine Aussage über das Vorher.
  // CR-GC-887: das graphcode-Repo ist die Quelle der Skills, ihm fehlt nie einer.
  const packageRepo = packageRepoKind(repoRoot);
  const bestand = packageRepo === 'self' ? undefined : syncSkills({ repoRoot, dry: true });
  const missingSkills = bestand?.added ?? [];
  const staleSkills = bestand?.removed ?? [];
  const missingPolicy = policyNachziehen({ repoRoot, options: { dry: true } });
  const family = familyDrift(repoRoot, run);

  const report: UpgradeReport = {
    target,
    cli,
    repoBefore,
    repoAfter: repoBefore,
    hostBefore,
    drift: versionDrift || missingSkills.length > 0 || staleSkills.length > 0 || missingPolicy.length > 0 || family.stale.length > 0,
    missingSkills,
    staleSkills,
    missingPolicy,
    staleDeps: family.stale,
    depsChecked: family.checked,
    steps: [],
    hostStopped: false,
  };
  if (opts.check) {
    report.steps.push('--check: nichts geändert');
    return geprueft(report);
  }

  // CR-GC-887: ein Paket-Repo bekommt weder Installation noch Manifest-Eintrag noch Startzeile
  // (Self-Dependency bzw. Publish-Zyklus). Es bekommt nur, was ohne das Manifest geht.
  if (packageRepo) {
    // CR-GC-1096: scaffold verweigert hier; ohne dieses Nachziehen scheitert der Host am Schema.
    if (missingPolicy.length > 0) {
      policyNachziehen({ repoRoot });
      report.steps.push(`Config: ${missingPolicy.join(', ')} eingetragen`);
    }
    if (packageRepo === 'upstream') {
      const synced = syncSkills({ repoRoot });
      report.steps.push(`Paket-Repo: keine Installation; Skills ${synced.added.length} neu, ${synced.updated.length} aktualisiert, ${synced.removed.length} entfernt`);
    } else {
      report.steps.push('Paket-Repo: keine Installation, keine Artefakte — hier liegt die Quelle');
    }
    report.hostStopped = opts.keepHost
      ? (report.steps.push('Host: --keep-host — läuft auf altem Code weiter'), false)
      : await stopHost(repoRoot, { ...deps, pidAlive }, report.steps);
    return geprueft(report);
  }

  // Registry-Ziel HINTER dem, was schon da liegt: auf einer Entwicklermaschine ist das
  // der Normalfall (lokaler Build noch nicht publiziert). Ein Downgrade waere hier ein
  // stiller Datenverlust an Ontologie-Ständen — deshalb Abbruch statt Automatik.
  if (!opts.to && repoBefore && compareVersions(target, repoBefore) < 0) {
    throw new UpgradeError(
      `graphcode upgrade: die Registry kennt nur ${target}, installiert ist ${repoBefore} — ` +
        `das waere ein Downgrade. Nichts geaendert; mit \`--to ${target}\` ist es erzwingbar.`,
    );
  }
  if (!opts.to && compareVersions(target, cli) < 0) {
    report.steps.push(`Hinweis: das laufende CLI ${cli} ist neuer als die Registry (${target}) — unveroeffentlichter Build?`);
  }

  if (repoBefore === target) {
    report.steps.push(`Repo-Install: bereits ${target}`);
  } else {
    // CR-GC-887: die Klasse des Eintrags bleibt; eine devDependency wird keine Laufzeit-Abhaengigkeit.
    const manifest = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8')) as { devDependencies?: Record<string, string> };
    const saveDev = manifest.devDependencies?.[PACKAGE_NAME] ? ['--save-dev'] : [];
    const install = run('npm', ['install', ...saveDev, `${PACKAGE_NAME}@${target}`], repoRoot);
    if (install.status !== 0) {
      throw new UpgradeError(
        `graphcode upgrade: \`npm install ${PACKAGE_NAME}@${target}\` fehlgeschlagen — nichts geändert.\n${install.stderr.trim()}`,
      );
    }
    report.steps.push(`Repo-Install: ${repoBefore ?? '—'} → ${target}`);
  }

  // Der frisch installierte Build schreibt seine EIGENEN Artefakte — nicht der hier
  // laufende, der beliebig alt sein kann.
  const installedCli = join(repoRoot, 'node_modules', PACKAGE_NAME, 'dist', 'cli.js');
  if (!existsSync(installedCli)) {
    throw new UpgradeError(
      `graphcode upgrade: ${installedCli} fehlt nach der Installation — Artefakte NICHT geschrieben.`,
    );
  }
  const refresh = run(process.execPath, [installedCli, ...refreshArgs(target)], repoRoot);
  if (refresh.status !== 0) {
    throw new UpgradeError(
      `graphcode upgrade: Artefakt-Refresh durch ${target} fehlgeschlagen — Paket ist installiert, ` +
        `Artefakte sind es nicht.\n${refresh.stderr.trim()}`,
    );
  }
  report.steps.push(`Artefakte: von ${target} geschrieben`);
  report.steps.push(OPENCODE_CONTEXT_NOTE);

  if (opts.global) {
    const g = run('npm', ['install', '-g', `${PACKAGE_NAME}@${target}`], repoRoot);
    report.steps.push(
      g.status === 0 ? `Globales Paket: → ${target}` : `Globales Paket: fehlgeschlagen (${g.stderr.trim()})`,
    );
  } else if (compareVersions(cli, target) < 0) {
    report.steps.push(`Globales Paket: ${cli} bleibt alt — mit \`--global\` wird es mitgezogen`);
  }

  report.hostStopped = opts.keepHost
    ? (report.steps.push('Host: --keep-host — läuft auf altem Code weiter'), false)
    : await stopHost(repoRoot, { ...deps, pidAlive }, report.steps);

  report.repoAfter = readRepoInstallVersion(repoRoot);
  return geprueft(report);
}

/** Der Bericht für Menschen — eine Zeile je Schritt, keine JSON-Wolke. */
/** Fehlende und veraltete Skills in einer Zeile; leer heisst geprüft und vollständig. */
function artefakte(r: UpgradeReport): string {
  const teile = [
    ...(r.missingSkills.length > 0 ? [`${r.missingSkills.length} fehlen: ${r.missingSkills.join(', ')}`] : []),
    ...(r.staleSkills.length > 0 ? [`${r.staleSkills.length} veraltet: ${r.staleSkills.join(', ')}`] : []),
    ...(r.missingPolicy.length > 0 ? [`Config ohne ${r.missingPolicy.join(', ')}`] : []),
  ];
  return teile.length === 0 ? 'vollständig' : teile.join('; ');
}

export function formatUpgrade(r: UpgradeReport, check: boolean): string {
  const head = check
    ? `graphcode upgrade --check — Ziel ${r.target}`
    : `graphcode upgrade — Ziel ${r.target}`;
  const state = [
    `  CLI          ${r.cli}`,
    `  Repo-Install ${r.repoAfter ?? '—'}${r.repoBefore !== r.repoAfter ? ` (vorher ${r.repoBefore ?? '—'})` : ''}`,
    `  Host         ${r.hostBefore ?? (r.hostStopped ? 'beendet' : 'läuft nicht')}`,
    // CR-GC-538: der BESTAND neben den Versionsnummern. Er steht auch dann da, wenn er
    // leer ist — sonst sieht "nicht geprüft" aus wie "nichts gefunden".
    `  Artefakte    ${artefakte(r)}`,
    `  Familie      ${
      !r.depsChecked
        ? 'NICHT GEPRÜFT — npm outdated nicht auswertbar'
        : r.staleDeps.length === 0
          ? 'im Range aktuell'
          : r.staleDeps.map((d) => `${d.name} ${d.current}→${d.wanted}`).join(', ')
    }`,
  ].join('\n');
  const verdict = check ? (r.drift ? '\n  → veraltet: `graphcode upgrade`' : '\n  → aktuell') : '';
  return `${head}\n${state}\n${r.steps.map((s) => `  · ${s}`).join('\n')}${verdict}\n`;
}
