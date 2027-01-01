/**
 * typbindung.ts — je Blatt-FUNC eine Zeile Typbindung gegen Anfrage- und Antwort-SCHEMA (CR-GC-1026).
 *
 * Die Zeile bindet die Funktion des Codes an die Signatur, die das Modell beschreibt:
 * `export const _FUNC_x: (p1: z.infer<typeof Anfrage>) => (Antwort) | Promise<Antwort> = fn;`
 * Der Typprüfer meldet jede Abweichung. Keine Regel prüft das sonst (CR-GC-1024).
 *
 * Regeln (gemessen in CR-GC-1026, Lauf 5):
 * 1. Nur `io`-FLOW mit `sync`.
 * 2. Je FLOW zwischen f und Partner p: Ruft im Code genau eine Seite die andere (`rufe`, aus `funcCalls` in
 *    contracts, Bedeutung von RC-13), gilt das. Sonst das Glied mit dem kleineren Abstand vom Auslöser
 *    (`tiefen`, je Kette `ChainRoles.depth`), wenn alle Ketten mit beiden Gliedern einig sind. Sonst offen.
 *    Ruft p, gehört der FLOW zur Signatur von f; ruft f, ist er ein Aufruf von f. FLOW von oder an
 *    einen ACTOR gehören zur Signatur. Offen → der `realRef` am FLOW entscheidet: Er nennt das angesprochene
 *    Symbol, also gehört der FLOW zur Signatur der Funktion, in deren Datei es steht (CR-GC-1253).
 *    Ohne das → die FUNC ist nicht prüfbar.
 * 2a: Ein Steuerungskanal (`channelRank`) ohne eigenes Symbol am SCHEMA ist keine Signatur (CR-GC-1253).
 * 3. Parameter: je IN-FLOW der Signatur einer, gleiches SCHEMA = ein Parameter, Reihenfolge nach uid.
 *    3a: Je Operation eine Zeile (CR-GC-1253). Die Operation eines FLOW ist das Symbol seines `realRef` in der
 *    Datei der FUNC, ohne ihn das Symbol der FUNC. Tragen die IN-FLOW derselben Operation mehr als ein SCHEMA,
 *    nennen zwei Anfragen dasselbe Symbol: „mehrere Operationen“.
 *    3b: Eine Operation neben dem Symbol der FUNC wird so gebunden: exportiertes Symbol direkt; `return <symbol>;`
 *    → Rückgabe der Funktion; Methode einer Klasse → `InstanceType<typeof C>[…]`; sonst Glied der Rückgabe.
 * 4. Rückgabe: Vereinigung der SCHEMA der OUT-FLOW der Signatur, sonst `void`; verglichen mit `R | Promise<R>`.
 * 5. Typ eines SCHEMA: `z.infer<typeof <symbol>>` aus seinem `realRef`.
 * 7. Ein Symbol, das die Quelldatei als `export class` deklariert, wird über seinen Konstruktor gebunden:
 *    `new (p1: Anfrage) => Antwort` (ohne `Promise`, ein Konstruktor ist nicht asynchron) (CR-GC-1179).
 * 6. Ein Symbol, das seine Datei nicht exportiert, wird nicht gebunden; `<symbol>: MCPTool<` heißt MCP-Werkzeug.
 *    Ebenso eine exportierte Fabrik mit dem Rückgabetyp `MCPTool<…>`: Der Typ des Werkzeugs trägt die Bindung,
 *    die Signatur der Fabrik ist nur sein Einbau (CR-GC-1237).
 *
 * Rein: Graph, Aufrufe, Abstände und Quelltexte rein (`TypbindungEingabeSchema`), Text der
 * Bindungsdatei und Befunde raus (`TypbindungErgebnisSchema`).
 * Jede Abweichung ist sofort ein Typfehler; eine Ausnahmeliste gibt es nicht (CR-GC-1245).
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import { OntologyGraph, readFlowSync, readRealRef } from '@sigloch/contracts/se';

/** Wer ruft zwischen f und p: die uid des Aufrufers, oder null, wenn nichts entscheidet. */
export type Aufrufer = (f: string, p: string) => string | null;

/** Aufrufvertrag von `typbindungen` (CR-GC-1027). */
export const TypbindungEingabeSchema = z.strictObject({
  graph: OntologyGraph,
  /** Gerichtete Aufrufe zwischen FUNC aus dem Code (`funcCalls`). */
  rufe: z.array(z.strictObject({ from: z.string(), to: z.string() })),
  /** Je Wirkkette der Abstand jedes Glieds vom Auslöser (`ChainRoles.depth`). */
  tiefen: z.array(z.record(z.string(), z.number().int().min(0))),
  /** Text jeder `realRef`-Datei im Repo, die eine Kandidaten-FUNC nennt (Regel 6). */
  quellen: z.record(z.string(), z.string()),
  /** Pfad der Bindungsdatei relativ zum Repo, z. B. `tests/typbindung/bindungen.ts`. */
  ziel: z.string(),
});
export type TypbindungEingabe = z.input<typeof TypbindungEingabeSchema>;

/** Regel 2: Code vor Kette. */
export function aufruferAus(rufe: TypbindungEingabe['rufe'], tiefen: TypbindungEingabe['tiefen']): Aufrufer {
  const ruft = new Set(rufe.map((c) => `${c.from}|${c.to}`));
  return (f, p) => {
    const hin = ruft.has(`${f}|${p}`);
    const her = ruft.has(`${p}|${f}`);
    if (hin !== her) return hin ? f : p;
    const urteile = new Set(tiefen.filter((t) => f in t && p in t).map((t) => (t[f] === t[p] ? null : t[f] < t[p] ? f : p)));
    return urteile.size === 1 ? [...urteile][0] : null;
  };
}

export const TypbindungBefundSchema = z.strictObject({
  func: z.string(),
  klasse: z.enum(['gebunden', 'nicht prüfbar']),
  grund: z.string().optional(),
});
export type TypbindungBefund = z.infer<typeof TypbindungBefundSchema>;

export const TypbindungErgebnisSchema = z.strictObject({
  text: z.string(),
  befunde: z.array(TypbindungBefundSchema),
});
export type TypbindungErgebnis = z.infer<typeof TypbindungErgebnisSchema>;

interface Ref { file: string; symbol: string }

const ref = (attributes: unknown): Ref | null => {
  const r = readRealRef(attributes as Parameters<typeof readRealRef>[0]);
  return r.state === 'bound' && r.value.symbol ? { file: r.value.file, symbol: r.value.symbol } : null;
};

/** Importpfad eines `realRef` aus der Bindungsdatei heraus; Familienpakete über ihren Namen. */
function importPfad(file: string, ziel: string): string {
  const contracts = /^packages\/contracts\/src\/(.+)\/[^/]+\.ts$/.exec(file);
  if (contracts) return `@sigloch/contracts/${contracts[1]}`;
  const paket = /^packages\/([^/]+)\/src\/[^/]+\.ts$/.exec(file);
  if (paket) return `@sigloch/${paket[1]}`;
  const tiefe = ziel.split('/').length - 1;
  return `${'../'.repeat(tiefe)}${file.replace(/\.ts$/, '.js')}`;
}

const kennung = (uid: string): string => uid.replace(/\W/g, '_');
const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const exportiertIn = (text: string, symbol: string): boolean => {
  const sym = escape(symbol);
  return new RegExp(`export\\s+(async\\s+)?(function|const|let|class)\\s+${sym}\\b|export\\s*\\{[^}]*\\b${sym}\\b`).test(text);
};

export function typbindungen(eingabe: TypbindungEingabe): TypbindungErgebnis {
  const { graph, rufe, tiefen, quellen, ziel } = TypbindungEingabeSchema.parse(eingabe);
  const aufrufer = aufruferAus(rufe, tiefen);
  const byId = new Map(graph.elements.map((e) => [e.id, e]));
  const typeOf = (id: string): string | undefined => byId.get(id)?.type;
  const io = graph.traces.filter((t) => t.type === 'io');
  const istSync = (flow: string): boolean => {
    const s = readFlowSync(byId.get(flow)?.attributes as Parameters<typeof readFlowSync>[0]);
    return s.state === 'bound' && s.value === 'sync';
  };
  const schemaVon = (flow: string): string | null => {
    const s = graph.traces.filter((t) => t.source === flow && typeOf(t.target) === 'SCHEMA').map((t) => t.target);
    return s.length === 1 ? s[0] : null;
  };
  const block = new Set(graph.traces.filter((t) => t.type === 'compose' && typeOf(t.source) === 'FUNC' && typeOf(t.target) === 'FUNC').map((t) => t.source));
  // Ein Steuerungskanal (`channelRank`) fährt als Text auf einer anderen Antwort mit; ohne eigenes Symbol
  // an seinem SCHEMA ist er keine Signatur (CR-GC-573, CR-GC-1253).
  const faehrtMit = (flow: string): boolean => {
    const s = schemaVon(flow);
    return byId.get(flow)?.attributes?.['channelRank'] !== undefined && s !== null && !ref(byId.get(s)?.attributes);
  };
  const kandidaten = graph.elements
    .filter((e) => e.type === 'FUNC' && !block.has(e.id))
    .map((e) => ({ id: e.id, real: ref(e.attributes) }))
    .filter((k): k is { id: string; real: Ref } => k.real !== null && k.real.file.endsWith('.ts') && (k.real.file in quellen || k.real.file.startsWith('packages/')))
    .sort((a, b) => a.id.localeCompare(b.id));

  const imports = new Map<string, Set<string>>();
  const importiere = (pfad: string, symbol: string, alias: string): void => {
    if (!imports.has(pfad)) imports.set(pfad, new Set());
    imports.get(pfad)!.add(symbol === alias ? symbol : `${symbol} as ${alias}`);
  };
  const zeilen: string[] = [];
  const befunde: TypbindungBefund[] = [];
  const nichtPruefbar = (func: string, grund: string): void => {
    befunde.push({ func, klasse: 'nicht prüfbar', grund });
    zeilen.push(`// ${func}: nicht prüfbar — ${grund}`);
  };

  for (const { id: f, real } of kandidaten) {
    // Regel 6
    const text = quellen[real.file];
    const istKlasse = text !== undefined && new RegExp(`export\\s+(abstract\\s+)?class\\s+${escape(real.symbol)}\\b`).test(text);
    if (text !== undefined) {
      const sym = escape(real.symbol);
      const exportiert = exportiertIn(text, real.symbol);
      const fabrik = new RegExp(`export\\s+function\\s+${sym}\\s*\\([^)]*\\)\\s*:\\s*MCPTool<`).test(text);
      if (fabrik) {
        nichtPruefbar(f, 'MCP-Werkzeug, MCPTool<…> bindet den Typ');
        continue;
      }
      if (!exportiert) {
        nichtPruefbar(f, new RegExp(`\\b${sym}\\s*:\\s*MCPTool<`).test(text) ? 'MCP-Werkzeug, MCPTool<…> bindet den Typ' : 'nicht exportiert');
        continue;
      }
    }
    // Regel 1 und 2
    // Das Symbol, das ein FLOW in einer Datei anspricht (`realRef` am FLOW).
    const angesprochen = (flow: string): Ref | null => ref(byId.get(flow)?.attributes);
    const flows = io
      .filter((t) => t.source === f || t.target === f)
      .map((t) => ({ flow: t.source === f ? t.target : t.source, dir: t.source === f ? ('OUT' as const) : ('IN' as const) }))
      .filter((x) => typeOf(x.flow) === 'FLOW' && istSync(x.flow) && !faehrtMit(x.flow));
    const sig: typeof flows = [];
    const offen: string[] = [];
    for (const x of flows) {
      const partner = io.filter((t) => (x.dir === 'IN' ? t.target === x.flow : t.source === x.flow)).map((t) => (x.dir === 'IN' ? t.source : t.target)).filter((p) => p !== f);
      const funcs = partner.filter((p) => typeOf(p) === 'FUNC');
      if (funcs.length === 0) {
        if (partner.some((p) => typeOf(p) === 'ACTOR')) sig.push(x);
        else offen.push(`${x.flow} ohne Partner`);
        continue;
      }
      const rufer = new Set(funcs.map((p) => aufrufer(f, p)));
      if (rufer.size === 1 && rufer.has(f)) continue; // Aufruf von f
      if (![...rufer].some((r) => r === f || r === null)) { sig.push(x); continue; }
      const ziel_ = angesprochen(x.flow);
      const beimPartner = ziel_ !== null && funcs.some((p) => {
        const r = ref(byId.get(p)?.attributes);
        return r !== null && r.file === ziel_.file && (ziel_.file !== real.file || ziel_.symbol === r.symbol);
      });
      if (ziel_?.file === real.file && !beimPartner) sig.push(x);
      else if (!beimPartner) offen.push(x.flow); // beim Partner: Aufruf von f
    }
    if (offen.length) { nichtPruefbar(f, `Richtung offen: ${offen.sort().join(', ')}`); continue; }
    // Regel 3a
    const operationVon = (flow: string): string => {
      const r = angesprochen(flow);
      return r && r.file === real.file ? r.symbol : real.symbol;
    };
    const ohneSchema = sig.filter((x) => schemaVon(x.flow) === null || !ref(byId.get(schemaVon(x.flow)!)?.attributes)).map((x) => x.flow);
    const operationen = [...new Set(sig.map((x) => operationVon(x.flow)))].sort((a, b) => Number(b === real.symbol) - Number(a === real.symbol) || a.localeCompare(b));
    if (!operationen.length) operationen.push(real.symbol);
    const anfragen = (op: string) => sig.filter((x) => x.dir === 'IN' && operationVon(x.flow) === op);
    const doppelt = operationen
      .map((op) => [...new Set(anfragen(op).map((x) => schemaVon(x.flow) ?? x.flow))].sort())
      .find((schemas) => schemas.length > 1);
    if (doppelt) { nichtPruefbar(f, `mehrere Operationen: ${doppelt.join(', ')}`); continue; }
    if (ohneSchema.length) { nichtPruefbar(f, `SCHEMA ohne realRef: ${ohneSchema.sort().join(', ')}`); continue; }
    // Regel 3, 4, 5
    const typ = (flow: string): string => {
      const s = schemaVon(flow)!;
      const r = ref(byId.get(s)!.attributes)!;
      const alias = `${r.symbol}_${kennung(s)}`;
      importiere(importPfad(r.file, ziel), r.symbol, alias);
      return `z.infer<typeof ${alias}>`;
    };
    const fn = `fn_${kennung(f)}`;
    befunde.push({ func: f, klasse: 'gebunden' });
    for (const op of operationen) {
      const eigen = op === real.symbol;
      const name = eigen ? kennung(f) : `${kennung(f)}__${op}`;
      const anfrage = anfragen(op)[0];
      const params = anfrage ? [typ(anfrage.flow)] : [];
      const rueck = [...new Set(sig.filter((x) => x.dir === 'OUT' && operationVon(x.flow) === op).sort((a, b) => a.flow.localeCompare(b.flow)).map((x) => typ(x.flow)))];
      const R = rueck.length ? rueck.join(' | ') : 'void';
      const paramListe = params.map((p, i) => `p${i + 1}: ${p}`).join(', ');
      zeilen.push(`// ${f} — ${real.file}#${op}`);
      // Regel 3b
      let wert = fn;
      if (eigen) importiere(importPfad(real.file, ziel), real.symbol, fn);
      else if (text !== undefined && exportiertIn(text, op)) {
        wert = `fn_${name}`;
        importiere(importPfad(real.file, ziel), op, wert);
      } else {
        importiere(importPfad(real.file, ziel), real.symbol, fn);
        wert = `op_${name}`;
        const rueckgabe = `NonNullable<Awaited<ReturnType<typeof ${fn}>>>`;
        const art =
          text !== undefined && new RegExp(`return\\s+${escape(op)}\\s*;`).test(text)
            ? rueckgabe
            : istKlasse
              ? `InstanceType<typeof ${fn}>['${op}']`
              : `${rueckgabe}['${op}']`;
        zeilen.push(`declare const ${wert}: ${art};`);
      }
      zeilen.push(
        eigen && istKlasse
          ? `export const _${name}: new (${paramListe}) => (${R}) = ${wert};`
          : `export const _${name}: (${paramListe}) => (${R}) | Promise<${R}> = ${wert};`,
      );
    }
  }

  const kopf = [
    '// erzeugt aus dem Modell (graphcode typbindung) — je Blatt-FUNC die Signatur gegen Anfrage- und Antwort-SCHEMA.',
    '// Nicht von Hand ändern, neu erzeugen. Der Typprüfer (npm run type-check) meldet jede Abweichung (CR-GC-1026).',
    "import { z } from 'zod/v4';",
    ...[...imports].sort(([a], [b]) => a.localeCompare(b)).map(([pfad, syms]) => `import { ${[...syms].sort().join(', ')} } from '${pfad}';`),
    '',
  ];
  return TypbindungErgebnisSchema.parse({ text: [...kopf, ...zeilen, ''].join('\n'), befunde });
}
