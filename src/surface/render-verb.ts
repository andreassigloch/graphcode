/**
 * render-verb.ts — `graphcode render <view> --format md|docx|pdf [--out <datei>]` (CR-GC-909).
 *
 * Gibt eine Sicht als Datei aus: Markdown fuer das Repo, Word fuer das Review mit Kommentaren im
 * Fachbereich, PDF fuer die Lieferung an Stakeholder. Markdown bleibt die Quelle: dieselbe
 * `exportMarkdown`-Projektion wie `graph_export`, docx und pdf macht `pandoc` daraus, PDF ueber
 * HTML mit `weasyprint` (Entscheidung des Auftraggebers 2026-11-12). Beide Programme erwartet das
 * Verb auf dem PATH wie `pdftotext`; fehlt eines, nennt es den Installationsbefehl, schreibt keine
 * Datei und endet mit Exit-Code 2 (`RenderToolMissingError`).
 *
 * Die Vorlage fuer PDF ist `docs/vorlagen/srs.css` im Repo, in dem das Verb laeuft — die Firmen-CI
 * eines Repos liegt dort, nicht im Paket. Fehlt die Datei, rendert pandoc mit seinem eigenen Stil,
 * und die Zusammenfassung sagt `vorlage: null`.
 *
 * Den Store öffnet, füllt und schließt `mitHarness` (mit-harness.ts). Das Verb liest nur; es schreibt nichts in den Graphen.
 *
 * @author andreas@siglochconsulting
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { z } from 'zod/v4';
import { VIEW_FILENAMES } from '@sigloch/graphcode-client';
import { mitHarness } from './mit-harness.js';
import { deriveMemberName } from './mcp-server.js';
import { exportMarkdown, MarkdownViewSchema } from '../projections/exporter.js';

export const RENDER_FORMATS = ['md', 'docx', 'pdf'] as const;
export type RenderFormat = (typeof RENDER_FORMATS)[number];

/** Die Vorlage fuer PDF, relativ zum Repo. */
export const STYLESHEET_REL = 'docs/vorlagen/srs.css';

/** Ein Programm, das das Verb braucht, fehlt auf dem PATH. Die CLI endet dann mit Exit-Code 2. */
export class RenderToolMissingError extends Error {
  constructor(
    readonly tool: string,
    readonly install: string,
  ) {
    super(`${tool} fehlt auf dem PATH. Installieren: ${install}`);
    this.name = 'RenderToolMissingError';
  }
}

/**
 * Die Zusammenfassung eines Renders, die `executeRender` an die CLI gibt (SCHEMA-render-summary, CR-GC-986). Die
 * Datei selbst hat keine Datenform; ihren Ort und ihre Groesse nennt die Zusammenfassung.
 */
export const RenderSummarySchema = z.object({
  view: MarkdownViewSchema,
  format: z.enum(RENDER_FORMATS),
  /** Absoluter Pfad der geschriebenen Datei. */
  out: z.string().min(1),
  bytes: z.number().int().nonnegative(),
  /** Die Vorlage des Repos, mit der das PDF entstand; sonst null. */
  vorlage: z.string().min(1).nullable(),
});
export type RenderSummary = z.infer<typeof RenderSummarySchema>;

const INSTALL: Record<string, string> = {
  pandoc: 'brew install pandoc  (Linux: apt install pandoc)',
  weasyprint: 'brew install weasyprint  (Linux: pip install weasyprint)',
};

/** Ein Aufruf an einen Dokumentwandler (CR-GC-1256). Ohne `maxPuffer` gilt die Grenze von Node. */
export const WandlerAufrufSchema = z.strictObject({
  programm: z.string(),
  argumente: z.array(z.string()),
  eingabe: z.string().optional(),
  maxPuffer: z.number().int().positive().optional(),
});

/** `status` ist `null`, wenn das Programm nicht startet oder an einem Signal endet. */
export const WandlerAntwortSchema = z.strictObject({
  status: z.number().int().nullable(),
  signal: z.string().nullable(),
  stderr: z.string(),
});

function rufeWandler(aufruf: z.infer<typeof WandlerAufrufSchema>): z.infer<typeof WandlerAntwortSchema> {
  const { programm, argumente, eingabe, maxPuffer } = WandlerAufrufSchema.parse(aufruf);
  const r = spawnSync(programm, argumente, {
    encoding: 'utf8',
    ...(eingabe === undefined ? {} : { input: eingabe }),
    ...(maxPuffer === undefined ? {} : { maxBuffer: maxPuffer }),
  });
  return WandlerAntwortSchema.parse({ status: r.status, signal: r.signal ?? null, stderr: r.stderr ?? '' });
}

function requireTool(tool: string): void {
  if (rufeWandler({ programm: tool, argumente: ['--version'] }).status !== 0) throw new RenderToolMissingError(tool, INSTALL[tool] ?? tool);
}

/** Die Programme, die ein Format braucht — geprueft, bevor der Store geoeffnet wird. */
export function requiredTools(format: RenderFormat): string[] {
  if (format === 'md') return [];
  return format === 'pdf' ? ['pandoc', 'weasyprint'] : ['pandoc'];
}

/** Der Auftrag an `executeRender` (SCHEMA-render-anfrage, CR-GC-1244): Sicht und Format wie auf der Kommandozeile getippt. */
export const RenderAnfrageSchema = z.strictObject({
  repoRoot: z.string(),
  view: z.string(),
  format: z.string(),
  out: z.string().optional(),
});

export async function executeRender(anfrage: z.infer<typeof RenderAnfrageSchema>): Promise<RenderSummary> {
  const opts = RenderAnfrageSchema.parse(anfrage);
  const view = MarkdownViewSchema.parse(opts.view);
  if (!(RENDER_FORMATS as readonly string[]).includes(opts.format)) {
    throw new Error(`graphcode render: unbekanntes Format "${opts.format}" — erlaubt: ${RENDER_FORMATS.join(', ')}`);
  }
  const format = opts.format as RenderFormat;
  for (const tool of requiredTools(format)) requireTool(tool);

  const base = VIEW_FILENAMES[view].replace(/\.md$/, '');
  const out = resolve(opts.repoRoot, opts.out ?? `${base}.${format}`);
  const stylesheet = join(opts.repoRoot, STYLESHEET_REL);
  const vorlage = format === 'pdf' && existsSync(stylesheet) ? STYLESHEET_REL : null;

  const member = deriveMemberName(opts.repoRoot);
  let markdown!: string; // mitHarness fährt die Arbeit zu Ende oder wirft
  await mitHarness({
    repoRoot: opts.repoRoot,
    fn: async (harness) => {
      markdown = exportMarkdown({ graph: harness.getGraph(), view, config: harness.getGraphcodeConfig().config, name: member });
    },
  });

  mkdirSync(dirname(out), { recursive: true });
  if (format === 'md') {
    writeFileSync(out, markdown);
  } else {
    const args = ['--from', 'gfm', '--output', out];
    if (format === 'docx') args.push('--to', 'docx');
    else {
      args.push('--to', 'html5', '--standalone', '--pdf-engine', 'weasyprint', '--metadata', `title=${base} · ${member}`);
      if (vorlage) args.push('--css', stylesheet);
    }
    const run = rufeWandler({ programm: 'pandoc', argumente: args, eingabe: markdown, maxPuffer: 64 * 1024 * 1024 });
    if (run.status !== 0) {
      rmSync(out, { force: true }); // keine halbe Datei liegen lassen
      throw new Error(`graphcode render: pandoc endete mit ${run.status ?? run.signal}: ${run.stderr.trim()}`);
    }
  }
  const summary = { view, format, out, bytes: statSync(out).size, vorlage };
  // CR-GC-986: die Zusammenfassung quert die Grenze zur CLI — der Erzeuger prueft sie (RC-04), zurueck geht das Original.
  RenderSummarySchema.parse(summary);
  return summary;
}
