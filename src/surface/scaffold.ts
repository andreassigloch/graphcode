/**
 * scaffold.ts — `graphcode init | update | remove` lifecycle (MOD-cli, FUNC-harness-cli).
 *
 * Self-contained installer that scaffolds the governed graph harness into ANY
 * repo. A member repo consumes `@sigloch/graphcode` as a dependency (CR-121) and
 * launches the MCP-stdio server via the scaffolded `.mcp.json`. The CURRENT
 * architecture is MCP-stdio only (the retired localhost Controller is gone, CR-111).
 * The PreToolUse deny-hooks ARE scaffolded (CR-GC-214): read-side/write-side
 * enforcement must protect agents working in CONSUMER repos, not only this dev repo.
 *
 * Artifacts this CLI owns, per target repo:
 *   - `.graphcode/`            the per-repo Kuzu store dir (`.graphcode/kuzu`, KUZU_DIR).
 *                              `init` creates it; the store inits lazily on first
 *                              `graphcode mcp`. NEVER `:memory:` (REQ-disk-persistence).
 *   - `.mcp.json`             so a Claude-schema agent host launches the server via npx.
 *   - `opencode.json`         the same server in OpenCode's schema (CR-GC-263). Both are
 *                              always written: each is invisible to the other host, and
 *                              which host opens the repo is unknowable at init time. Both
 *                              are MERGED — foreign servers / provider blocks survive.
 *   - `GRAPHCODE.md`          the guardrails doc — the AGENT's contract.
 *   - `GRAPHCODE-STEERING.md` the HUMAN's companion (CR-GC-322): the four decisions
 *                              only the person can make + what `docs/views/` is.
 *   - `.claude/commands/se…`  the MCP-driven SE skills as commands (CR-GC-133/277).
 *   - `.claude/hooks/deny-*.sh` the PreToolUse enforcement hooks (gate-only writes,
 *                              no binary source, no stale-prose reads) — CR-GC-214.
 *   - `.claude/settings.json`  registers those hooks (merged: a member's own hooks +
 *                              other settings keys are preserved).
 *   - `package.json`          gains the `@sigloch/graphcode` dependency.
 *   - `.gitignore`            gains the line `docs/views/` (CR-GC-1098): the generated views are
 *                              not versioned, only `docs/graph/<name>.graph.json` is. `remove` keeps it.
 *
 * Realizes: REQ-pre-harness-cli (repo + node/npx present), REQ-post-harness-cli
 * (artifacts installed/updated/restlos removed, idempotent, store preserved on
 * update), REQ-repo-install, REQ-repo-update, REQ-repo-uninstall,
 * REQ-install-idempotent.
 *
 * @author andreas@siglochconsulting
 */
import { join, dirname } from 'node:path';
import { paketStand } from '../kernel/package-version.js';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
  rmSync,
} from 'node:fs';
import { z } from 'zod/v4';
import {
  PACKAGE_NAME,
  PACKAGE_RANGE,
  MCP_CONFIG,
  OPENCODE_CONFIG,
  GUARDRAILS_FILE,
  STEERING_FILE,
  LEGACY_WORKSPACE_DIR,
  HOOKS_DIR,
  SETTINGS_FILE,
  packagedHooksDir,
  shippedHookFiles,
  OPENCODE_PLUGIN,
  isGraphcodeHookEntry,
  mergedSettingsContent,
  contextLimitOfSettings,
  mcpConfigContent,
  opencodeConfigContent,
  hostConfigWithoutGraphcode,
  type SettingsShape,
  type HookEntry,
} from './scaffold-templates.js';
import { writeArtifact, removeArtifact } from './artifact-io.js';
import { installSkills, removeSkills } from './skill-sync.js';
import { guardrailsContent, steeringContent } from './scaffold-docs.js';
import { gitignoreSichern } from './gitignore.js';
import { claudeMdEntfernen, claudeMdSichern } from './claude-md.js';
import { policyNachziehen } from './config-nachziehen.js';
import { KNOWLEDGE_HOOK, knowledgePathOf, knowledgePathOfSettings, resolveKnowledgePath } from './wissensdatei.js';
import { loadGraphcodeConfig } from '../kernel/config.js';
import { RepoPfadSchema } from '../kernel/repo-pfad-contract.js';
import { arbeitsbereich } from '../kernel/workspace.js';

const { verzeichnis: GRAPHCODE_DIR, kuzu: KUZU_DIR, feed: TRAJECTORY_FILE, config: CONFIG_FILENAME } = arbeitsbereich();


/** `CliCommand` — the actions of this installer; the `action` field of `InstallResult` (SCHEMA-install-result). The verbs of the CLI are `CliVerbSchema` (SCHEMA-cli-command). */
export const CliCommandSchema = z.enum(['init', 'update', 'remove']);
export type CliCommand = z.infer<typeof CliCommandSchema>;

/**
 * `InstallResult` (FLOW-install-result-harness-cli) — what the scaffold created / updated /
 * removed / preserved, plus the resolved repo root. Repo-relative paths so the
 * result is stable/loggable across machines.
 */
export const InstallResultSchema = z.object({
  action: CliCommandSchema,
  repoRoot: z.string(),
  created: z.array(z.string()),
  updated: z.array(z.string()),
  removed: z.array(z.string()),
  preserved: z.array(z.string()),
});
export type InstallResult = z.infer<typeof InstallResultSchema>;

/** Read a scaffolded file if present — used to carry user edits across update. */
function readIfExists(abs: string): string | null {
  return existsSync(abs) ? readFileSync(abs, 'utf8') : null;
}

/** Die Antwort von `leseMcpEintrag`: der graphcode-Eintrag aus `.mcp.json`, `null` ohne lesbaren Eintrag. */
export const McpEintragSchema = z.object({ command: z.unknown().optional(), args: z.array(z.unknown()) }).nullable();

/** Der eine Lesezugriff auf den graphcode-Eintrag in `.mcp.json` (CR-GC-1258); fehlend oder kaputt: `null`. */
export function leseMcpEintrag(repoRoot: z.infer<typeof RepoPfadSchema>): z.infer<typeof McpEintragSchema> {
  try {
    const text = readIfExists(join(repoRoot, MCP_CONFIG));
    if (text === null) return null;
    const entry = (JSON.parse(text) as { mcpServers?: Record<string, { command?: unknown; args?: unknown }> }).mcpServers?.graphcode;
    if (!entry) return null;
    return McpEintragSchema.parse({ command: entry.command, args: Array.isArray(entry.args) ? entry.args : [] });
  } catch {
    return null;
  }
}


/**
 * Das Manifest-Feld, in dem graphcode in diesem Repo steht (CR-GC-887). Ein Repo, das graphcode
 * als `devDependencies` fuehrt, behaelt diese Klasse: in graph-view-edit waere ein Eintrag in
 * `dependencies` ein Laufzeit-Zyklus (graphcode → gve → graphcode).
 */
function dependencySection(pkg: Record<string, unknown>): 'dependencies' | 'devDependencies' {
  const dev = pkg.devDependencies as Record<string, string> | undefined;
  return dev && PACKAGE_NAME in dev ? 'devDependencies' : 'dependencies';
}

/**
 * Ist dieses Repo ein Paket, das graphcode nicht als Abhaengigkeit tragen darf (CR-GC-887)?
 * `self`: das graphcode-Repo; `upstream`: graphcode haengt an ihm und es deklariert graphcode nicht
 * (graphify) — ein Eintrag waere ein Publish-Zyklus. graph-view-edit deklariert graphcode als
 * devDependency und gilt deshalb als normaler Consumer.
 */
export function packageRepoKind(repoRoot: string): 'self' | 'upstream' | undefined {
  const abs = join(repoRoot, 'package.json');
  if (!existsSync(abs)) return undefined;
  const pkg = JSON.parse(readFileSync(abs, 'utf8')) as Record<string, unknown>;
  if (pkg.name === PACKAGE_NAME) return 'self';
  const own = JSON.parse(readFileSync(join(paketStand().wurzel, 'package.json'), 'utf8')) as {
    dependencies?: Record<string, string>;
  };
  const declared = PACKAGE_NAME in ((pkg[dependencySection(pkg)] as Record<string, string> | undefined) ?? {});
  return typeof pkg.name === 'string' && pkg.name in (own.dependencies ?? {}) && !declared ? 'upstream' : undefined;
}

/**
 * Register `@sigloch/graphcode` in the target package.json, in the section it already sits in.
 * Idempotent: only writes when the range is missing/different; leaves all other
 * keys untouched and preserves the file's existing formatting style (2-space).
 */
function registerDependency(repoRoot: string, res: InstallResult): void {
  const abs = join(repoRoot, 'package.json');
  let pkg: Record<string, unknown> = {};
  const existed = existsSync(abs);
  if (existed) {
    pkg = JSON.parse(readFileSync(abs, 'utf8')) as Record<string, unknown>;
  }
  const section = dependencySection(pkg);
  const deps = (pkg[section] as Record<string, string> | undefined) ?? {};
  if (deps[PACKAGE_NAME] === PACKAGE_RANGE) {
    res.preserved.push('package.json');
    return;
  }
  deps[PACKAGE_NAME] = PACKAGE_RANGE;
  pkg[section] = deps;
  writeFileSync(abs, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
  (existed ? res.updated : res.created).push('package.json');
}

/** Remove `@sigloch/graphcode` from the target package.json (restlos). */
function unregisterDependency(repoRoot: string, res: InstallResult): void {
  const abs = join(repoRoot, 'package.json');
  if (!existsSync(abs)) return;
  const pkg = JSON.parse(readFileSync(abs, 'utf8')) as Record<string, unknown>;
  const section = dependencySection(pkg);
  const deps = pkg[section] as Record<string, string> | undefined;
  if (!deps || !(PACKAGE_NAME in deps)) return;
  delete deps[PACKAGE_NAME];
  if (Object.keys(deps).length === 0) delete pkg[section];
  writeFileSync(abs, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
  res.updated.push('package.json');
}

/**
 * De-register graphcode from a host config (CR-GC-263): strip our server entry and
 * keep the file iff anything of the user's remains; otherwise delete it. Restlos, but
 * never more than ours — a repo that configured other MCP servers keeps them.
 */
function removeHostConfig(
  abs: string,
  rel: string,
  serversKey: 'mcpServers' | 'mcp',
  res: InstallResult,
  knowledgePath: string | null = null,
): void {
  if (!existsSync(abs)) return;
  const existingRaw = readFileSync(abs, 'utf8');
  const next = hostConfigWithoutGraphcode(existingRaw, serversKey, knowledgePath);
  if (next === null) {
    removeArtifact(abs, rel, res);
    return;
  }
  if (next !== existingRaw) {
    writeFileSync(abs, next, 'utf8');
    res.updated.push(rel);
  }
}

/**
 * Bis CR-GC-330 schrieb graphcode seinen Learning-Feed in `.aimprove/`, den Workspace
 * des Vorgängerprodukts. `remove` versprach restlose Deinstallation, kannte den Ordner
 * aber nicht — in jedem so initialisierten Repo blieb die Datei liegen (CR-GC-331).
 *
 * Entfernt wird ausschließlich unsere `trajectory.jsonl`; der Ordner nur, wenn er danach
 * leer ist. Ein `.aimprove/` mit `learning.db`/`state.json` gehört aimprove selbst und
 * bleibt stehen — wir räumen unsere Datei weg, nicht fremde.
 */
function removeLegacyTrajectory(repoRoot: string, res: InstallResult): void {
  const legacyDir = join(repoRoot, LEGACY_WORKSPACE_DIR);
  if (!existsSync(legacyDir)) return;
  removeArtifact(
    join(legacyDir, TRAJECTORY_FILE),
    join(LEGACY_WORKSPACE_DIR, TRAJECTORY_FILE),
    res,
  );
  if (readdirSync(legacyDir).length === 0) {
    rmSync(legacyDir, { recursive: true, force: true });
  }
}

/**
 * Das frueher ausgelieferte Plugin entfernen (CR-GC-1169: graphcode legt nichts mehr ins Eingabefeld);
 * `.opencode/plugin` und `.opencode` nur, wenn WIR sie geleert haben. `init` legt es nicht mehr an.
 */
function removeOpencodePlugin(repoRoot: string, res: InstallResult): void {
  const dest = join(repoRoot, OPENCODE_PLUGIN);
  removeArtifact(dest, OPENCODE_PLUGIN, res);
  for (const dir of [dirname(dest), dirname(dirname(dest))]) {
    if (existsSync(dir) && readdirSync(dir).length === 0) rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * Copy the package's `deny-*.sh` PreToolUse hooks into the target repo's `.claude/hooks/`
 * and register them in `.claude/settings.json` (CR-GC-214). Idempotent (byte-identical
 * re-write = `preserved`). Without this, consumer-repo agents have no read/write enforcement.
 */
function installHooks(repoRoot: string, res: InstallResult, knowledgePath: string | null, contextLimit: number): void {
  const srcDir = packagedHooksDir();
  const files = shippedHookFiles();
  if (files.length === 0) return; // hooks not packaged — substrate still installs.
  const destDir = join(repoRoot, HOOKS_DIR);
  mkdirSync(destDir, { recursive: true });
  // CR-GC-935: der Wissens-Hook liegt nur im Repo, wenn `knowledgeFile` gesetzt ist.
  if (knowledgePath) files.push(KNOWLEDGE_HOOK);
  else removeArtifact(join(destDir, KNOWLEDGE_HOOK), join(HOOKS_DIR, KNOWLEDGE_HOOK), res);
  for (const f of files) {
    const content = readFileSync(join(srcDir, f), 'utf8');
    writeArtifact(join(destDir, f), join(HOOKS_DIR, f), content, res);
  }
  // Register, merging so a member's own hooks + other settings keys survive.
  const abs = join(repoRoot, SETTINGS_FILE);
  const existingRaw = existsSync(abs) ? readFileSync(abs, 'utf8') : null;
  writeArtifact(abs, SETTINGS_FILE, mergedSettingsContent(existingRaw, knowledgePath, contextLimit), res);
}

/**
 * Remove the graphcode-shipped hooks restlos — the `deny-*.sh` files this package owns and
 * its PreToolUse registrations in `.claude/settings.json`. A member's own hooks / other
 * settings keys survive; an emptied settings file or `.claude/hooks` dir is pruned.
 */
function removeHooks(repoRoot: string, res: InstallResult): void {
  // Strip our registrations from settings.json first.
  const abs = join(repoRoot, SETTINGS_FILE);
  if (existsSync(abs)) {
    const existingRaw = readFileSync(abs, 'utf8');
    const existing = JSON.parse(existingRaw) as SettingsShape;
    const hooks = existing.hooks && typeof existing.hooks === 'object' ? existing.hooks : {};
    const nextHooks: Record<string, unknown> = { ...hooks };
    // Every event we register, not just PreToolUse (CR-GC-356) — and driven by what is
    // ACTUALLY in the file, so removing still works for a repo scaffolded by an older
    // version that registered events this one no longer ships.
    for (const [event, entries] of Object.entries(hooks)) {
      if (!Array.isArray(entries)) continue;
      const userOwned = (entries as HookEntry[]).filter((e) => !isGraphcodeHookEntry(e));
      if (userOwned.length > 0) nextHooks[event] = userOwned;
      else delete nextHooks[event];
    }
    const next: SettingsShape = { ...existing };
    // CR-GC-1192: `autoCompactWindow` geht mit, wenn es der Wert ist, den wir aus dem Hook-Argument erzeugt haben;
    // ein eigener Wert des Repos bleibt.
    if (next.autoCompactWindow !== undefined && next.autoCompactWindow === contextLimitOfSettings(existing)) delete next.autoCompactWindow;
    if (Object.keys(nextHooks).length === 0) delete next.hooks;
    else next.hooks = nextHooks as SettingsShape['hooks'];
    if (Object.keys(next).length === 0) {
      removeArtifact(abs, SETTINGS_FILE, res); // settings was graphcode-only.
    } else {
      const nextRaw = JSON.stringify(next, null, 2) + '\n';
      if (nextRaw !== existingRaw) {
        writeFileSync(abs, nextRaw, 'utf8');
        res.updated.push(SETTINGS_FILE);
      }
    }
  }
  // Then the hook files.
  const destDir = join(repoRoot, HOOKS_DIR);
  if (existsSync(destDir)) {
    for (const f of [...shippedHookFiles(), KNOWLEDGE_HOOK]) {
      removeArtifact(join(destDir, f), join(HOOKS_DIR, f), res);
    }
    if (readdirSync(destDir).length === 0) {
      rmSync(destDir, { recursive: true, force: true });
    }
  }
}

/** Prune the target's `.claude/` dir iff WE emptied it (skills + hooks both removed). */
function pruneClaudeIfEmpty(repoRoot: string): void {
  const claudeDir = join(repoRoot, '.claude');
  if (existsSync(claudeDir) && readdirSync(claudeDir).length === 0) {
    rmSync(claudeDir, { recursive: true, force: true });
  }
}

/** Der Auftrag an `scaffold` (SCHEMA-scaffold-anfrage, CR-GC-1244): was mit welchem Repo geschehen soll. */
export const ScaffoldAnfrageSchema = z.strictObject({
  action: CliCommandSchema,
  repoRoot: z.string(),
});

/**
 * Scaffold the harness into `repoRoot`.
 *
 * - `init`   : create `.graphcode/`, write `.mcp.json` + guardrails, register the
 *              dependency. Idempotent — re-running never duplicates or corrupts.
 * - `update` : refresh `.mcp.json` + guardrails (+ dep), but PRESERVE the store
 *              (`.graphcode/kuzu` is never touched).
 * - `remove` : remove every artifact this CLI installed, restlos (incl. `.graphcode/`).
 */
export async function scaffold(anfrage: z.infer<typeof ScaffoldAnfrageSchema>): Promise<InstallResult> {
  const { action, repoRoot } = ScaffoldAnfrageSchema.parse(anfrage);
  if (action !== 'remove' && packageRepoKind(repoRoot)) {
    throw new Error(
      `graphcode ${action}: ${repoRoot} ist ein Paket-Repo — graphcode darf hier keine Abhaengigkeit ` +
        'und keine Startzeile eintragen (CR-GC-887). Skills: `graphcode skills sync`.',
    );
  }
  const res: InstallResult = {
    action,
    repoRoot,
    created: [],
    updated: [],
    removed: [],
    preserved: [],
  };

  const graphcodeAbs = join(repoRoot, GRAPHCODE_DIR);
  const mcpAbs = join(repoRoot, MCP_CONFIG);
  const opencodeAbs = join(repoRoot, OPENCODE_CONFIG);
  const guardrailsAbs = join(repoRoot, GUARDRAILS_FILE);
  const steeringAbs = join(repoRoot, STEERING_FILE);
  // CR-GC-935: Wissensdatei aus der Config; der bisher eingebundene Pfad steht in settings.json.
  const settingsRaw = readIfExists(join(repoRoot, SETTINGS_FILE));
  const knowledgeRaw = action === 'remove' ? null : knowledgePathOf(repoRoot);
  const knowledge = {
    raw: knowledgeRaw,
    path: resolveKnowledgePath(knowledgeRaw, repoRoot),
    previous: resolveKnowledgePath(knowledgePathOfSettings(settingsRaw), repoRoot),
  };

  switch (action) {
    case 'init': {
      const contextLimit = loadGraphcodeConfig(repoRoot).config.contextLimitTokens; // CR-GC-1192
      // The per-repo workspace dir. The Kuzu store opens lazily under it on first
      // `graphcode mcp`; init only ensures the parent exists (no fake store).
      if (existsSync(graphcodeAbs)) {
        res.preserved.push(GRAPHCODE_DIR + '/');
      } else {
        mkdirSync(graphcodeAbs, { recursive: true });
        res.created.push(GRAPHCODE_DIR + '/');
      }
      writeArtifact(mcpAbs, MCP_CONFIG, mcpConfigContent(repoRoot, readIfExists(mcpAbs)), res);
      writeArtifact(
        opencodeAbs,
        OPENCODE_CONFIG,
        opencodeConfigContent(repoRoot, readIfExists(opencodeAbs), knowledge),
        res,
      );
      writeArtifact(guardrailsAbs, GUARDRAILS_FILE, guardrailsContent(contextLimit), res);
      // CR-GC-322: the human's companion doc. Shipped copy, so `update` REFRESHES it
      // like the guardrails — it carries no user content to preserve.
      writeArtifact(steeringAbs, STEERING_FILE, steeringContent(), res);
      installSkills(repoRoot, res);
      installHooks(repoRoot, res, knowledge.raw, contextLimit);
      registerDependency(repoRoot, res);
      gitignoreSichern(repoRoot, res); // CR-GC-1098: docs/views/ steht nicht in git
      claudeMdSichern(repoRoot, res); // CR-GC-1158: Absatz Zusammenarbeit in der Projekt-CLAUDE.md
      InstallResultSchema.parse(res); // Erzeuger parst an der Grenze (CR-GC-959)
      return res;
    }

    case 'update': {
      // CR-GC-915/1095: ein neues Pflichtfeld (Policy, frameTextLanguage) wuerde den Host am Start brechen.
      // CR-GC-1192: zuerst nachtragen, denn die Kontextgrenze unten laedt die Config.
      for (const feld of policyNachziehen({ repoRoot })) res.updated.push(`${CONFIG_FILENAME}#${feld}`);
      const contextLimit = loadGraphcodeConfig(repoRoot).config.contextLimitTokens;
      // Refresh installed artifacts; NEVER wipe the store (REQ-repo-update). The
      // `.graphcode/` dir + its `kuzu` store are explicitly preserved.
      const kuzuAbs = join(repoRoot, KUZU_DIR);
      if (existsSync(kuzuAbs)) res.preserved.push(KUZU_DIR + '/');
      else if (existsSync(graphcodeAbs)) res.preserved.push(GRAPHCODE_DIR + '/');
      else {
        mkdirSync(graphcodeAbs, { recursive: true });
        res.created.push(GRAPHCODE_DIR + '/');
      }
      writeArtifact(mcpAbs, MCP_CONFIG, mcpConfigContent(repoRoot, readIfExists(mcpAbs)), res);
      writeArtifact(
        opencodeAbs,
        OPENCODE_CONFIG,
        opencodeConfigContent(repoRoot, readIfExists(opencodeAbs), knowledge),
        res,
      );
      writeArtifact(guardrailsAbs, GUARDRAILS_FILE, guardrailsContent(contextLimit), res);
      // CR-GC-322: the human's companion doc. Shipped copy, so `update` REFRESHES it
      // like the guardrails — it carries no user content to preserve.
      writeArtifact(steeringAbs, STEERING_FILE, steeringContent(), res);
      installSkills(repoRoot, res);
      removeOpencodePlugin(repoRoot, res); // CR-GC-1169: eine frueher ausgelieferte Datei geht mit
      installHooks(repoRoot, res, knowledge.raw, contextLimit);
      registerDependency(repoRoot, res);
      gitignoreSichern(repoRoot, res); // CR-GC-1098: docs/views/ steht nicht in git
      claudeMdSichern(repoRoot, res); // CR-GC-1158: Absatz Zusammenarbeit in der Projekt-CLAUDE.md
      InstallResultSchema.parse(res); // Erzeuger parst an der Grenze (CR-GC-959)
      return res;
    }

    case 'remove': {
      // Restlose Deinstallation — remove everything init/update installed. The two host
      // configs are de-registered key-wise (CR-GC-263), not deleted wholesale: a foreign
      // MCP server in `.mcp.json` / a `provider` block in `opencode.json` is not ours.
      removeArtifact(graphcodeAbs, GRAPHCODE_DIR + '/', res);
      removeHostConfig(mcpAbs, MCP_CONFIG, 'mcpServers', res);
      removeHostConfig(opencodeAbs, OPENCODE_CONFIG, 'mcp', res, knowledge.previous);
      removeArtifact(guardrailsAbs, GUARDRAILS_FILE, res);
      removeArtifact(steeringAbs, STEERING_FILE, res);
      claudeMdEntfernen(repoRoot, res); // CR-GC-1158
      removeOpencodePlugin(repoRoot, res);
      removeSkills(repoRoot, res);
      removeHooks(repoRoot, res);
      removeLegacyTrajectory(repoRoot, res);
      pruneClaudeIfEmpty(repoRoot);
      unregisterDependency(repoRoot, res);
      InstallResultSchema.parse(res); // Erzeuger parst an der Grenze (CR-GC-959)
      return res;
    }
  }
}
