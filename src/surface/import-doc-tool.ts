/**
 * import-doc-tool.ts — Stufe 1 von import-doc als Werkzeug (CR-GC-910, FUNC-import-doc).
 *
 * `graph_import_doc_structure({dokumenttyp, documents})` liefert das Gliederungs-Skelett eines Dokuments
 * (graphifys `handleMcpStructure`, deterministisch, 0 LLM) und je Knoten einen Typ-Vorschlag nach dem
 * Dokumenttyp. Es läuft im Host jedes MCP-Clients, auch ohne Shell: der Text kommt als Argument, ein PDF
 * als Base64. Das Werkzeug liest und schreibt weder Store noch Repo; das Dokument ist nur Eingabe des Aufrufs.
 *
 * Stufe 2 (Extraktion je Knoten, Gate) ist nicht Teil dieses Werkzeugs.
 *
 * @author andreas@siglochconsulting
 */

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { z } from 'zod/v4';
import { handleMcpStructure, pdfToText, pdftotextAvailable } from '@sigloch/graphify';
import { ElementType } from '@sigloch/contracts/se';
import type { MCPTool, ToolPort } from '../kernel/tool-contract.js';
import { type ImportDocLimits } from '../kernel/config.js';
import { arbeitsbereich } from '../kernel/workspace.js';

const { config: CONFIG_FILENAME } = arbeitsbereich();

/** Dokumenttyp → Typ-Vorschlag für jeden Gliederungsknoten (Tabelle des Skills `se:import-doc`). */
const TYP_VORSCHLAG = {
  datenblatt: ['MOD'],
  betriebsanleitung: ['MOD'],
  installationshandbuch: ['FCHAIN', 'UC'],
  lastenheft: ['REQ'],
} as const satisfies Record<string, readonly z.infer<typeof ElementType>[]>;

const Dokumenttyp = z.enum(['datenblatt', 'betriebsanleitung', 'installationshandbuch', 'lastenheft']);

const DokumentKopf = { id: z.string().min(1), filename: z.string().min(1) };

export const ImportDocStructureInputSchema = z.strictObject({
  dokumenttyp: Dokumenttyp,
  documents: z
    .array(
      z.discriminatedUnion('art', [
        z.strictObject({ art: z.literal('text'), ...DokumentKopf, text: z.string() }),
        z.strictObject({
          art: z.literal('pdf'),
          ...DokumentKopf,
          base64: z.string().min(1),
        }),
      ]),
    )
    .min(1),
});

const SkeletonNodeSchema = z.strictObject({
  title: z.string(),
  name: z.string().optional(),
  number: z.string().optional(),
  depth: z.number().int().nonnegative(),
  line: z.number().int().positive(),
  blockLines: z.number().int().nonnegative(),
  blockTokens: z.number().int().nonnegative(),
  vorschlag: z.array(ElementType).min(1),
});

export const ImportDocStructureResultSchema = z.strictObject({
  documents: z.array(
    z.strictObject({
      id: z.string(),
      filename: z.string(),
      skeleton: z.strictObject({ nodes: z.array(SkeletonNodeSchema), docTokens: z.number().int().nonnegative() }),
    }),
  ),
  rejected: z.array(z.strictObject({ id: z.string(), filename: z.string(), reason: z.string() })),
});

export type ImportDocStructureInput = z.input<typeof ImportDocStructureInputSchema>;
export type ImportDocStructureResult = z.infer<typeof ImportDocStructureResultSchema>;

/** Der Auftrag an pdftotext (über `@sigloch/graphify`): der Pfad der PDF (CR-GC-1256). */
export const PdfPfadSchema = z.string();
/** Seine Antwort: der Text des Dokuments. */
export const PdfTextSchema = z.string();

/** PDF-Bytes → Text über pdftotext; die Datei lebt nur für den Aufruf. */
function pdfText(base64: string): string {
  const dir = mkdtempSync(join(tmpdir(), 'gc-import-doc-'));
  try {
    const pfad = join(dir, 'doc.pdf');
    writeFileSync(pfad, Buffer.from(base64, 'base64'));
    return PdfTextSchema.parse(pdfToText(PdfPfadSchema.parse(pfad)));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Ein Aufruf über einer Grenze wird als Ganzes abgelehnt: Grenze, Messwert und Feld der Config stehen in der Meldung. */
function pruefeGrenzen(input: z.output<typeof ImportDocStructureInputSchema>, grenzen: ImportDocLimits): void {
  const zeichen = input.documents.reduce((summe, d) => summe + (d.art === 'text' ? d.text.length : 0), 0);
  if (zeichen > grenzen.maxTextChars) {
    throw new Error(
      `graph_import_doc_structure: Text ${zeichen} Zeichen über allen Text-Dokumenten, Grenze ${grenzen.maxTextChars} ` +
        `(Feld importDoc.maxTextChars in ${CONFIG_FILENAME}); nichts gelesen.`,
    );
  }
  for (const d of input.documents) {
    if (d.art !== 'pdf') continue;
    const bytes = Buffer.from(d.base64, 'base64').length;
    if (bytes > grenzen.maxPdfBytes) {
      throw new Error(
        `graph_import_doc_structure: PDF ${d.filename} hat ${bytes} Bytes, Grenze ${grenzen.maxPdfBytes} ` +
          `(Feld importDoc.maxPdfBytes in ${CONFIG_FILENAME}); nichts gelesen.`,
      );
    }
  }
}

export async function importDocStructure(rawInput: ImportDocStructureInput, grenzen: ImportDocLimits): Promise<ImportDocStructureResult> {
  const input = ImportDocStructureInputSchema.parse(rawInput);
  pruefeGrenzen(input, grenzen);
  const vorschlag = [...TYP_VORSCHLAG[input.dokumenttyp]];
  const pdfOk = input.documents.some((d) => d.art === 'pdf') ? pdftotextAvailable() : true;

  const rejected: ImportDocStructureResult['rejected'] = [];
  const texte: Array<{ id: string; filename: string; text: string }> = [];
  for (const d of input.documents) {
    if (d.art === 'text') {
      texte.push({ id: d.id, filename: d.filename, text: d.text });
    } else if (!pdfOk) {
      rejected.push({ id: d.id, filename: d.filename, reason: 'pdftotext (poppler) fehlt auf dem PATH des Hosts; PDF nicht gelesen' });
    } else {
      try {
        texte.push({ id: d.id, filename: d.filename, text: pdfText(d.base64) });
      } catch (e) {
        rejected.push({ id: d.id, filename: d.filename, reason: `PDF nicht lesbar: ${e instanceof Error ? e.message : String(e)}` });
      }
    }
  }

  const skelett = handleMcpStructure({ documents: texte });
  const result: ImportDocStructureResult = {
    documents: skelett.documents.map((d) => ({
      id: d.id,
      filename: d.filename,
      skeleton: { docTokens: d.skeleton.docTokens, nodes: d.skeleton.nodes.map((n) => ({ ...n, vorschlag })) },
    })),
    rejected: [...rejected, ...skelett.rejected],
  };
  ImportDocStructureResultSchema.parse(result);
  return result;
}

export function bindImportDocTools(ctx: Pick<ToolPort, 'harness'>) {
  const graph_import_doc_structure = {
    name: 'graph_import_doc_structure',
    description:
      'import-doc Stufe 1: Gliederungs-Skelett eines Dokuments (Text, PDF als Base64) mit Typ-Vorschlag ' +
      'je Knoten, ohne LLM, schreibt nichts. Fehlt pdftotext, steht das in `rejected`. Anleitung: Skill se:import-doc.',
    inputSchema: ImportDocStructureInputSchema,
    handler: (input) => importDocStructure(input, ctx.harness.getGraphcodeConfig().config.importDoc),
  } satisfies MCPTool<typeof ImportDocStructureInputSchema, ImportDocStructureResult>;
  return { graph_import_doc_structure };
}
