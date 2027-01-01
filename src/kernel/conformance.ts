/**
 * CodeFacts extractor + conformance-enriched readiness (CR-GC-253, supersedes
 * the CR-GC-206 rule-carrying shape).
 *
 * The RC resolution rules (RC-01 realRef, RC-02 testRefs) live in
 * `@sigloch/contracts/se` (conformance-rules.ts) — one rule base per onto set,
 * no rule definitions in executor codebases. This module is graphcode's
 * executor side only:
 *
 *   - `extractCodeFacts` : resolve every file referenced by a realRef/testRefs
 *     against `repoRoot` via the TypeScript compiler's own parser (declared
 *     symbols + it/test/describe case names). Deterministic, filesystem-reads
 *     only. Multi-language swap point for CR-GC-254 (ast-grep).
 *   - `conformanceEvaluation` : run the contracts RC rules over the facts, map
 *     them onto the harness RuleViolation shape and measure the import and call
 *     coverage.
 *
 * The call edges for RC-12/RC-13 come from `call-edges.ts` (CR-GC-846).
 *
 * Die ZUSAMMENFÜHRUNG beider Quellen (Graph-Regeln + RC) ist seit CR-GC-398 nicht
 * mehr hier, sondern in `evaluation.ts` — eine Auswertungsfläche, drei Projektionen.
 *
 * `typescript` is a runtime dependency of this path (moved from devDeps in
 * CR-GC-253): a governance harness that resolves code bindings parses code at
 * runtime by design.
 *
 * Out of scope (documented follow-up, CR-GC-256): cross-module import edges
 * (`importEdges` facts) — undocumented MOD→MOD relationships.
 *
 * @author andreas@siglochconsulting
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import ts from 'typescript';
import { z } from 'zod/v4';
import { SRC_EXTS, sourceLayout, resolveImport, type SourceLayout } from './source-roots.js';
import { extractCallFacts } from './call-edges.js';
import { extractModeMachines, ModeMachineCoverageSchema, type ModeMachineCoverage } from './mode-machines.js';
import {
  readRealRef,
  readTestRefs,
  evaluateConformanceRules,
  importCoverage,
  callCoverage,
  normalizeReqKinds,
  TEST_FILE_EXEMPTIONS_FILE,
  TestFileExemptionsSchema,
  type CallCoverage,
  type CodeFacts,
  type FileFacts,
  type ImportCoverage,
  type ImportEdge,
  type OntologyGraph,
} from '@sigloch/contracts/se';
import { RuleViolationsSchema, type RuleViolation } from '@sigloch/contracts/harness';
import { GraphSchema, type Graph } from '@sigloch/graph-api-core';

type CGraph = Pick<Graph, 'nodes' | 'edges'>;

/** Anfrage an `liveTestCases`: der Text einer Testdatei und ihr Name (CR-GC-1226). */
export const LiveTestCasesAnfrageSchema = z.object({ source: z.string(), fileName: z.string() });
type LiveTestCasesAnfrage = z.infer<typeof LiveTestCasesAnfrageSchema>;

/** Antwort von `liveTestCases`: die Namen der lebenden Testfaelle (CR-GC-1226). */
export const LiveTestCasesSchema = z.array(z.string());

/**
 * CR-GC-1194: die lebenden Testfaelle einer Datei — `it`/`test` (auch `.only`/`.concurrent`), nicht `.skip`/`.todo`/
 * `xit`/`xtest`, nicht unter `describe.skip`/`xdescribe`/`describe.todo`. Die Quelle fuer RC-15 (FileFacts.liveTestCases)
 * UND fuer graph_test_ingest: eine Auslegung.
 * shortcut: it.each nicht erkannt, ITEM-2026-2093
 */
export function liveTestCases({ source, fileName }: LiveTestCasesAnfrage): z.infer<typeof LiveTestCasesSchema> {
  const sf = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true);
  const lebend = new Set<string>();
  const kopf = (callee: ts.Expression): { name: string; modus?: string } | undefined =>
    ts.isIdentifier(callee)
      ? { name: callee.text }
      : ts.isPropertyAccessExpression(callee) && ts.isIdentifier(callee.expression)
        ? { name: callee.expression.text, modus: callee.name.text }
        : undefined;
  const visit = (node: ts.Node, ausgeschaltet: boolean): void => {
    let aus = ausgeschaltet;
    if (ts.isCallExpression(node)) {
      const k = kopf(node.expression);
      if (k !== undefined) {
        if (k.name === 'xdescribe' || (k.name === 'describe' && (k.modus === 'skip' || k.modus === 'todo'))) aus = true;
        const frei = k.modus === undefined || k.modus === 'only' || k.modus === 'concurrent';
        if (!aus && k.name !== 'xit' && k.name !== 'xtest' && (k.name === 'it' || k.name === 'test') && frei && node.arguments.length > 0) {
          const arg = node.arguments[0];
          lebend.add(ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg) ? arg.text : arg.getText(sf));
        }
      }
    }
    ts.forEachChild(node, (c) => visit(c, aus));
  };
  visit(sf, false);
  return [...lebend];
}

type ParsedFacts = Omit<FileFacts, 'exists'>;

/** Je Datei der zuletzt gelesene Text und seine Fakten. */
const lastParsed = new Map<string, { source: string; facts: ParsedFacts }>();

/**
 * Die Fakten einer Datei. Gleicher Text, gleiche Fakten: zerlegt wird nur nach einer Änderung, sonst zerlegte jede
 * volle Auswertung jede gebundene Datei neu. Verglichen wird der Text selbst, nicht der Zeitstempel. Der Aufrufer
 * bekommt eine Kopie.
 */
function parseFileFacts(source: string, fileName: string): ParsedFacts {
  let entry = lastParsed.get(fileName);
  if (entry?.source !== source) {
    entry = { source, facts: { ...parseSource(source, fileName), liveTestCases: liveTestCases({ source, fileName }) } };
    lastParsed.set(fileName, entry);
  }
  return structuredClone(entry.facts);
}

/** Every declared symbol name in a source file — the compiler's own parser. */
function parseSource(source: string, fileName: string): Omit<ParsedFacts, 'liveTestCases'> {
  const sf = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true);
  const declaredSymbols = new Set<string>();
  const testCases = new Set<string>();
  const importedSymbols = new Set<string>(); // exported names imported here (CR-211, RC-04)
  const parsedSymbols = new Set<string>(); // X in X.parse(/X.safeParse( (CR-211, RC-04)
  const zodConsts = new Set<string>(); // every const whose value is a Zod schema (CR-GC-640)
  const zodSymbols = new Set<string>(); // … of those, the exported ones — RC-08 (CR-SM-358)
  const add = (n: ts.Node | undefined): void => {
    if (n && ts.isIdentifier(n)) declaredSymbols.add(n.text);
  };
  const visit = (node: ts.Node): void => {
    if (
      ts.isFunctionDeclaration(node) ||
      ts.isClassDeclaration(node) ||
      ts.isInterfaceDeclaration(node) ||
      ts.isTypeAliasDeclaration(node) ||
      ts.isEnumDeclaration(node) ||
      ts.isMethodDeclaration(node) ||
      ts.isPropertyDeclaration(node) ||
      ts.isGetAccessorDeclaration(node) ||
      ts.isSetAccessorDeclaration(node)
    ) {
      add(node.name);
    }
    if (ts.isVariableDeclaration(node)) add(node.name);
    // import { X } / { X as Y } / default / * as ns — record the EXPORTED name (X),
    // which is what a SCHEMA's realRef.symbol names (RC-04 usage check).
    if (ts.isImportDeclaration(node) && node.importClause) {
      const clause = node.importClause;
      if (clause.name) importedSymbols.add(clause.name.text); // default import
      if (clause.namedBindings) {
        if (ts.isNamespaceImport(clause.namedBindings)) {
          importedSymbols.add(clause.namedBindings.name.text);
        } else {
          for (const spec of clause.namedBindings.elements) {
            importedSymbols.add((spec.propertyName ?? spec.name).text);
          }
        }
      }
    }
    // X.parse( / X.safeParse( — the schema symbol X is actually used to validate.
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ts.isIdentifier(node.expression.expression) &&
      (node.expression.name.text === 'parse' || node.expression.name.text === 'safeParse')
    ) {
      parsedSymbols.add(node.expression.expression.text);
    }
    // it('name', …) / test / describe — also matched behind .skip/.only/.each.
    if (ts.isCallExpression(node) && node.arguments.length > 0) {
      const callee = node.expression;
      const calleeName = ts.isIdentifier(callee)
        ? callee.text
        : ts.isPropertyAccessExpression(callee) && ts.isIdentifier(callee.expression)
          ? callee.expression.text
          : undefined;
      const arg = node.arguments[0];
      if (
        (calleeName === 'it' || calleeName === 'test' || calleeName === 'describe') &&
        (ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg))
      ) {
        testCases.add(arg.text);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  // Top-level consts in source order: `z.…` is a Zod schema, and so is anything built on a
  // Zod const declared earlier in this file (`Base.extend(…)`, `Base.pick(…)`).
  for (const stmt of sf.statements) {
    if (!ts.isVariableStatement(stmt)) continue;
    const exported = stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) === true;
    for (const decl of stmt.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name) || decl.initializer === undefined) continue;
      const root = chainRoot(decl.initializer);
      if (root !== 'z' && !(root !== undefined && zodConsts.has(root))) continue;
      zodConsts.add(decl.name.text);
      if (exported) zodSymbols.add(decl.name.text);
    }
  }
  return {
    declaredSymbols: [...declaredSymbols],
    testCases: [...testCases],
    importedSymbols: [...importedSymbols],
    parsedSymbols: [...parsedSymbols],
    zodSymbols: [...zodSymbols],
    wrappedSymbols: wrappedSymbolsOf(sf, parsedSymbols, new Set([...declaredSymbols, ...importedSymbols])),
  };
}

/**
 * CR-GC-1006 (Vertrag CR-SM-449): die Symbole, die in einem Schema stehen, das diese Datei parst.
 * Für jedes geparste `W`, das hier als `const W = <Initializer>` deklariert ist: alle Bezeichner im
 * Initializer, die in der Datei deklariert oder importiert sind, über lokal deklarierte `const`
 * transitiv. `W` selbst steht nicht darin. Der Name hinter einem Punkt und der Schlüssel eines
 * Objektliterals sind keine Verweise.
 */
function wrappedSymbolsOf(sf: ts.SourceFile, parsed: ReadonlySet<string>, known: ReadonlySet<string>): string[] {
  const initializers = new Map<string, ts.Expression>();
  const collect = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer !== undefined) {
      initializers.set(node.name.text, node.initializer);
    }
    ts.forEachChild(node, collect);
  };
  collect(sf);

  const wrapped = new Set<string>();
  for (const root of parsed) {
    const start = initializers.get(root);
    if (start === undefined) continue;
    const seen = new Set<string>([root]);
    const walk = (expr: ts.Node): void => {
      const visit = (node: ts.Node): void => {
        const parent = node.parent;
        const isName =
          (ts.isPropertyAccessExpression(parent) && parent.name === node) ||
          (ts.isPropertyAssignment(parent) && parent.name === node);
        if (ts.isIdentifier(node) && !isName && node.text !== root && known.has(node.text)) {
          wrapped.add(node.text);
          const next = initializers.get(node.text);
          if (next !== undefined && !seen.has(node.text)) {
            seen.add(node.text);
            walk(next);
          }
        }
        ts.forEachChild(node, visit);
      };
      visit(expr);
    };
    walk(start);
  }
  return [...wrapped];
}

/** The identifier a call/member chain starts from: `z.object({…}).strict()` → `z`. */
function chainRoot(expr: ts.Expression): string | undefined {
  let e: ts.Expression = expr;
  for (;;) {
    if (ts.isCallExpression(e) || ts.isPropertyAccessExpression(e) || ts.isParenthesizedExpression(e) ||
        ts.isAsExpression(e) || ts.isSatisfiesExpression(e) || ts.isNonNullExpression(e)) {
      e = e.expression;
      continue;
    }
    return ts.isIdentifier(e) ? e.text : undefined;
  }
}

/** Anfrage an `extractCodeFacts`: der Graph und die Repo-Wurzel, gegen die seine Bindungen aufgeloest werden (CR-GC-1226). */
export const ExtractCodeFactsAnfrageSchema = z.object({ graph: GraphSchema, repoRoot: z.string() });
type ExtractCodeFactsAnfrage = z.infer<typeof ExtractCodeFactsAnfrageSchema>;

/**
 * Extract CodeFacts for every file referenced by a realRef/testRefs in `graph`,
 * resolved against `repoRoot`. Guarantees an entry per referenced file — the
 * RC rules treat an absent key as an extractor gap (loud, not silently green).
 *
 * CR-GC-640: additionally EVERY source file under `src/`, and then `fileScope: 'all'`.
 * RC-09 asks who ELSE parses a contract; the answer lives exactly in the files no binding
 * points at (bootstrap.ts in CR-GC-627). Without `src/` the scan stays at the referenced
 * files and says so (`referenced`) — RC-09 then stays silent instead of reporting what it
 * never looked at.
 */
export function extractCodeFacts({ graph, repoRoot }: ExtractCodeFactsAnfrage): CodeFacts {
  return collectFacts(graph, repoRoot).facts;
}

// ITEM-2026-948: the import graph is the architecture between modules. A test file next to the
// code and a non-code target (`import './x.css'`) are no module's endpoint — counted, they land
// in `importCoverage.unassigned` where no model edit can fix them. Only the edges are narrowed:
// the file scan keeps the test files, RC-02 resolves testRefs against them; RC-14 lists them.
const TEST_FILE = /\.(test|spec)\.[^/]+$/;

// CR-GC-1067: every test file under `tests/` and the source roots, for RC-14. `undefined` = nowhere to look.
function extractTestFiles(repoRoot: string, layout: SourceLayout): string[] | undefined {
  const testsDir = join(repoRoot, 'tests');
  const roots = [...(existsSync(testsDir) ? [testsDir] : []), ...layout.roots];
  if (roots.length === 0) return undefined;
  const found = roots.flatMap(walkSourceFiles).filter((abs) => TEST_FILE.test(abs)).map((abs) => relative(repoRoot, abs));
  return [...new Set(found)].sort();
}

// CR-GC-1067: the exemption list of RC-14. Missing file = no field; broken file = error naming path and reason.
function readTestFileExemptions(repoRoot: string): Record<string, string> | undefined {
  const path = join(repoRoot, TEST_FILE_EXEMPTIONS_FILE);
  if (!existsSync(path)) return undefined;
  try {
    return TestFileExemptionsSchema.parse(JSON.parse(readFileSync(path, 'utf8')));
  } catch (err) {
    throw new Error(`${TEST_FILE_EXEMPTIONS_FILE} is invalid (${path}): ${err instanceof Error ? err.message : String(err)}`);
  }
}

/** Facts und die Reichweite des Modus-Lieferanten aus EINEM Lauf (CR-GC-1090). */
function collectFacts(graph: CGraph, repoRoot: string): { facts: CodeFacts; modeCoverage: ModeMachineCoverage } {
  const referenced = new Set<string>();
  for (const node of graph.nodes) {
    // CR-228: ONE realization binding for every type — a FUNC's code symbol, a
    // SCHEMA's Zod export and a physical MOD's CAD artefact are all `realRef`
    // now, so the formerly separate codeRef/schemaRef scans collapse into one.
    const real = readRealRef(node.attributes);
    if (real.state === 'bound') referenced.add(real.value.file);
    // CR-GC-338: `testRefs` ist eine Liste (CR-SM-231) — JEDE gebundene Datei zaehlt,
    // sonst prueft RC-02 nur die erste und der Rest ist stillschweigend unbelegt.
    const tests = readTestRefs(node.attributes);
    if (tests.state === 'bound') for (const t of tests.value) referenced.add(t.file);
  }
  const files: Record<string, FileFacts> = {};
  for (const rel of referenced) {
    const abs = join(repoRoot, rel);
    if (!existsSync(abs)) {
      files[rel] = { exists: false, declaredSymbols: [], testCases: [], importedSymbols: [], parsedSymbols: [] };
      continue;
    }
    files[rel] = { exists: true, ...parseFileFacts(readFileSync(abs, 'utf8'), abs) };
  }
  // CR-GC-683: the roots are `src/` AND the `src/` of every workspace package — a monorepo
  // has no top-level `src/`, and its scan used to stop at the referenced files.
  const layout = sourceLayout(repoRoot);
  const scanned = layout.roots.length > 0;
  for (const root of layout.roots) {
    for (const abs of walkSourceFiles(root)) {
      const rel = relative(repoRoot, abs);
      if (files[rel] === undefined) files[rel] = { exists: true, ...parseFileFacts(readFileSync(abs, 'utf8'), abs) };
    }
  }
  const modes = extractModeMachines({ graph, repoRoot, files: Object.keys(files) });
  const facts: CodeFacts = {
    files,
    fileScope: scanned ? 'all' : 'referenced',
    importEdges: extractImportEdges(repoRoot, layout),
    declaredDependencies: extractDeclaredDependencies(repoRoot),
    crFiles: extractCrFiles(repoRoot),
    ...extractCallFacts(repoRoot),
    modeMachines: modes.machines,
    testFiles: extractTestFiles(repoRoot, layout),
    testFileExemptions: readTestFileExemptions(repoRoot),
  };
  return { facts, modeCoverage: modes.coverage };
}

// ---------------------------------------------------------------------------
// CR-SM-329: CR id → the directory its file lives in, the input of RC-07. The id is the
// file-name prefix up to the first number (`CR-GC-533-…md` → `CR-GC-533`, `BOK-CR-057-…`,
// `CR-DRAFT-GC-466-…`); files without one (LEDGER.md) are not CRs. `undefined` = no
// `docs/cr/` at all — never looked, which RC-07 reads as silence, not as "no CRs".
// ---------------------------------------------------------------------------
const CR_FILE_ID = /^(.+?-\d+)(?:-.*)?\.md$/;

export function extractCrFiles(repoRoot: string): Record<string, 'open' | 'done'> | undefined {
  const dirs = (['open', 'done'] as const).filter((d) => existsSync(join(repoRoot, 'docs', 'cr', d)));
  if (dirs.length === 0) return undefined;
  const crFiles: Record<string, 'open' | 'done'> = {};
  for (const dir of dirs) {
    for (const name of readdirSync(join(repoRoot, 'docs', 'cr', dir)).sort()) {
      const id = CR_FILE_ID.exec(name)?.[1];
      if (id) crFiles[id] = dir;
    }
  }
  return crFiles;
}

// ---------------------------------------------------------------------------
// CR-SM-262: die Paketnamen, von denen dieses Repo abhaengt — der Eingang fuer RC-06.
//
// RC-01..03 ueberspringen `external === true`, weil der Pfad eines fremden Pakets hier nicht
// aufloesbar ist. Der PAKETNAME ist es: eine `realRef` der Form `packages/<name>/…` behauptet
// ein Workspace-Paket, und `@sigloch/<name>` muss dann in den dependencies stehen. Ohne diese
// Liste ist RC-06 dauerhaft stumm (so steht es in `CodeFactsSchema`), die Regel haengt also
// vollstaendig an dieser Funktion.
//
// `undefined` heisst "nicht nachgesehen" und schaltet die Regel ab — genau dann, wenn keine
// lesbare package.json da ist. Eine leere Liste waere die andere Aussage ("deklariert nichts")
// und wuerde jede externe Bindung auf einmal melden; die beiden duerfen nicht verschmelzen.
// ---------------------------------------------------------------------------
function extractDeclaredDependencies(repoRoot: string): string[] | undefined {
  const pkgPath = join(repoRoot, 'package.json');
  if (!existsSync(pkgPath)) return undefined;
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    return [...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})];
  } catch {
    return undefined; // unlesbar = nicht nachgesehen, nicht "deklariert nichts"
  }
}

// ---------------------------------------------------------------------------
// CR-212: file-level import graph of the repo's `src` tree, for RC-11 and `importCoverage`. TS parser
// (not dependency-cruiser — a heavyweight runtime dep is unjustified for one warn
// rule, per the CR's Build-vs-Buy gate). JS/TS only, deterministic, no LSP: walk
// every source root, read each ImportDeclaration / re-export specifier, resolve it
// to a real source file (repo-relative). Relative specifiers and — CR-GC-683 —
// bare specifiers naming a WORKSPACE package resolve; every other bare specifier is
// node_modules and skipped — it maps to no MOD and produces no findings.
// ---------------------------------------------------------------------------
function walkSourceFiles(root: string): string[] {
  const out: string[] = [];
  const visit = (dir: string): void => {
    let entries: import('node:fs').Dirent[];
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name === 'node_modules' || e.name === 'dist' || e.name.startsWith('.')) continue;
      const abs = join(dir, e.name);
      if (e.isDirectory()) visit(abs);
      else if (SRC_EXTS.some((x) => e.name.endsWith(x)) && !/\.d\.ts$/.test(e.name)) out.push(abs);
    }
  };
  visit(root);
  return out;
}

export function extractImportEdges(repoRoot: string, layout: SourceLayout = sourceLayout(repoRoot)): ImportEdge[] {
  const seen = new Set<string>();
  const edges: ImportEdge[] = [];
  for (const abs of layout.roots.flatMap(walkSourceFiles)) {
    if (TEST_FILE.test(abs)) continue;
    let source: string;
    try {
      source = readFileSync(abs, 'utf8');
    } catch {
      continue;
    }
    const sf = ts.createSourceFile(abs, source, ts.ScriptTarget.Latest, true);
    const from = relative(repoRoot, abs);
    for (const stmt of sf.statements) {
      // import ... from '...'  |  export ... from '...'  (re-export)
      const spec =
        (ts.isImportDeclaration(stmt) || ts.isExportDeclaration(stmt)) &&
        stmt.moduleSpecifier &&
        ts.isStringLiteral(stmt.moduleSpecifier)
          ? stmt.moduleSpecifier.text
          : undefined;
      if (!spec) continue;
      const to = resolveImport(abs, spec, layout, repoRoot);
      if (!to || to === from || !SRC_EXTS.some((x) => to.endsWith(x))) continue;
      const key = `${from}\u0000${to}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ from, to });
    }
  }
  return edges;
}

/**
 * Map the core graph onto the contracts OntologyGraph shape the rules expect.
 *
 * Exported since CR-GC-303: this is the ONE mapper for every rule-evaluation input.
 * The steering/generate path used to build its OntologyGraph via
 * `JSON.parse(exportGraphJson(graph))` instead — and `exportGraphJson` flattens
 * `node.attributes` onto the element (the committed SSOT/Format-E convention since
 * CR-216/228). Contracts rules read `element.attributes?.x`, so every
 * attribute-reading rule (R-19 testRefs, R-20 realRef/codeRef, VR-01 testResult,
 * SC-04, AF-01..05 analysisFreshness) was permanently blind in that path.
 *
 * Fix direction matters: the export encoding stays exactly as it is (it is a
 * committed on-disk convention with round-trip consumers). What was wrong is using
 * the *export* encoding as *rule-eval* input. One mapper, no serialization detour.
 *
 * BOTH shapes must be served, because `OntologyElement` is not a flat bag NOR a
 * pure nested one: it declares TYPED TOP-LEVEL fields (`kinds`, `asil`, `method`)
 * next to the free-form `attributes` record, and the rules read whichever the
 * schema declares. `kinds` is read top-level (the kinds-reading rules: `e.kinds?.includes(…)`),
 * `testRefs`/`realRef`/`analysisFreshness` are read out of `attributes`. graphcode
 * stores all of them in one `node.attributes` bag, so the mapper must LIFT the
 * typed ones out while keeping the bag intact. Mapping only one way blinds the
 * other half of the catalog — that was the actual defect behind CR-GC-299/303,
 * and it also silently disabled the kinds-reading rules on the conformance path (then UC-05/06,
 * gestrichen mit CR-SM-357).
 *
 * NOTE: `attributes` is passed by REFERENCE, not cloned — callers must treat the
 * result as read-only (both call sites only evaluate rules over it).
 *
 * CANONICAL ORDER (CR-GC-340): elements come out sorted by id, traces by
 * source/type/target. Row order is not part of a graph, but three consumers read it
 * as if it were, all measured on the steering fixture:
 *   - `metrics()`'s community detection returns a different partition for a permuted
 *     element list, so the ℝ⁶ `modifiability` component moved (2.383 vs 2.461) while
 *     the graph stood still;
 *   - `suggestEdits` scored the SAME candidate 0.263 in one order and 0.000 in
 *     another — two consecutive `graph_suggest` calls disagreed, against that tool's
 *     own "read-only, deterministisch" contract;
 *   - equally-scored suggestions came back in a different rank per call.
 * The store gives no order guarantee (three consecutive `loadGraph()` calls on an
 * untouched store return three different sequences), so pinning it has to happen on
 * the consumer side. Here is the only place that reaches every derived number, which
 * is why it belongs here and not at each call site.
 */
export function toOntologyGraph(graph: CGraph): OntologyGraph {
  type OElement = OntologyGraph['elements'][number];
  // Newline separator: it cannot occur in a uid or an edge type, so two distinct
  // traces can never collapse onto one sort key.
  const traceKey = (e: CGraph['edges'][number]): string => [e.sourceId, e.edgeType, e.targetId].join('\n');
  const nodes = [...graph.nodes].sort((a, b) => a.uid.localeCompare(b.uid));
  const edges = [...graph.edges].sort((a, b) => traceKey(a).localeCompare(traceKey(b)));
  return {
    elements: nodes.map((n) => ({
      id: n.uid,
      type: n.type as OElement['type'],
      name: n.name,
      description: n.description ?? '',
      status: (n.attributes?.status as OElement['status']) ?? 'draft',
      created_at: (n.attributes?.created_at as string) ?? '',
      // Typed OntologyElement columns, lifted out of the bag (see doc comment).
      // Left `undefined` when absent — the schema marks all three optional.
      // CR-GC-646: NORMALISIERT wie die Familienprojektion (graph-api-core projectToOntologyGraph,
      // CR-SM-332), nicht gecastet. Der Cast liess einen Alt-String `'functional'` bis zu den Regeln
      // durch, wo `kinds.includes(x)` still zur Teilstring-Suche wurde. Ein unbekannter Wert
      // ueberlebt die Normalisierung und faellt an der Snapshot-Pruefung auf — sichtbar, nicht geheilt.
      kinds: n.attributes?.kinds == null ? undefined : (normalizeReqKinds(n.attributes.kinds) as OElement['kinds']),
      // CR-SM-294: `asil` ist als typisierte Spalte ENTFALLEN — sein einziger Leser war R-03,
      // und ueber 19 Familiengraphen trug kein einziges MOD das Feld. Ein Graph, der es noch
      // traegt, behaelt es im freien `attributes`-Sack unten; es ist nur kein Ontologiefeld mehr.
      method: n.attributes?.method as OElement['method'],
      attributes: n.attributes,
    })),
    // CR-211: RC-04 walks io + relation traces (FUNC ─io→ FLOW ─relation→ SCHEMA),
    // so the edges must be mapped, not dropped.
    traces: edges.map((e) => ({
      source: e.sourceId,
      target: e.targetId,
      type: e.edgeType as OntologyGraph['traces'][number]['type'],
      label: (e.attributes?.label as string) ?? undefined,
      weight: 1,
      created_at: '',
    })),
  };
}

/** Minimal harness duck-type — avoids importing the class (no circular dep). */
export interface ConformanceHarness {
  evaluateRules(): RuleViolation[];
  getGraph(): CGraph;
  getRepoRoot(): string;
}

/** Die Reichweite des Import-Graphen (CR-GC-429 §2): Endpunkte, davon zugeordnete, und die Namen der übrigen. */
export const ImportCoverageSchema = z.object({
  endpoints: z.number(),
  assigned: z.number(),
  unassigned: z.array(z.string()),
});

/** Die Reichweite von RC-12 (CR-GC-846), die Fluss-Paare je Grund, und die Aufrufe ohne FLOW (RC-13). */
export const CallCoverageSchema = z.object({
  checked: z.number(),
  unbound: z.number(),
  outOfScope: z.number(),
  async: z.number(),
  syncUnknown: z.number(),
  anchored: z.number(),
  /** Aufrufkanten zwischen zwei verankerten FUNCs, zwischen denen kein FLOW steht. */
  callsWithoutFlowAnchored: z.number(),
  /** Aufrufkanten aus Code ohne verankerte FUNC direkt in eine verankerte FUNC. */
  callsWithoutFlowUnanchored: z.number(),
});

/** SCHEMA-konformanz-anfrage: der Stand, der gegen den Code geprueft wird, und das Repo dazu (CR-GC-1251). */
export const KonformanzAnfrageSchema = z.object({ graph: GraphSchema, repoRoot: z.string().min(1) });

/** SCHEMA-konformanz-antwort: Befunde und Abdeckungen einer Erhebung. */
export const KonformanzAntwortSchema = z.object({
  violations: RuleViolationsSchema,
  importCoverage: ImportCoverageSchema,
  callCoverage: CallCoverageSchema,
  modeCoverage: ModeMachineCoverageSchema,
});

/** Das Ergebnis EINER Konformanz-Erhebung: Befunde + die Abdeckungs-MESSUNG. */
export interface ConformanceEvaluation {
  violations: RuleViolation[];
  /**
   * Wie viel des Import-Graphen die RC-Auflösung überhaupt ansehen konnte
   * (CR-GC-429 §2 / CR-SM-268 Teil 2). Eine Messung über den Lauf, kein Befund —
   * derselbe `buildModResolver` wie RC-11, aus DENSELBEN facts, nie eine zweite
   * Extraktion.
   */
  importCoverage: ImportCoverage;
  /** Wie viele Fluss-Paare RC-12 beurteilen konnte, je Grund (CR-GC-846). Aus denselben facts. */
  callCoverage: CallCoverage;
  /** Wie viele Modus-Automaten MA-01..MA-04 beurteilen konnten, und was nicht lesbar war (CR-GC-1090). */
  modeCoverage: ModeMachineCoverage;
}

/**
 * DIE Konformanz-Erhebung: Regeln + Abdeckung aus EINEM (graph, facts)-Paar.
 */
export function conformanceEvaluation({ graph, repoRoot }: z.infer<typeof KonformanzAnfrageSchema>): ConformanceEvaluation {
  const { facts, modeCoverage } = collectFacts(graph, repoRoot);
  const onto = toOntologyGraph(graph);
  return {
    violations: evaluateConformanceRules(onto, facts).map((v) => ({
      ruleId: v.rule_id,
      severity: v.severity,
      elementId: v.element_id,
      message: v.message,
      fixHint: v.fix_hint,
      context: v.context,
    })),
    importCoverage: importCoverage(onto, facts),
    callCoverage: callCoverage(onto, facts),
    modeCoverage,
  };
}

// Die Zusammenfuehrung beider Quellen lebt in `evaluation.ts` (CR-GC-398), seit CR-GC-489 als
// `readinessOf(evaluateAll(h))` ohne benannten Wrapper:
// die Zusammenführung beider Quellen ist ab jetzt EINE Fläche, und die lebt dort.
// Dieses Modul liefert nur noch die Konformanz-QUELLE (`conformanceEvaluation`),
// nie eine zweite Gesamtauswertung.
