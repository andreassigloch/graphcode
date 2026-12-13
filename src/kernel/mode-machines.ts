/**
 * Lieferant `CodeFacts.modeMachines` (CR-GC-1090) — liest Modus-Automaten aus dem Vertrag der Realisierung.
 *
 * Ein Modus-Automat steht im Code als Aufzählung der Modi (an ihr hängt ein SCHEMA per `realRef`) und daneben
 * im selben Vertrag als Übergangstabelle `ModeTable`, die ihre Aufzählung im Feld `mode` nennt (contracts
 * 12.21.0, Grammatik-Review CR-SM-483). Das Modell hält keine Kopie der Tabelle (CR-GC-1076 E6): die Regeln
 * MA-01..MA-04 urteilen über das, was dieser Lieferant aus dem Code liest.
 *
 * Der Adapter wird nach `realRef.lang` gewählt. Fehlt `lang`, entscheidet die Dateiendung. Heute gibt es den
 * Adapter `ts`; ein anderer Sprachstand (z. B. `rust`) bekommt einen eigenen Adapter mit derselben Ausgabe.
 * Was kein Adapter lesen kann, steht in `ModeMachineCoverage` — nie ein stilles „0 Befunde".
 *
 * @author andreas@siglochconsulting
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { z } from 'zod/v4';
import {
  readRealRef,
  ModeTableSchema,
  ModeMachineFactSchema,
  CODE_CONFORMANCE_RULES,
  OntologyGraph,
  type ModeMachineFact,
  type ModeTable,
} from '@sigloch/contracts/se';
import { GraphSchema } from '@sigloch/graph-api-core';

/** Die Reichweite des Lieferanten — das Geschwister von `importCoverage`/`callCoverage`. */
export const ModeMachineCoverageSchema = z.object({
  /** Die SCHEMA (uids), deren Automaten MA-01..MA-04 beurteilt haben — dort liefert `graph_get_node` den Automaten. */
  schemas: z.array(z.string()),
  /** Tabellen oder Aufzählungen, die gefunden, aber nicht lesbar waren — `datei#symbol: grund`. */
  unreadable: z.array(z.string()),
  /** Tabellen, deren `mode` kein SCHEMA per `realRef` bindet — `datei#mode`. Hinweis, kein Befund. */
  withoutSchema: z.array(z.string()),
  /** SCHEMA-Bindungen je Sprache ohne Adapter — diese Verträge sind nicht geprüft. */
  unknownLang: z.record(z.string(), z.number()),
});
export type ModeMachineCoverage = z.infer<typeof ModeMachineCoverageSchema>;

export const ModeMachineExtractionSchema = z.object({
  machines: z.array(ModeMachineFactSchema),
  coverage: ModeMachineCoverageSchema,
});
export type ModeMachineExtraction = z.infer<typeof ModeMachineExtractionSchema>;

/** Was ein Sprach-Adapter aus EINER Datei liest. */
interface FileModes {
  /** Die Übergangstabellen der Datei: gelesen oder mit Grund unlesbar. */
  tables: { name: string; table?: ModeTable; error?: string }[];
  /** Die Modi einer Aufzählung, oder `undefined`, wenn das Symbol keine lesbare Aufzählung ist. */
  modesOf(symbol: string): string[] | undefined;
}
type Adapter = (source: string, fileName: string) => FileModes;

const TS_EXT = /\.(ts|tsx|mts|cts)$/;

/** `lang` aus der Bindung; fehlt es, die Dateiendung. */
function langOf(file: string, lang: string | undefined): string {
  if (lang) return lang;
  return TS_EXT.test(file) ? 'ts' : (file.split('.').pop() ?? '');
}

// ---------------------------------------------------------------------------
// Adapter `ts`
// ---------------------------------------------------------------------------

/** Klammern, `as`, `satisfies` und `!` abstreifen. */
function unwrap(e: ts.Expression): ts.Expression {
  while (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isSatisfiesExpression(e) || ts.isNonNullExpression(e)) {
    e = e.expression;
  }
  return e;
}

/** Ein Literal-Ausdruck als JSON-Wert; alles andere (Bezeichner, Aufruf, Spread) ist nicht lesbar. */
function literal(e: ts.Expression): { ok: true; value: unknown } | { ok: false; at: string } {
  e = unwrap(e);
  if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) return { ok: true, value: e.text };
  if (ts.isNumericLiteral(e)) return { ok: true, value: Number(e.text) };
  if (ts.isPrefixUnaryExpression(e) && e.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(e.operand)) {
    return { ok: true, value: -Number(e.operand.text) };
  }
  if (e.kind === ts.SyntaxKind.TrueKeyword) return { ok: true, value: true };
  if (e.kind === ts.SyntaxKind.FalseKeyword) return { ok: true, value: false };
  if (e.kind === ts.SyntaxKind.NullKeyword) return { ok: true, value: null };
  if (ts.isArrayLiteralExpression(e)) {
    const out: unknown[] = [];
    for (const el of e.elements) {
      const r = literal(el);
      if (!r.ok) return r;
      out.push(r.value);
    }
    return { ok: true, value: out };
  }
  if (ts.isObjectLiteralExpression(e)) {
    const out: Record<string, unknown> = {};
    for (const p of e.properties) {
      if (!ts.isPropertyAssignment(p) || !(ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))) {
        return { ok: false, at: p.getText() };
      }
      const r = literal(p.initializer);
      if (!r.ok) return r;
      out[p.name.text] = r.value;
    }
    return { ok: true, value: out };
  }
  return { ok: false, at: e.getText() };
}

/** Ist das ein Objektliteral mit `kind: 'ModeTable'` — direkt oder als Argument von `X.parse(…)`? */
function tableLiteral(init: ts.Expression): ts.ObjectLiteralExpression | undefined {
  let e = unwrap(init);
  if (ts.isCallExpression(e) && e.arguments.length === 1) e = unwrap(e.arguments[0]);
  if (!ts.isObjectLiteralExpression(e)) return undefined;
  const kind = e.properties.find(
    (p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === 'kind',
  );
  if (!kind) return undefined;
  const k = unwrap(kind.initializer);
  return (ts.isStringLiteral(k) || ts.isNoSubstitutionTemplateLiteral(k)) && k.text === 'ModeTable' ? e : undefined;
}

const tsAdapter: Adapter = (source, fileName) => {
  const sf = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true);
  const consts = new Map<string, ts.Expression>();
  const types = new Map<string, ts.TypeNode>();
  const enums = new Map<string, ts.EnumDeclaration>();
  for (const stmt of sf.statements) {
    if (ts.isVariableStatement(stmt)) {
      for (const d of stmt.declarationList.declarations) {
        if (ts.isIdentifier(d.name) && d.initializer) consts.set(d.name.text, d.initializer);
      }
    } else if (ts.isTypeAliasDeclaration(stmt)) types.set(stmt.name.text, stmt.type);
    else if (ts.isEnumDeclaration(stmt)) enums.set(stmt.name.text, stmt);
  }

  const strings = (e: ts.Expression, seen: Set<string>): string[] | undefined => {
    e = unwrap(e);
    if (ts.isIdentifier(e)) {
      const next = consts.get(e.text);
      if (!next || seen.has(e.text)) return undefined;
      return strings(next, new Set([...seen, e.text]));
    }
    // z.enum([...]) / z.enum(X)
    if (ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression) && e.expression.name.text === 'enum' && e.arguments.length === 1) {
      return strings(e.arguments[0], seen);
    }
    const r = literal(e);
    return r.ok && Array.isArray(r.value) && r.value.every((v) => typeof v === 'string') ? (r.value as string[]) : undefined;
  };
  const typeStrings = (t: ts.TypeNode, seen: Set<string>): string[] | undefined => {
    if (ts.isParenthesizedTypeNode(t)) return typeStrings(t.type, seen);
    if (ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal)) return [t.literal.text];
    if (ts.isUnionTypeNode(t)) {
      const out: string[] = [];
      for (const m of t.types) {
        const s = typeStrings(m, seen);
        if (!s) return undefined;
        out.push(...s);
      }
      return out;
    }
    // (typeof X)[number] — die Werte des Arrays X
    if (ts.isIndexedAccessTypeNode(t) && t.indexType.kind === ts.SyntaxKind.NumberKeyword) {
      let obj = t.objectType;
      while (ts.isParenthesizedTypeNode(obj)) obj = obj.type;
      if (ts.isTypeQueryNode(obj) && ts.isIdentifier(obj.exprName)) return strings(obj.exprName, seen);
    }
    if (ts.isTypeReferenceNode(t) && ts.isIdentifier(t.typeName)) {
      const name = t.typeName.text;
      if (seen.has(name)) return undefined;
      const next = types.get(name);
      return next ? typeStrings(next, new Set([...seen, name])) : undefined;
    }
    return undefined;
  };

  const tables: FileModes['tables'] = [];
  for (const [name, init] of consts) {
    const obj = tableLiteral(init);
    if (!obj) continue;
    const r = literal(obj);
    if (!r.ok) {
      tables.push({ name, error: `not a literal: ${r.at.slice(0, 60)}` });
      continue;
    }
    const parsed = ModeTableSchema.safeParse(r.value);
    if (parsed.success) tables.push({ name, table: parsed.data });
    else tables.push({ name, error: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') });
  }

  return {
    tables,
    modesOf(symbol) {
      const c = consts.get(symbol);
      if (c) return strings(c, new Set([symbol]));
      const t = types.get(symbol);
      if (t) return typeStrings(t, new Set([symbol]));
      const en = enums.get(symbol);
      if (en) {
        return en.members.map((m) =>
          m.initializer && ts.isStringLiteral(m.initializer) ? m.initializer.text : m.name.getText(sf),
        );
      }
      return undefined;
    },
  };
};

const ADAPTERS: Record<string, Adapter> = { ts: tsAdapter };

// ---------------------------------------------------------------------------
// Lieferant
// ---------------------------------------------------------------------------

/** Anfrage von `extractModeMachines`: Graph, Repo-Wurzel und die repo-relativen Dateien, die die Konformanz ansieht. */
export const ExtractModeMachinesAnfrageSchema = z.object({
  graph: GraphSchema,
  repoRoot: z.string(),
  files: z.array(z.string()),
});

/**
 * Je SCHEMA, dessen `realRef` auf eine Aufzählung zeigt, zu der im selben Vertrag eine `ModeTable` steht:
 * ein `ModeMachineFact`. `files` sind die repo-relativen Dateien, die die Konformanz ohnehin ansieht — nur
 * dort wird nach Tabellen ohne SCHEMA gesucht.
 */
export function extractModeMachines({ graph, repoRoot, files }: z.infer<typeof ExtractModeMachinesAnfrageSchema>): ModeMachineExtraction {
  const coverage: ModeMachineCoverage = { schemas: [], unreadable: [], withoutSchema: [], unknownLang: {} };
  // SCHEMA-Bindungen je Datei und Symbol.
  const bound = new Map<string, Map<string, string[]>>();
  const fileLang = new Map<string, string>();
  for (const n of [...graph.nodes].sort((a, b) => a.uid.localeCompare(b.uid))) {
    if (n.type !== 'SCHEMA') continue;
    const r = readRealRef(n.attributes);
    if (r.state !== 'bound' || !r.value.symbol) continue;
    const lang = langOf(r.value.file, r.value.lang);
    if (!ADAPTERS[lang]) {
      coverage.unknownLang[lang] = (coverage.unknownLang[lang] ?? 0) + 1;
      continue;
    }
    fileLang.set(r.value.file, lang);
    const bySymbol = bound.get(r.value.file) ?? new Map<string, string[]>();
    bySymbol.set(r.value.symbol, [...(bySymbol.get(r.value.symbol) ?? []), n.uid]);
    bound.set(r.value.file, bySymbol);
  }
  // Kandidaten: jede gebundene Datei plus jede gesehene Quelldatei mit Adapter.
  for (const f of files) if (!fileLang.has(f) && ADAPTERS[langOf(f, undefined)]) fileLang.set(f, langOf(f, undefined));

  const machines: ModeMachineFact[] = [];
  for (const file of [...fileLang.keys()].sort()) {
    const abs = join(repoRoot, file);
    if (!existsSync(abs)) continue; // RC-03 meldet die fehlende Datei
    const source = readFileSync(abs, 'utf8');
    if (!source.includes('ModeTable')) continue;
    const read = ADAPTERS[fileLang.get(file)!](source, abs);
    const bySymbol = bound.get(file);
    for (const t of read.tables) {
      if (!t.table) {
        coverage.unreadable.push(`${file}#${t.name}: ${t.error}`);
        continue;
      }
      const schemas = bySymbol?.get(t.table.mode);
      if (!schemas) {
        coverage.withoutSchema.push(`${file}#${t.table.mode}`);
        continue;
      }
      const modes = read.modesOf(t.table.mode);
      if (!modes) {
        coverage.unreadable.push(`${file}#${t.table.mode}: no readable enumeration of modes`);
        continue;
      }
      for (const schema of schemas) machines.push({ schema, modes, table: t.table });
    }
  }
  coverage.schemas = machines.map((m) => m.schema);
  return { machines, coverage };
}

/** Ein Befund der Regeln MA-01..MA-04 an genau einem Automaten. */
export const ModeMachineFindingSchema = z.object({
  ruleId: z.string(),
  severity: z.string(),
  message: z.string(),
  fixHint: z.string().optional(),
});
export type ModeMachineFinding = z.infer<typeof ModeMachineFindingSchema>;

/** Was `graph_get_node` an einem SCHEMA mit Modus-Automat mitliefert (CR-GC-1091). */
export const ModeMachineOfSchema = z.object({
  modes: z.array(z.string()),
  table: ModeTableSchema,
  findings: z.array(ModeMachineFindingSchema),
});
export type ModeMachineOf = z.infer<typeof ModeMachineOfSchema>;

/** Anfrage von `modeMachineOf`: Graph, derselbe Graph in der Form der Regeln, Repo-Wurzel und uid des SCHEMA. */
export const ModeMachineOfAnfrageSchema = z.object({
  graph: GraphSchema,
  onto: OntologyGraph,
  repoRoot: z.string(),
  uid: z.string(),
});

/** Antwort von `modeMachineOf`: der Automat, oder nichts, wenn das SCHEMA keinen lesbaren bindet. */
export const ModeMachineOfAntwortSchema = z.optional(ModeMachineOfSchema);

const MA_RULES = CODE_CONFORMANCE_RULES.filter((r) => r.id.startsWith('MA-'));

/**
 * Der Automat an EINEM SCHEMA: derselbe Lieferant und dieselben Regeln MA-01..MA-04 wie die
 * Konformanz-Auswertung, nur über dieses SCHEMA. `undefined`, wenn das SCHEMA keinen lesbaren Automaten bindet.
 * `onto` ist derselbe Graph in der Form der Regeln: an ihm entscheidet der Katalog, ob die Regeln fällig sind
 * (`whenDue`, CR-SM-395) — genau wie in der vollen Auswertung.
 */
export function modeMachineOf({ graph, onto, repoRoot, uid }: z.infer<typeof ModeMachineOfAnfrageSchema>): z.infer<typeof ModeMachineOfAntwortSchema> {
  const node = graph.nodes.find((n) => n.uid === uid && n.type === 'SCHEMA');
  if (!node) return undefined;
  const { machines } = extractModeMachines({ graph: { nodes: [node], edges: [] }, repoRoot, files: [] });
  const m = machines[0];
  if (!m) return undefined;
  const facts = { files: {}, modeMachines: [m] };
  const findings = MA_RULES.flatMap((r) => r.evaluate(onto, facts)).map((v) => ({
    ruleId: v.rule_id,
    severity: v.severity,
    message: v.message,
    fixHint: v.fix_hint,
  }));
  return { modes: m.modes, table: m.table, findings };
}
