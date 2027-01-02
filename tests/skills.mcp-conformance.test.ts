/**
 * TEST-skills-mcp (CR-GC-132) — the SE skills are MCP-driven, not on the dead API.
 *
 * The 9 `.claude/skills/se-*.md` skills drove a retired localhost:3001 HTTP API
 * (GET /api/graph/*, POST /api/graph/apply, /api/dashboard/*) that CR-GC-111
 * removed in favour of the MCP-stdio surface. This is the "done = verified" gate
 * for the prompt-realized FUNCs of MOD-skills: every skill is OFF the dead path
 * and ON the bound MCP tools.
 *
 * Two invariants over ALL skill files:
 *   (1) zero references to the retired HTTP API
 *       (localhost:3001 | GRAPH_API | /api/graph | /api/dashboard),
 *   (2) each skill names at least one tool that is ACTUALLY in the live registry
 *       (Object.keys(bindToolsToHarness(...)) — not a hardcoded list, so a renamed
 *       or removed tool fails this test).
 *
 * Real disk Kuzu (temp dir) builds the real registry; no mocks. The skills are read
 * straight off disk — this is a static-conformance check, the harness only supplies
 * the canonical tool-name set.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { TraceType } from '@sigloch/contracts/se';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import type { HarnessConfig } from '@sigloch/contracts/harness';

const COMMANDS_DIR = join(__dirname, '..', '.claude', 'commands');
const DEAD_API = /localhost:3001|GRAPH_API|\/api\/graph|\/api\/dashboard/;

// CR-GC-277: die Skills liegen als Commands-Baum (se/…, se-view/…, se-*.md).
function skillFiles(): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(COMMANDS_DIR, { withFileTypes: true })) {
    if (!entry.name.startsWith('se')) continue;
    if (entry.isFile() && entry.name.endsWith('.md')) out.push(entry.name);
    if (entry.isDirectory()) {
      for (const f of readdirSync(join(COMMANDS_DIR, entry.name))) {
        if (f.endsWith('.md')) out.push(join(entry.name, f));
      }
    }
  }
  return out;
}

describe('TEST-skills-mcp: every SE skill is MCP-driven, off the retired localhost:3001 API', () => {
  let repoRoot: string;
  let harness: GraphCodeHarness;
  let toolNames: string[];

  beforeAll(async () => {
    repoRoot = mkdtempSync(join(tmpdir(), 'graphcode-skills-conf-'));
    mkdirSync(join(repoRoot, '.graphcode'), { recursive: true });
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(repoRoot, '.graphcode/kuzu') });
    const config: HarnessConfig = {
      repoRoot,
      scope: { workspaceId: 'demo-ws', systemId: 'graphcode' },
      consumerType: 'agent',
      preCommitTimeout: 5000,
    };
    harness = new GraphCodeHarness({ config, storage });
    await harness.initialize();
    // The canonical MCP tool-name set IS the live registry — not a hardcoded list.
    toolNames = Object.keys(bindToolsToHarness({ harness }));
  });

  afterAll(async () => {
    await harness.close();
    rmSync(repoRoot, { recursive: true, force: true });
  });

  it('ships the SE skills on disk (count derived from the dir, not hardcoded)', () => {
    // Source of truth = the shipped .claude/commands/ tree (cli.scaffold asserts the
    // scaffold copies exactly this set). No magic count to bump (CR-GC-205 Item 2).
    expect(skillFiles().length).toBeGreaterThan(0);
  });

  it('no skill references the retired HTTP API (localhost:3001 / GRAPH_API / /api/graph / /api/dashboard)', () => {
    const offenders: string[] = [];
    for (const f of skillFiles()) {
      const text = readFileSync(join(COMMANDS_DIR, f), 'utf8');
      if (DEAD_API.test(text)) offenders.push(f);
    }
    expect(offenders).toEqual([]);
  });

  it('every skill references at least one tool from the live MCP registry', () => {
    expect(toolNames.length).toBeGreaterThan(0); // toolNames IS the live registry (no magic count)
    const missing: string[] = [];
    for (const f of skillFiles()) {
      const text = readFileSync(join(COMMANDS_DIR, f), 'utf8');
      if (!toolNames.some((name) => text.includes(name))) missing.push(f);
    }
    expect(missing).toEqual([]);
  });

  /**
   * CR-GC-686 — a skill's example IS the pattern the agent copies (memory: "Vorbild statt
   * Verbot" — examples work, prohibitions do not). The write path is Format-E; a JSON
   * `commands` array shown as the model to follow teaches the second input path. Matched on
   * the QUOTED key form only (`"op": "…"`, `"commands": [`) — code that hands a batch through
   * as transport (se/import-doc) is not an example and is not flagged.
   */
  it('no skill shows a JSON-commands batch as the example to follow (CR-GC-686)', () => {
    const JSON_COMMANDS = /"op"\s*:\s*"|"commands"\s*:\s*\[/;
    const offenders: string[] = [];
    for (const f of skillFiles()) {
      const text = readFileSync(join(COMMANDS_DIR, f), 'utf8');
      if (JSON_COMMANDS.test(text)) offenders.push(f);
    }
    expect(offenders).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// CR-GC-308 follow-up — the skills' VOCABULARY, not just their tool names.
//
// The tool-name check above could not have caught the CR-GC-308 defect: `se-fmea`
// named the right tools and then told the model to write `S`/`O`/`D`, attributes no
// rule reads and no view renders. The instruction drifted from contracts for a year
// without a single red test, because nothing compared the two.
//
// So: every attribute key and every edge type a skill INSTRUCTS must be one the
// ontology or the rules actually declare. Both sets are DERIVED — from
// `@sigloch/contracts/se` sources and from `TraceType` — so a contracts bump moves
// them automatically and this test can never become a stale second list.
// ---------------------------------------------------------------------------

/** Attribute keys the contracts rules actually read, scraped from their sources. */
function ruleReadAttributeKeys(): Set<string> {
  const dir = join(__dirname, '..', 'node_modules', '@sigloch', 'contracts', 'dist', 'se');
  const keys = new Set<string>();
  for (const f of readdirSync(dir)) {
    if (!f.endsWith('.js')) continue;
    const src = readFileSync(join(dir, f), 'utf8');
    for (const m of src.matchAll(/attributes\s*\??\.?\[\s*['"]([A-Za-z_]\w*)['"]\s*\]/g)) keys.add(m[1]);
    for (const m of src.matchAll(/attributes\s*\?\.\s*([A-Za-z_]\w*)/g)) keys.add(m[1]);
    for (const m of src.matchAll(/\ba\s*\[\s*['"]([A-Za-z_]\w*)['"]\s*\]/g)) keys.add(m[1]);
  }
  return keys;
}

/**
 * Typed OntologyElement columns + the one declared EDGE attribute.
 *
 * `kinds`/`asil`/`method` are top-level fields of `OntologyElement` (rules read them
 * as `e.kinds`, not through `attributes`), and `label` is declared on
 * `MS -relation-> MS[depends-on]` in `TRACE_PATTERNS`. graphcode stores all of them
 * in the attribute bag, so a skill legitimately writes them under `attributes.`.
 */
const DECLARED_NON_BAG_KEYS = new Set(['kinds', 'asil', 'method', 'label']);

/**
 * Free-form documentation keys — no rule reads them, and that is intentional.
 *
 * This list must stay SHORT and each entry must have a reason, otherwise it becomes
 * the rubber stamp that lets the next `S`/`O`/`D` through. If a key here ever starts
 * carrying meaning a rule or a view depends on, it belongs in contracts instead.
 */
const FREE_FORM_KEYS = new Set([
  'rationale', // prose "why", carried for humans; nothing branches on it
]);

describe('CR-GC-308: skills instruct only vocabulary the ontology declares', () => {
  const instructedAttributeKeys = (): Map<string, string[]> => {
    const found = new Map<string, string[]>();
    for (const f of skillFiles()) {
      const text = readFileSync(join(COMMANDS_DIR, f), 'utf8');
      for (const m of text.matchAll(/attributes\.([A-Za-z_]\w*)/g)) {
        found.set(m[1], [...(found.get(m[1]) ?? []), f]);
      }
    }
    return found;
  };

  it('every attributes.<key> a skill instructs is rule-read, ontology-declared, or explicitly free-form', () => {
    const allowed = new Set([...ruleReadAttributeKeys(), ...DECLARED_NON_BAG_KEYS, ...FREE_FORM_KEYS]);
    // Sanity: the scrape must actually have found something, or this test is vacuous
    // and would wave everything through.
    expect(ruleReadAttributeKeys().size).toBeGreaterThan(5);

    const offenders: string[] = [];
    for (const [key, files] of instructedAttributeKeys()) {
      if (!allowed.has(key)) offenders.push(`attributes.${key} (in ${files.join(', ')})`);
    }
    expect(offenders, 'a skill instructs an attribute nothing reads').toEqual([]);
  });

  it('catches the CR-GC-308 defect shape — an invented key is NOT in the allowed set', () => {
    // The guard is only worth having if it would have caught the original. `S` was
    // what se-fmea told the model to write; no rule has ever read it.
    const allowed = new Set([...ruleReadAttributeKeys(), ...DECLARED_NON_BAG_KEYS, ...FREE_FORM_KEYS]);
    for (const invented of ['S', 'O', 'D', 'actionPriority']) {
      expect(allowed.has(invented), `${invented} must not be allowed`).toBe(false);
    }
    // …while the replacements the skills now use ARE allowed. `role` was an invented key here
    // until FM-01..03 began reading it (CR-SM-365); se-fmea now writes it (CR-GC-674).
    for (const real of ['severity', 'occurrence', 'detection', 'label', 'kinds', 'role']) {
      expect(allowed.has(real), `${real} must be allowed`).toBe(true);
    }
  });

  /**
   * CR-GC-345 — the two UC-modelling conventions survived the retirement of the
   * aimprove-bound `se:requirements` skill. They are the ONLY part of that skill that
   * had no graphcode counterpart (everything else was covered, dead, or a drifting
   * hand-copy of RULE_TO_DIMENSION), so the decision "strike both skills" is only
   * safe as long as this assertion holds. Nothing else points at them.
   */
  it('CR-GC-345: se/author-uc carries the two conventions rescued from se:requirements', () => {
    const text = readFileSync(join(COMMANDS_DIR, 'se', 'author-uc.md'), 'utf8');
    // 1. UC sequencing via a shared FUNC + its REQ instead of a UC→UC dependency edge.
    expect(text).toMatch(/-satisfy->/);
    expect(text).toMatch(/-compose->/);
    expect(text, 'the "no depends edge for UC order" rule must stay explicit').toMatch(/`depends`/);
    // 2. Batching: 4–5 UCs per chat context, cross-cutting elements in the first batch.
    expect(text).toMatch(/4[–-]5/);
    expect(text).toMatch(/cross-cutting/i);
  });

  /**
   * CR-GC-433 (Trigger-Art 1) — `se:optimize` ist der ZIEHENDE Kanal auf die
   * Architekturmaschine. Vor diesem CR gab es keinen: `graph_suggest` existierte,
   * aber niemand kam an ihm vorbei, ohne zu wissen, dass es das Werkzeug gibt.
   *
   * Die Zusicherungen hier sind genau die, deren Bruch den Skill still falsch
   * macht — nicht seine Prosa:
   *   1. er treibt `graph_suggest` (sonst empfiehlt er nichts),
   *   2. er wendet NUR über `graph_mutate` an (Apply-Gate, kein Auto-Apply),
   *   3. er wendet ein `retire`-Umhängen als EINEN Batch an (CR-GC-435 — genau
   *      diesen Verbund hat der dryRun beurteilt; zwei Aufrufe messen etwas anderes),
   *   4. er erhebt keine Gewichte und verweist auf kein Zielprofil (CR-GC-862).
   */
  describe('CR-GC-433: se:optimize is the pull channel onto the architecture machine', () => {
    const optimize = () => readFileSync(join(COMMANDS_DIR, 'se', 'optimize.md'), 'utf8');

    it('ships as a command file with se:optimize frontmatter', () => {
      expect(skillFiles()).toContain(join('se', 'optimize.md'));
      expect(optimize()).toMatch(/^---\n(?:.*\n)*?name: se:optimize\n/);
    });

    it('drives graph_suggest and applies only through the graph_mutate gate', () => {
      const text = optimize();
      expect(text).toContain('graph_suggest');
      expect(text).toContain('graph_mutate');
      // Kein Auto-Apply — das ist die ausdrückliche Nicht-Anforderung des CR.
      expect(text).toMatch(/kein Auto-Apply|nie auto-apply|never auto-appl/i);
    });

    it('shows Δm and applicable per suggestion — the two fields the human decides on', () => {
      const text = optimize();
      expect(text).toContain('applicable');
      expect(text).toMatch(/Δm|delta/);
    });

    it('applies a retire suggestion as ONE graph_mutate batch (CR-GC-435)', () => {
      const text = optimize();
      expect(text).toContain('retire');
      // CR-GC-686: the pair is shown as Format-E — `-` retires, `+` adds, in one block.
      expect(text).toMatch(/^- <retire\.source> -<retire\.type>-> <retire\.target>$/m);
      expect(text).toMatch(/^\+ <edit\.source> -<edit\.type>-> <edit\.target>$/m);
      // Der Verbund muss als EIN Aufruf benannt sein, nicht als zwei.
      // …als EIN Aufruf/Batch benannt (Markdown-Auszeichnung und Backticks dazwischen erlaubt),
      // nicht als zwei.
      expect(text, 'the retire+add batch must be ONE mutate call').toMatch(/\bEIN\b[^.\n]{0,40}\b(Aufruf|Batch)\b/);
    });

    it('elicits no ℝ⁶ weights and points to no target profile (CR-GC-862)', () => {
      const text = optimize();
      // CR-GC-853/862: die Gewichte sind zurueckgebaut; es gibt kein Zielprofil, auf das der Skill
      // verweisen koennte. Er erhebt die 6 Gewichte weiter NICHT selbst (keine parallelen Pfade).
      expect(text).not.toContain('se:target-profile');
      const dims = ['modifiability', 'faultTolerance', 'flowEfficiency', 'coherence', 'viability', 'scalability'];
      expect(dims.filter((d) => text.includes(d)).length, 'se:optimize must not re-elicit the ℝ⁶ weights').toBeLessThan(6);
    });
  });

  it('every edgeType a skill instructs is a declared TraceType', () => {
    const declared = new Set(TraceType.options as readonly string[]);
    const offenders: string[] = [];
    for (const f of skillFiles()) {
      const text = readFileSync(join(COMMANDS_DIR, f), 'utf8');
      for (const m of text.matchAll(/"edgeType"\s*:\s*"([a-zA-Z_]\w*)"/g)) {
        if (!declared.has(m[1])) offenders.push(`${m[1]} (in ${f})`);
      }
    }
    expect(offenders, 'a skill instructs an undeclared edge type').toEqual([]);
  });
});
