/**
 * tool-contract.ts — was ein Werkzeug IST und was es vom Host BRAUCHT (CR-GC-480).
 *
 * `MCPTool` / `MCPToolRegistry` lagen in `surface/mcp-tools.ts`; jede Schicht, die ihre
 * eigenen Tools baut (`loop`, `projections`), importierte sie von dort — die Schicht
 * kannte das Werkzeug-Interface ihrer Oberfläche (13 Typ-Importe nach oben, CR-GC-467).
 * Der Vertrag liegt jetzt unten; die Oberfläche erfüllt ihn.
 *
 * `ToolPort` ist die Interface-Segregation dazu: die fünf Member, die eine Tool-Fabrik
 * tatsächlich destrukturiert. Den vollen Host-Kontext (`ToolContext` — Codec, Audit-
 * Origin, Session, OCC …) kennt nur die Oberfläche; `ToolContext extends ToolPort`.
 * `recordAudit` steht hier mit dem Stempel `states` (Paar vorher/nachher des Gates, CR-GC-1112),
 * den auch der Ingest übergibt; die übrigen Stempel (respondsTo, editSource, skill) kennt nur der
 * Gate-Pfad der Oberfläche. Ein Kontext mit weiteren optionalen Stempelfeldern bleibt dem Port zuweisbar.
 *
 * CR-GC-547: die drei Vertraege sind **Zod-first**. Vorher standen sie nur als TS-Typen da —
 * zur Laufzeit hielt sie nichts, und R-32/RC-04 hatten recht: ein realisierter SCHEMA ohne
 * Vertrags-TEST und ohne `parse`-Stelle ist eine Behauptung. Die Vorgabe „Zod plus Test" gilt
 * auch fuer Vertraege mit Funktionsmitgliedern; `z.function()` prueft dort, was pruefbar ist —
 * dass die Funktion da und eine Funktion ist (CR-GC-990, vorher `z.custom`). Das faengt genau den
 * Fehler, der an dieser Grenze vorkommt: eine Fabrik, die ein Member vergisst oder falsch benennt.
 *
 * KEIN paralleler Pfad: die generische TS-Sicht `MCPTool<TSchema, TOutput>` bleibt, weil ein
 * Laufzeit-Schema keine Typparameter traegt. Der Test bindet beide Seiten aneinander — er
 * parst ein ECHTES Werkzeug aus der echten Registry, nicht eine Attrappe.
 *
 * `ToolPort` bekommt bewusst KEIN eigenes Schema. Ein erster Anlauf hat eins gebaut und war
 * sofort ein Duplikat: `tool-context-contract.ts` prueft `harness`, `auditLog` und die
 * Funktions-Member laengst (`ToolContext.parse` in `createToolContext`), und `interface
 * ToolContext extends ToolPort` erzwingt beim Kompilieren, dass der Kontext den Port erfuellt. Zwei Schemata fuer eine
 * Teilmenge waeren genau der parallele Pfad, den dieser Zug beseitigen soll.
 *
 * @author andreas@siglochconsulting
 */
import { z, type ZodObject, type ZodRawShape, type ZodType } from 'zod/v4';
import type { AuditLog } from '@sigloch/graph-api-core';
import type { MutateCommand, MutateResult } from '@sigloch/contracts/harness';
import type { GateOutcome } from './gate.js';
import type { GraphCodeHarness } from './harness.js';
import type { Arbeitsmenge } from './measure/working-set.js';

/**
 * Der Laufzeit-Vertrag eines Werkzeugs (CR-GC-547). Ein Zod-Schema ist ein Objekt mit Funktionen:
 * `inputSchema` ist ein offenes Objekt, das `safeParse` als Funktion traegt; `handler` ist eine
 * Funktion (CR-GC-990, kein `z.custom`). Die genaue Signatur kommt aus `MCPTool` darunter, nicht
 * aus dem Schema: ein Laufzeit-Schema traegt keine Typparameter.
 */
export const MCPToolSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  inputSchema: z.looseObject({ safeParse: z.function() }),
  handler: z.function(),
});

/**
 * Ein Werkzeug, getypt nach seinem Eingabe-SCHEMA (CR-GC-867), nicht nach einem Eingabetyp.
 *
 * Aus dem Schema folgen zwei Typen: der Handler sieht die Eingabe NACH dem Parsen
 * (`z.output`, Defaults gesetzt), ein Aufrufer liefert sie VOR dem Parsen (`z.input`, Felder
 * mit Default optional). Geparst wird im Register (CR-GC-866); `CallableTool` ist die Sicht des
 * Aufrufers darauf.
 */
export interface MCPTool<TSchema extends ZodType = ZodType, TOutput = unknown> {
  name: string;
  description: string;
  inputSchema: TSchema;
  handler: (input: z.output<TSchema>) => Promise<TOutput>;
}

/** Das Werkzeug, wie ein Aufrufer es sieht: Eingabe vor dem Parsen, Ergebnis wie gebaut (CR-GC-868). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type CallableTool<T extends MCPTool<any, any>> = Omit<T, 'handler'> & {
  handler: (input: z.input<T['inputSchema']>) => ReturnType<T['handler']>;
};

/** Ein Register in der Sicht des Aufrufers — jedes Werkzeug mit seinem eigenen Typ. */
export type CallableRegistry<R extends MCPToolRegistry> = { [K in keyof R]: CallableTool<R[K]> };

/** Der Laufzeit-Vertrag des Registers: jeder Wert ist ein Werkzeug (CR-GC-547). */
export const MCPToolRegistrySchema = z.record(z.string(), MCPToolSchema);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type MCPToolRegistry = Record<string, MCPTool<any, any>>;

/**
 * CR-GC-623 — ein unbekannter Argumentname ist ein Fehler, keine leere Eingabe.
 *
 * Ein Zod-Objekt ist per Default nicht `strict`: aus `{id:'graph_metrics'}` wird `{}`, und
 * `graph_help` beantwortet dann den Zweig "ohne Token" — die kontextuelle Massnahmenliste des
 * ganzen Projekts statt der Erklaerung EINES Werkzeugs. Gemessen im Lauf `gefuehrt-0`
 * (2026-09-22): sieben `graph_help` hintereinander, 11.002 Zeichen. Der Agent hat richtig
 * gefragt, vier Werkzeugbeschreibungen haben ihm den falschen Parameternamen genannt, und die
 * Grenze hat den Fehlgriff verschluckt.
 *
 * Das strenge Schema ist die EINZIGE Stelle dafuer, und es ist die richtige: das SDK parst die
 * Argumente, BEVOR unser Callback sie sieht — eine eigene Pruefung danach kaeme immer zu spaet
 * (nachgemessen: sie sah bereits `{}`). Ausserdem traegt die veroeffentlichte JSON-Schema-Zusage
 * damit `additionalProperties: false`, ein Client kann den Fehlgriff also selbst abfangen.
 *
 * Es liegt im Kernel, weil es ZWEI Grenzen hat (CR-GC-647): den MCP-Server und den eingebetteten
 * Executor, dessen Modell dieselben Werkzeuge in-process aufruft. Dort lief der Aufruf bis
 * CR-GC-647 roh ueber `handler()` — ohne Defaults und ohne diese Pruefung.
 */
export function strengesSchema(tool: Pick<MCPTool, 'inputSchema'>): ZodType {
  const schema = tool.inputSchema as unknown as ZodObject<ZodRawShape>;
  return typeof schema.strict === 'function' ? schema.strict() : (schema as unknown as ZodType);
}

/** Was eine Tool-Fabrik vom Host braucht — nicht mehr. Die Oberfläche erfüllt ihn (`ToolContext`). */
export interface ToolPort {
  readonly harness: GraphCodeHarness;
  readonly auditLog: AuditLog;
  /** Read accessor for the applied-batch counter (never a settable field). */
  graphVersion(): number;
  /** Der EINE Schreiber von Version und Audit-Log (kein Audit-Bypass, CR-GC-232). */
  recordAudit(
    consumerId: string,
    result: MutateResult,
    commands?: MutateCommand[],
    stamps?: { states?: GateOutcome['states'] },
  ): Promise<void>;
  /** Serialisiert Tool-Schreibpfade (OCC, CR-GC-3xx) — eine Schreibkette, nie zwei. */
  serializeToolWrite<T>(body: () => Promise<T>): Promise<T>;
  /**
   * CR-GC-613 — die eigene Arbeitsmenge der Sitzung (jede uid, die ein angewandter Schreibzug seit
   * dem Binden angefasst hat). Die Lesewerkzeuge schneiden darauf und nennen den Umfang; leer
   * heisst "noch kein Zug" und damit ganzes Modell.
   */
  arbeitsmenge(): Promise<Arbeitsmenge>;
}
