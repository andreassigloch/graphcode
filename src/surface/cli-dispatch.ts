/**
 * cli-dispatch.ts — der Einsprung der `graphcode`-CLI (FUNC-cli-dispatch). Der Import startet nichts;
 * `src/cli.ts` ruft `main` (CR-GC-1254).
 *
 * Verbs:
 *   - `graphcode mcp`               boots the MCP-stdio server so an agent host
 *                                   (Claude Code, OpenCode, …) launches it from `.mcp.json`.
 *   - `graphcode host`             boots the read-only HOST + SSE bridge (CR-GC-114,
 *                                   MOD-host-bridge) — owns the single Kuzu store and
 *                                   serves /health + /events (SSE) to a live viewer.
 *                                   NO write route (the write path is MCP-stdio).
 *   - `graphcode rewind <ref>`      recall the graph state committed at <ref>
 *                                   (CR-GC-311, FCHAIN-recall) — reads the snapshot
 *                                   via `git show`, so the working tree is never
 *                                   touched and a failure leaves the store untouched.
 *   - `graphcode status`            read-only report (CR-GC-368): does a live process own
 *                                   the store, and which viewer serves THIS repo? The only
 *                                   verb that prints on stdout — see the case below.
 *   - `graphcode upgrade`           ONE verb that makes everything current (CR-GC-377):
 *                                   installs the target version, lets THAT build write
 *                                   the artifacts, stops the host running old code.
 *                                   Replaces `update`, which only refreshed artifacts
 *                                   and therefore lied about its name.
 *   - `graphcode init|remove`       self-contained scaffold lifecycle (CR-GC-112, CR-GC-900:
 *                                   init also installs the dependency),
 *                                   MOD-cli) — installs/removes the harness artifacts
 *                                   in the target repo.
 *
 * stdout is reserved for the MCP JSON-RPC transport — all human-facing output
 * here goes to stderr so it never corrupts the protocol stream.
 *
 * @author andreas@siglochconsulting
 */
import { serveStdio } from './mcp-server.js';
import { serveHost } from './host.js';
import { StoreOwnershipError } from '../kernel/store-lock.js';
import { scaffold } from './scaffold.js';
import { syncSkills } from './skill-sync.js';
import { executeInit, formatInit } from './init-verb.js';
import { berichteUndBeende } from './cli-ausgabe.js';
import { executeImportCode } from './import-code-verb.js';
import { executeRender, RenderToolMissingError } from './render-verb.js';
import { executeImportSysml, executeRenderSysml } from './sysml-verbs.js';
import { executeRewind, RewindError } from './rewind.js';
import { collectStatus, formatStatus, statusIsHealthy } from './status.js';
import { executeUpgrade, formatUpgrade, UpgradeError } from './upgrade.js';
import { checkVerbArgs, CliVerbSchema } from './cli-args.js';
import { executeVertragstest, VertragstestAufrufFehler } from './vertragstest-verb.js';
import { executeTypbindung, TypbindungAufrufFehler } from './typbindung-verb.js';
import { TypbindungNichtPruefbar } from '../projections/typbindung.js';
import { executeRahmen } from './rahmen-verb.js';
import { vorgabenAmRepo } from './vorgaben-verb.js';
import { executeServiceVerb, ServiceVerbError, ServiceVerbSchema } from './service-verbs.js';

const USAGE = `graphcode — governed graph substrate (MCP-stdio)

Usage:
  graphcode mcp     Start the MCP-stdio server (bind from .mcp.json)
  graphcode host    Start the read-only HOST + SSE bridge (live viewer)
  graphcode status  Läuft mein Host, und wo ist MEIN Dashboard? Read-only —
                    prüft die Repo-Identität des Viewers, statt eine Adresse
                    zu raten. Exit 1, wenn eines von beiden fehlt.
  graphcode import-code [dir]  Deterministic TS-repo import (graphify, no LLM):
                    FUNC/MOD/FLOW+SCHEMA through the gate. RESEED semantics —
                    replaces the whole graph (automatic backup under
                    .graphcode/backup/), never merges.
  graphcode render <view> --format md|docx|pdf [--out <datei>]
                    Eine Sicht als Datei ausgeben (CR-GC-909), z. B. render srs
                    --format docx. docx und pdf über pandoc, pdf mit weasyprint;
                    Vorlage für pdf: docs/vorlagen/srs.css im Repo. Fehlt ein
                    Programm: Installationsbefehl, Exit 2, keine Datei.
  graphcode render sysml [--out <datei>]
                    Das Modell als SysML-v2-Text (CR-GC-1084), Ziel
                    docs/views/<name>.sysml. Nennt jedes nicht exportierte
                    Element mit Grund. Schreibt nichts in den Graphen.
  graphcode import-sysml <datei> [--apply]
                    SysML-v2-Text einlesen (CR-GC-1084): legt nur an, was im
                    Graphen fehlt, nie Reseed. Ohne --apply Trockenlauf durchs
                    Gate; mit --apply schreiben und graph_export. Exit 1: Gate
                    lehnt ab.
  graphcode vertragstest [SCHEMA-uid …] [--ziel <dir>]
                    Je SCHEMA mit Zod-realRef einen Vertragstest aus dem Schema
                    erzeugen (CR-GC-962), Ziel tests/vertrag. Ohne uids: jedes
                    SCHEMA, dessen Datei im Repo liegt. Liest den Snapshot,
                    keinen Store. Exit 1: ein SCHEMA ohne Test; Exit 2: Aufruf.
  graphcode typbindung [--ziel <datei>]
                    Je Blatt-FUNC die Signatur gegen Anfrage- und Antwort-SCHEMA
                    binden (CR-GC-1026), Ziel tests/typbindung/bindungen.ts;
                    npm run type-check meldet jede Abweichung.
                    Exit 2: Aufruf.
  graphcode rahmen  prüft den Code gegen den Rahmen aus dem Modell (CR-GC-1257):
                    nutzt er etwas, was das Modell nicht erlaubt, Exit 1.
                    Dazu: eine geänderte Vorgabe ohne Zeile unter „Geänderte
                    Vorgaben" im CR, Exit 1. Verglichen wird der Arbeitsbaum mit
                    HEAD, mit --vorgaben index das Vorgemerkte, mit
                    --seit <rev> --ab-datei <pfad> jeder Commit seit <rev>.
                    --nur-vorgaben lässt die Prüfung des Codes weg.
  graphcode merge|reseed|audit-trail|audit-stats [<json>]
                    Service-Operationen (CR-GC-1058): rufen den Handler des
                    laufenden Hosts. <json> = die Eingabe des Werkzeugs
                    (graph_merge, graph_reseed, audit_trail, audit_stats),
                    fehlt sie: {}. Ergebnis als JSON auf stdout. Läuft kein
                    Host: Meldung, Exit 1. Beispiel:
                    graphcode merge '{"log":"<branch>/.graphcode/audit.jsonl","sinceVersion":12}'
  graphcode rewind <ref> [--force] [--snapshot <pfad>]
                    Recall the graph state committed at <ref> (CR-GC-311).
                    Reads the snapshot from git object storage — the working
                    tree is NOT touched. Aborts while un-exported model changes
                    are pending; --force drops them. --snapshot overrides the
                    derived default docs/graph/<member>.graph.json (CR-GC-374).
  graphcode init        Scaffold the harness into the current repo, install the
                    dependency, print the next steps. --json  the result as JSON
  graphcode upgrade     Alles aktuell machen: neueste Version installieren,
                    Artefakte vom NEUEN Build schreiben lassen, alten Host beenden.
                    --check  nur berichten · --to <version>  ohne Registry
                    --keep-host  laufenden Host nicht beenden
                    --global  auch das global installierte Paket ziehen
  graphcode remove      Remove all scaffolded artifacts (restlos)
  graphcode skills sync Re-copy shipped se-* skills, overwrite on version mismatch
`;

export async function main(): Promise<void> {
  try {
    const command = process.argv[2];
    // CR-GC-984: das Verb wird an der Grenze geparst, nicht als roher String geschaltet.
    const parsed = CliVerbSchema.safeParse(command);
    if (!parsed.success) {
      if (command === undefined || command === '-h' || command === '--help') {
        process.stderr.write(USAGE);
        process.exit(0);
      }
      process.stderr.write(`graphcode: unknown command "${command}"\n\n${USAGE}`);
      process.exit(1);
    }
    const verb = parsed.data;
    // CR-GC-886: vor jedem Verb. Ein Verb darf nie mit Argumenten laufen, die es nicht kennt.
    const verdict = checkVerbArgs(verb, process.argv.slice(3));
    if (verdict.kind === 'help') {
      process.stderr.write(USAGE);
      process.exit(0);
    }
    if (verdict.kind === 'error') {
      process.stderr.write(`graphcode ${command}: ${verdict.message}\n\n${USAGE}`);
      process.exit(1);
    }
    switch (verb) {
      case 'mcp':
        await serveStdio({ repoRoot: process.cwd() });
        return;
      case 'host': {
        // Bind the read-only bridge and keep the process alive; the host owns the
        // single Kuzu store until the process is signalled to exit (CR-GC-114).
        const portArg = Number(process.env.GRAPHCODE_HOST_PORT ?? 0);
        try {
          const bridge = await serveHost({ repoRoot: process.cwd(), port: Number.isFinite(portArg) ? portArg : 0 });
          const shutdown = (): void => {
            void bridge.stop().finally(() => process.exit(0));
          };
          process.on('SIGINT', shutdown);
          process.on('SIGTERM', shutdown);
          return; // event loop kept alive by the listening server
        } catch (err) {
          if (!(err instanceof StoreOwnershipError)) throw err;
          // Not an error state (CR-GC-237): the elected host serves the bridge
          // itself when GRAPHCODE_HOST_PORT is set (scaffolded into .mcp.json).
          const hint = Number.isFinite(portArg) && portArg > 0
            ? `check http://127.0.0.1:${portArg}/health`
            : 'set GRAPHCODE_HOST_PORT in .mcp.json env (`graphcode upgrade` scaffolds it)';
          process.stderr.write(
            `graphcode host: store already owned by pid ${err.owner.pid} — the elected host serves the read-only bridge itself; ${hint}\n`,
          );
          process.exit(0);
        }
      }
      case 'import-code': {
        // Deterministischer Code-Repo-Import (CR-GC-298): Reseed-Semantik mit
        // automatischem Backup; Report auf stderr (stdout bleibt MCP-reserviert).
        const dir = process.argv[3];
        try {
          const summary = await executeImportCode(
            { repoRoot: process.cwd(), dir, trace: (line) => process.stderr.write(line + '\n') }
          );
          await berichteUndBeende(`graphcode import-code: ${JSON.stringify(summary, null, 2)}\n`, summary.status === 'failed' ? 1 : 0);
        } catch (err) {
          if (err instanceof StoreOwnershipError) {
            process.stderr.write(
              `graphcode import-code: store already owned by pid ${err.owner.pid} — ` +
                'stop the running MCP host (or the other run) first.\n',
            );
            process.exit(1);
          }
          throw err;
        }
      }
      case 'import-sysml': {
        // SysML-v2-Text einlesen (CR-GC-1084): nur Fehlendes, Trockenlauf ohne --apply. Report auf stderr.
        const args = process.argv.slice(3);
        const datei = args.find((a) => !a.startsWith('-'));
        if (!datei) {
          process.stderr.write(`graphcode import-sysml: die Datei ist Pflicht\n\n${USAGE}`);
          process.exit(1);
        }
        try {
          const summary = await executeImportSysml({ repoRoot: process.cwd(), datei, apply: args.includes('--apply') });
          await berichteUndBeende(`graphcode import-sysml: ${JSON.stringify(summary, null, 2)}\n`, summary.gate !== null && !summary.gate.success ? 1 : 0);
        } catch (err) {
          if (err instanceof StoreOwnershipError) {
            process.stderr.write(
              `graphcode import-sysml: store already owned by pid ${err.owner.pid} — stop the running MCP host first.\n`,
            );
            process.exit(1);
          }
          throw err;
        }
      }
      case 'render': {
        // Sicht als Datei (CR-GC-909): md, docx, pdf. Report auf stderr wie import-code.
        const args = process.argv.slice(3);
        const flag = (name: string): string | undefined => {
          const i = args.indexOf(name);
          return i >= 0 ? args[i + 1] : undefined;
        };
        const view = args.find((a, i) => !a.startsWith('-') && !['--format', '--out'].includes(args[i - 1] ?? ''));
        if (view === 'sysml') {
          // SysML-v2-Text (CR-GC-1084): kein --format, die Datei ist der Text des Exports.
          try {
            const summary = await executeRenderSysml({ repoRoot: process.cwd(), out: flag('--out') });
            await berichteUndBeende(`graphcode render: ${JSON.stringify(summary, null, 2)}\n`, 0);
          } catch (err) {
            if (err instanceof StoreOwnershipError) {
              process.stderr.write(
                `graphcode render: store already owned by pid ${err.owner.pid} — stop the running MCP host first.\n`,
              );
              process.exit(1);
            }
            throw err;
          }
        }
        const format = flag('--format');
        if (!view || !format) {
          process.stderr.write(`graphcode render: Sicht und --format sind Pflicht\n\n${USAGE}`);
          process.exit(1);
        }
        try {
          const summary = await executeRender({ repoRoot: process.cwd(), view, format, out: flag('--out') });
          await berichteUndBeende(`graphcode render: ${JSON.stringify(summary, null, 2)}\n`, 0);
        } catch (err) {
          if (err instanceof RenderToolMissingError) {
            process.stderr.write(`graphcode render: ${err.message}\n`);
            process.exit(2);
          }
          if (err instanceof StoreOwnershipError) {
            process.stderr.write(
              `graphcode render: store already owned by pid ${err.owner.pid} — stop the running MCP host first.\n`,
            );
            process.exit(1);
          }
          throw err;
        }
      }
      case 'vertragstest': {
        // Vertragstests aus dem Modell (CR-GC-962). Bericht auf stderr wie render.
        const args = process.argv.slice(3);
        const zi = args.indexOf('--ziel');
        const ziel = zi >= 0 ? args[zi + 1] : undefined;
        const ids = args.filter((a, i) => !a.startsWith('-') && args[i - 1] !== '--ziel');
        try {
          const bericht = executeVertragstest({ repoRoot: process.cwd(), ids, ziel });
          await berichteUndBeende(`graphcode vertragstest: ${JSON.stringify(bericht, null, 1)}\n`, bericht.some((b) => 'fehler' in b) ? 1 : 0);
        } catch (err) {
          if (err instanceof VertragstestAufrufFehler) {
            process.stderr.write(`graphcode vertragstest: ${err.message}\n`);
            process.exit(2);
          }
          throw err;
        }
      }
      case 'typbindung': {
        // Typbindung je Blatt-FUNC (CR-GC-1026). Bericht auf stderr wie vertragstest.
        const args = process.argv.slice(3);
        const zi = args.indexOf('--ziel');
        try {
          const { gebunden } = executeTypbindung({ repoRoot: process.cwd(), ...(zi >= 0 ? { ziel: args[zi + 1] } : {}) });
          process.stderr.write(`graphcode typbindung: gebunden ${gebunden.length}\n`);
          process.exit(0);
        } catch (err) {
          if (err instanceof TypbindungAufrufFehler) {
            process.stderr.write(`graphcode typbindung: ${err.message}\n`);
            process.exit(2);
          }
          // CR-GC-1255: nicht prüfbar ist ein Fehler — je Funktion eine Zeile mit Grund, nichts geschrieben.
          if (err instanceof TypbindungNichtPruefbar) {
            process.stderr.write(`graphcode typbindung: nicht prüfbar\n${err.message}\n`);
            process.exit(1);
          }
          throw err;
        }
      }
      case 'rahmen': {
        // Der Code darf nur, was das Modell ihm erlaubt (CR-GC-1257). Läuft im pre-commit und in der CI.
        const repoRoot = process.cwd();
        const wert = (flag: string): string | undefined => {
          const i = process.argv.indexOf(flag);
          return i < 0 ? undefined : process.argv[i + 1];
        };
        // CR-GC-1274: dazu die geänderten Vorgaben — im Hook am Vorgemerkten, in der CI je Commit seit `--seit`.
        const seit = wert('--seit');
        const stand = seit !== undefined ? 'commits' : wert('--vorgaben') === 'index' ? 'index' : 'arbeitsbaum';
        const abDatei = wert('--ab-datei');
        const vorgaben = vorgabenAmRepo({ repoRoot, stand, ...(seit === undefined ? {} : { seit }), ...(abDatei === undefined ? {} : { abDatei }) });
        const vorgabenZeilen = [
          ...(vorgaben.nichtVerglichen === undefined ? [] : [`Vorgaben nicht verglichen: ${vorgaben.nichtVerglichen}`]),
          ...vorgaben.befunde.map((b) => `${b.commit ? `${b.commit.slice(0, 8)} ` : ''}vorgabe ${b.stelle} — ${b.text}`),
        ];
        if (process.argv.includes('--nur-vorgaben')) {
          vorgabenZeilen.push(`graphcode rahmen: ${vorgaben.befunde.length} offene Meldungen zu Vorgaben`);
          await berichteUndBeende(`${vorgabenZeilen.join('\n')}\n`, vorgaben.befunde.length > 0 ? 1 : 0);
        }
        const { verstoesse, abgleich, ungeprueft, geteilt } = executeRahmen({ repoRoot });
        // Je Art eine Zeile mit ihren Dateien; die Verstöße stehen am Ende, damit sie im Hook sichtbar bleiben.
        const arten = new Map<string, string[]>();
        for (const u of ungeprueft) arten.set(u.was, [...(arten.get(u.was) ?? []), u.datei]);
        const zeilen = [...arten]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([was, dateien]) => `nicht prüfbar: ${was} (${dateien.length}) — ${[...new Set(dateien)].join(', ')}`);
        if (geteilt.length > 0) zeilen.push(`mehrere Boxen je Datei (${geteilt.length}) — ${geteilt.map((g) => g.datei).join(', ')}`);
        for (const v of verstoesse)
          zeilen.push(`${v.art} ${v.datei}:${v.zeile} ${v.mittel} — fehlt: ${v.fehlt}${v.funcs.length ? ` (${v.funcs.join(', ')})` : ''}`);
        for (const a of abgleich) zeilen.push(`${a.regel} ${a.element} — ${a.text}`);
        zeilen.push(...vorgabenZeilen);
        const anzahl = verstoesse.length + abgleich.length + vorgaben.befunde.length;
        zeilen.push(
          `graphcode rahmen: ${anzahl} Verstöße; nicht prüfbar ${ungeprueft.length} Stellen, ` +
            `${geteilt.length} Dateien mit mehreren Boxen`,
        );
        await berichteUndBeende(`${zeilen.join('\n')}\n`, anzahl > 0 ? 1 : 0);
      }
      case 'rewind': {
        // Recall (CR-GC-311): Graph-Stand eines Commits herstellen. Der Working-Tree
        // bleibt unberührt — der Snapshot kommt per `git show` aus dem Objektspeicher,
        // es gibt also keinen Zwischenzustand, aus dem zurückgekehrt werden müsste.
        const ref = process.argv[3];
        if (ref === undefined || ref.startsWith('-')) {
          process.stderr.write(`graphcode rewind: missing <ref>\n\n${USAGE}`);
          process.exit(1);
        }
        // --snapshot <pfad> (CR-GC-374): recall a snapshot committed under a deviating
        // name. Not a fix — the derived default is right — but the escape hatch.
        const snapIdx = process.argv.indexOf('--snapshot');
        const snapshot = snapIdx >= 0 ? process.argv[snapIdx + 1] : undefined;
        if (snapIdx >= 0 && (snapshot === undefined || snapshot.startsWith('-'))) {
          process.stderr.write(`graphcode rewind: --snapshot requires a <pfad>\n\n${USAGE}`);
          process.exit(1);
        }
        try {
          const summary = await executeRewind(
            { repoRoot: process.cwd(), ref, force: process.argv.includes('--force'), snapshot, trace: (line) => process.stderr.write(line + '\n') }
          );
          process.stderr.write(`graphcode rewind: ${JSON.stringify(summary, null, 2)}\n`);
          process.exit(0);
        } catch (err) {
          if (err instanceof RewindError) {
            process.stderr.write(`graphcode rewind: ${err.message}\n`);
            process.exit(1);
          }
          if (err instanceof StoreOwnershipError) {
            process.stderr.write(
              `graphcode rewind: store already owned by pid ${err.owner.pid} — ` +
                'stop the running MCP host first.\n',
            );
            process.exit(1);
          }
          throw err;
        }
      }
      case 'merge':
      case 'reseed':
      case 'audit-trail':
      case 'audit-stats': {
        // Service-Operationen (CR-GC-1058): derselbe Handler wie im Register, ueber den laufenden Host.
        try {
          const result = await executeServiceVerb({
            repoRoot: process.cwd(),
            verb: ServiceVerbSchema.parse(verb),
            input: process.argv[3],
          });
          // Ergebnis ist die Ausgabe: stdout, wie `status`; kein JSON-RPC-Transport laeuft hier.
          process.stdout.write(`${JSON.stringify(result)}\n`);
          process.exitCode = 0;
          return;
        } catch (err) {
          if (!(err instanceof ServiceVerbError)) throw err;
          process.stderr.write(`graphcode ${command}: ${err.message}\n`);
          process.exit(1);
        }
      }
      case 'status': {
        const status = await collectStatus({ repoRoot: process.cwd() });
        // Einziges Verb, das auf stdout schreibt: hier läuft kein JSON-RPC-Transport,
        // und die Adresse soll kopier- und pipebar sein (`graphcode status | grep`).
        process.stdout.write(formatStatus(status));
        process.exit(statusIsHealthy(status) ? 0 : 1);
      }
      case 'upgrade': {
        const flags = process.argv.slice(3);
        // Interner Einstieg (CR-GC-377 Schritt 3): der frisch installierte Build wird von
        // `executeUpgrade` re-exec't, damit die Artefakte aus SEINER Version stammen.
        if (flags.includes('--refresh-only')) {
          const result = await scaffold({ action: 'update', repoRoot: process.cwd() });
          process.stderr.write(`graphcode upgrade --refresh-only: ${JSON.stringify(result, null, 2)}\n`);
          process.exit(0);
        }
        const check = flags.includes('--check');
        const toIdx = flags.indexOf('--to');
        try {
          const report = await executeUpgrade({
            repoRoot: process.cwd(),
            check,
            keepHost: flags.includes('--keep-host'),
            global: flags.includes('--global'),
            to: toIdx >= 0 ? flags[toIdx + 1] : undefined,
          });
          // Wie `status`: hier läuft kein JSON-RPC-Transport, der Bericht darf auf stdout.
          process.stdout.write(formatUpgrade(report, check));
          process.exit(check && report.drift ? 1 : 0);
        } catch (err) {
          if (!(err instanceof UpgradeError)) throw err;
          process.stderr.write(`${err.message}\n`);
          process.exit(1);
        }
      }
      case 'init': {
        // CR-GC-900: init installiert mit und berichtet fuer Menschen; JSON nur mit --json.
        // Wie `status`/`upgrade`: hier laeuft kein JSON-RPC-Transport, der Bericht darf auf stdout.
        const report = await executeInit({ repoRoot: process.cwd() });
        process.stdout.write(
          process.argv.includes('--json') ? `${JSON.stringify(report, null, 2)}\n` : formatInit(report),
        );
        process.exit(report.installOk ? 0 : 1);
      }
      case 'remove': {
        const result = await scaffold({ action: 'remove', repoRoot: process.cwd() });
        // stdout stays reserved for the MCP transport — report on stderr.
        process.stderr.write(`graphcode ${command}: ${JSON.stringify(result, null, 2)}\n`);
        process.exit(0);
      }
      case 'skills': {
        // `graphcode skills sync` — re-copy the shipped se-* skills, overwriting only on a
        // version mismatch (CR-GC-208 anti-drift). The only sub-verb today is `sync`.
        const sub = process.argv[3];
        if (sub !== 'sync') {
          process.stderr.write(`graphcode skills: unknown subcommand "${sub ?? ''}"\n\n${USAGE}`);
          process.exit(1);
        }
        const result = syncSkills({ repoRoot: process.cwd() });
        // stdout stays reserved for the MCP transport — report on stderr.
        process.stderr.write(`graphcode skills sync: ${JSON.stringify(result, null, 2)}\n`);
        process.exit(0);
      }
    }
  } catch (err) {
    // Hier und nicht in cli.ts: die Datei hat keine Box und darf selbst nichts nach außen (CR-GC-1257).
    await berichteUndBeende(`graphcode: ${err instanceof Error ? err.message : String(err)}\n`, 1);
  }
}
