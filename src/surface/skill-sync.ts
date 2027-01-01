/**
 * skill-sync.ts — die ausgelieferten SE-Skills im Ziel-Repo: installieren, abgleichen
 * (`graphcode skills sync`, FUNC-sync-skills), entfernen (CR-GC-1079, aus scaffold.ts).
 *
 * @author andreas@siglochconsulting
 */
import { join, dirname } from 'node:path';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { z } from 'zod/v4';
import {
  COMMANDS_DIR,
  OPENCODE_SKILLS_DIR,
  packagedSkillsDir,
  shippedSkillFiles,
  ownedSkillFiles,
  listSkillFiles,
  parseSkillFrontmatter,
  opencodeSkill,
} from './scaffold-templates.js';
import { writeArtifact, removeArtifact } from './artifact-io.js';
import type { InstallResult } from './scaffold.js';

/**
 * `SkillSyncResult` (CR-GC-208) — per-skill diff-report from `graphcode skills sync`.
 * `added`   : the target had no copy → the shipped skill was written.
 * `updated` : the target copy's `version:` was lower/absent → it was overwritten.
 * `unchanged`: the target copy was already at the shipped `version:` → left untouched.
 * `removed` : an `se*` copy the package no longer knows (CR-GC-879) → deleted.
 * Repo-relative paths so the report is stable/loggable across machines.
 */
export const SkillSyncResultSchema = z.object({
  repoRoot: z.string(),
  added: z.array(z.string()),
  updated: z.array(z.string()),
  unchanged: z.array(z.string()),
  removed: z.array(z.string()),
});
export type SkillSyncResult = z.infer<typeof SkillSyncResultSchema>;

/** Anfrage von `syncSkills` (SCHEMA-sync-skills-anfrage, CR-GC-1252): Repo-Wurzel; `dry` schreibt nichts. */
export const SyncSkillsAnfrageSchema = z.strictObject({
  repoRoot: z.string().min(1),
  dry: z.boolean().optional(),
});

/**
 * Copy the package's shipped SE skills into the target repo's `.claude/commands/`
 * (CR-GC-277 — als registrierbare Commands: `/se:generate`, `/se-plan`, …).
 * Idempotent (byte-identical re-write = `preserved`). The se-* skills are MCP-driven
 * (CR-GC-130/131/132); without this a freshly-init'd member repo has none of them.
 */
export function installSkills(repoRoot: string, res: InstallResult): void {
  const srcDir = packagedSkillsDir();
  const files = shippedSkillFiles();
  if (files.length === 0) return; // skills not packaged — substrate still installs.
  for (const f of files) {
    const content = readFileSync(join(srcDir, f), 'utf8');
    const destAbs = join(repoRoot, COMMANDS_DIR, f);
    mkdirSync(dirname(destAbs), { recursive: true });
    writeArtifact(destAbs, join(COMMANDS_DIR, f), content, res);
    // CR-GC-721: derselbe Skill fuer OpenCode — dort registriert `.claude/commands/` nichts.
    const oc = opencodeSkill(f, content);
    mkdirSync(dirname(join(repoRoot, oc.rel)), { recursive: true });
    writeArtifact(join(repoRoot, oc.rel), oc.rel, oc.content, res);
  }
  res.removed.push(...removeStaleSkills(repoRoot, false));
}

/**
 * Die `se*`-Kopien im Ziel-Repo, die das Paket nicht (mehr) kennt (CR-GC-879): Commands unter
 * `.claude/commands/` und OpenCode-Ordner unter `.opencode/skills/`. Bekannt ist jede `se*`-Datei
 * des Pakets, Entwuerfe eingeschlossen — sonst verloere das Quell-Repo seine Entwuerfe. Ohne
 * diesen Schritt blieben nach CR-GC-876 in 25 Repos die entfernten `se-view`-Befehle stehen.
 * `dry` meldet nur. Leere `se*`-Unterordner fallen mit weg.
 */
export function removeStaleSkills(repoRoot: string, dry: boolean): string[] {
  const owned = ownedSkillFiles();
  if (owned.length === 0) return []; // Skills nicht gepackt: dann ist nichts als veraltet erkennbar.
  const stale: string[] = [];
  const commandsDir = join(repoRoot, COMMANDS_DIR);
  if (existsSync(commandsDir)) {
    const known = new Set(owned);
    for (const f of listSkillFiles(commandsDir)) {
      if (!known.has(f)) stale.push(join(COMMANDS_DIR, f));
    }
  }
  const opencodeDir = join(repoRoot, OPENCODE_SKILLS_DIR);
  if (existsSync(opencodeDir)) {
    const srcDir = packagedSkillsDir();
    const known = new Set(owned.map((f) => opencodeSkill(f, readFileSync(join(srcDir, f), 'utf8')).name));
    for (const entry of readdirSync(opencodeDir, { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name.startsWith('se') && !known.has(entry.name)) {
        stale.push(join(OPENCODE_SKILLS_DIR, entry.name));
      }
    }
  }
  if (dry) return stale;
  for (const rel of stale) {
    rmSync(join(repoRoot, rel), { recursive: true, force: true });
    const parent = dirname(join(repoRoot, rel));
    if (parent !== commandsDir && parent !== opencodeDir && readdirSync(parent).length === 0) {
      rmSync(parent, { recursive: true, force: true });
    }
  }
  return stale;
}

/**
 * Re-copy the shipped `se-*.md` skills into the target repo's `.claude/commands/`, overwriting
 * ONLY on a `version:` mismatch (CR-GC-208 — anti-drift). Compares the shipped skill's
 * frontmatter `version:` against the target copy's:
 *   - no target copy            → write it, report `added`.
 *   - shipped version > target  → overwrite, report `updated` (a stale/older/un-stamped copy).
 *   - shipped version == target → leave untouched, report `unchanged`.
 * Reuses `shippedSkillFiles()` + `parseSkillFrontmatter()` — no parallel copy path. A shipped
 * version LOWER than the target is never written back (the package is the source of truth, but
 * we don't downgrade a member who is somehow ahead — report `unchanged`).
 *
 * CR-GC-538: `dry` klassifiziert, ohne zu schreiben — dieselbe Einteilung, nur ohne
 * Wirkung. Das ist der BESTAND, den `upgrade --check` gegen die Versionsgleichheit hält:
 * `added.length > 0` heisst "ein Artefakt fehlt", und das kann eine reine Versionsprüfung
 * prinzipiell nicht sehen, wenn das Paket ein Symlink auf einen Arbeitsbaum ist. Kein
 * zweiter Pfad: eine Funktion, ein Schalter — sonst liefe der Trockenlauf gegen eine andere
 * Einteilung als der Ernstfall und der Bericht wäre wertlos.
 */
export function syncSkills(anfrage: z.infer<typeof SyncSkillsAnfrageSchema>): SkillSyncResult {
  const { repoRoot, dry = false } = SyncSkillsAnfrageSchema.parse(anfrage);
  const res: SkillSyncResult = { repoRoot, added: [], updated: [], unchanged: [], removed: [] };
  const srcDir = packagedSkillsDir();
  const files = shippedSkillFiles();
  if (files.length === 0) return SkillSyncResultSchema.parse(res); // skills not packaged — nothing to sync.
  for (const f of files) {
    const shipped = readFileSync(join(srcDir, f), 'utf8');
    // CR-GC-721: beide Ziele nach derselben Regel — das Command fuer Claude Code, der Skill-Ordner fuer OpenCode.
    for (const { rel, content } of [{ rel: join(COMMANDS_DIR, f), content: shipped }, opencodeSkill(f, shipped)]) {
      const destAbs = join(repoRoot, rel);
      if (!existsSync(destAbs)) {
        if (!dry) {
          mkdirSync(dirname(destAbs), { recursive: true });
          writeFileSync(destAbs, content, 'utf8');
        }
        res.added.push(rel);
        continue;
      }
      const shippedVersion = parseSkillFrontmatter(content).version;
      const targetVersion = parseSkillFrontmatter(readFileSync(destAbs, 'utf8')).version;
      if (shippedVersion > targetVersion) {
        if (!dry) writeFileSync(destAbs, content, 'utf8');
        res.updated.push(rel);
      } else {
        res.unchanged.push(rel);
      }
    }
  }
  res.removed = removeStaleSkills(repoRoot, dry);
  SkillSyncResultSchema.parse(res); // Erzeuger parst an der Grenze, das Original geht zurueck
  return res;
}

/**
 * Remove the graphcode-shipped skills restlos — only the `se-*.md` files this package
 * owns (never a member's own skills). Prune `.claude/commands` / `.claude` only when WE
 * emptied them.
 */
export function removeSkills(repoRoot: string, res: InstallResult): void {
  res.removed.push(...removeStaleSkills(repoRoot, false)); // auch Reste aelterer Pakete (CR-GC-879)
  removeOpencodeSkills(repoRoot, res);
  const destDir = join(repoRoot, COMMANDS_DIR);
  if (!existsSync(destDir)) return;
  for (const f of shippedSkillFiles()) {
    removeArtifact(join(destDir, f), join(COMMANDS_DIR, f), res);
    // Namespace-Unterordner (z. B. se/) mit entfernen, wenn WIR sie geleert haben.
    const sub = dirname(join(destDir, f));
    if (sub !== destDir && existsSync(sub) && readdirSync(sub).length === 0) {
      rmSync(sub, { recursive: true, force: true });
    }
  }
  // Prune `.claude/commands` if WE emptied it; the shared `.claude/` prune runs once after
  // both skills + hooks are removed (pruneClaudeIfEmpty).
  if (readdirSync(destDir).length === 0) {
    rmSync(destDir, { recursive: true, force: true });
  }
}

/**
 * Die OpenCode-Kopien der ausgelieferten Skills entfernen (CR-GC-721) — nur die Ordner, die dieses
 * Paket schreibt; `.opencode/skills` und `.opencode` nur, wenn WIR sie geleert haben.
 */
function removeOpencodeSkills(repoRoot: string, res: InstallResult): void {
  const skillsDir = join(repoRoot, OPENCODE_SKILLS_DIR);
  if (!existsSync(skillsDir)) return;
  const srcDir = packagedSkillsDir();
  for (const f of shippedSkillFiles()) {
    const oc = opencodeSkill(f, readFileSync(join(srcDir, f), 'utf8'));
    removeArtifact(join(repoRoot, oc.rel), oc.rel, res);
    const dir = dirname(join(repoRoot, oc.rel));
    if (existsSync(dir) && readdirSync(dir).length === 0) rmSync(dir, { recursive: true, force: true });
  }
  for (const dir of [skillsDir, dirname(skillsDir)]) {
    if (existsSync(dir) && readdirSync(dir).length === 0) rmSync(dir, { recursive: true, force: true });
  }
}
