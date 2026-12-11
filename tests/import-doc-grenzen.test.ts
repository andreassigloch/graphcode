/**
 * CR-GC-1122 — Eingabegrenzen von `graph_import_doc_structure`: Text und PDF je Aufruf, aus der Config.
 * TEST-import-doc-grenzen.
 *
 * Ein Aufruf über der Grenze wird als Ganzes abgelehnt; die Meldung nennt Grenze, Messwert und Feld.
 * Die Grenzen werden hier klein gesetzt, nicht als eigene Zahl getragen.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness, type ToolRegistry } from '../src/surface/mcp-tools.js';
import { importDocStructure } from '../src/surface/import-doc-tool.js';
import { DEFAULT_CONFIG, CONFIG_FILENAME } from '../src/kernel/config.js';

const FIXTURE = readFileSync(join(__dirname, 'fixtures', 'import-doc', 'lastenheft.md'), 'utf8');
const DOC = { art: 'text' as const, id: 'lastenheft.md', filename: 'lastenheft.md', text: FIXTURE };

/** Ein PDF von Hand: eine Seite, drei Textzeilen. pdftotext baut die fehlende xref-Tabelle selbst auf. */
function pdfBase64(): string {
  const stream = 'BT /F1 12 Tf 72 720 Td (1 Ladesteuerung) Tj 0 -20 Td (Der Strom wird begrenzt.) Tj ET';
  const pdf =
    '%PDF-1.4\n' +
    '1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n' +
    '2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n' +
    '3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n' +
    `4 0 obj<</Length ${stream.length}>>stream\n${stream}\nendstream endobj\n` +
    '5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\n' +
    'trailer<</Root 1 0 R/Size 6>>\n%%EOF\n';
  return Buffer.from(pdf, 'latin1').toString('base64');
}

/** Der Fehler eines Aufrufs, der abgelehnt werden muss; ein Erfolg ist hier selbst der Fehler. */
async function fehler(aufruf: Promise<unknown>): Promise<Error> {
  try {
    await aufruf;
  } catch (e) {
    return e as Error;
  }
  throw new Error('der Aufruf hätte abgelehnt werden müssen');
}

describe('CR-GC-1122: graph_import_doc_structure', () => {
  describe('Eingabegrenzen aus der Config', () => {
    const textLaenge = FIXTURE.length;
    const grenzen = { maxTextChars: textLaenge, maxPdfBytes: Buffer.from(pdfBase64(), 'base64').length };

    it('Text genau an der Grenze läuft, ein Zeichen darüber wird als Ganzes abgelehnt', async () => {
      await expect(importDocStructure({ dokumenttyp: 'lastenheft', documents: [DOC] }, grenzen)).resolves.toBeDefined();
      const zuLang = { ...DOC, text: FIXTURE + 'x' };
      await expect(importDocStructure({ dokumenttyp: 'lastenheft', documents: [zuLang] }, grenzen)).rejects.toThrow();
    });

    it('die Grenze gilt für die Summe über alle Text-Dokumente', async () => {
      const zwei = [DOC, { ...DOC, id: 'b.md', filename: 'b.md' }];
      await expect(importDocStructure({ dokumenttyp: 'lastenheft', documents: zwei }, grenzen)).rejects.toThrow();
      await expect(
        importDocStructure({ dokumenttyp: 'lastenheft', documents: zwei }, { ...grenzen, maxTextChars: 2 * textLaenge }),
      ).resolves.toBeDefined();
    });

    it('die Meldung nennt Grenze, gemessenen Wert und das Feld der Config', async () => {
      const zuLang = { ...DOC, text: FIXTURE + 'x' };
      const err = await fehler(importDocStructure({ dokumenttyp: 'lastenheft', documents: [zuLang] }, grenzen));
      expect(err.message).toContain(String(grenzen.maxTextChars));
      expect(err.message).toContain(String(textLaenge + 1));
      expect(err.message).toContain('importDoc.maxTextChars');
      expect(err.message).toContain(CONFIG_FILENAME);
    });

    it('PDF: dekodierte Bytes zählen, genau an der Grenze läuft, ein Byte darunter als Grenze lehnt ab', async () => {
      const pdf = { art: 'pdf' as const, id: 'a.pdf', filename: 'a.pdf', base64: pdfBase64() };
      await expect(importDocStructure({ dokumenttyp: 'lastenheft', documents: [pdf] }, grenzen)).resolves.toBeDefined();
      const err = await fehler(importDocStructure({ dokumenttyp: 'lastenheft', documents: [pdf] }, { ...grenzen, maxPdfBytes: grenzen.maxPdfBytes - 1 }));
      expect(err.message).toContain(String(grenzen.maxPdfBytes - 1));
      expect(err.message).toContain(String(grenzen.maxPdfBytes));
      expect(err.message).toContain('importDoc.maxPdfBytes');
    });

    it('ein Aufruf über der Grenze liefert kein Teilergebnis, auch wenn ein anderes Dokument passt', async () => {
      const pdf = { art: 'pdf' as const, id: 'a.pdf', filename: 'a.pdf', base64: pdfBase64() };
      await expect(
        importDocStructure({ dokumenttyp: 'lastenheft', documents: [DOC, pdf] }, { ...grenzen, maxPdfBytes: 1 }),
      ).rejects.toThrow(/importDoc\.maxPdfBytes/);
    });
  });

  describe('im Register', () => {
    let tmp: string;
    let harness: GraphCodeHarness;
    let tools: ToolRegistry;

    beforeEach(async () => {
      tmp = mkdtempSync(join(tmpdir(), 'gc-import-doc-grenzen-'));
      mkdirSync(join(tmp, '.graphcode'), { recursive: true });
      const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, '.graphcode/kuzu') });
      harness = new GraphCodeHarness(
        { repoRoot: tmp, scope: { workspaceId: 'w', systemId: 's' }, consumerType: 'agent', preCommitTimeout: 5000 },
        storage,
        undefined,
        { graphcodeConfig: { config: { ...DEFAULT_CONFIG, importDoc: { maxTextChars: FIXTURE.length, maxPdfBytes: 1 } }, source: 'config', path: join(tmp, CONFIG_FILENAME) } },
      );
      await harness.initialize();
      tools = bindToolsToHarness(harness);
    });
    afterEach(async () => {
      await harness.close();
      rmSync(tmp, { recursive: true, force: true });
    });

    it('das Werkzeug liest die Grenze aus der Config des Harness', async () => {
      const zuLang = { ...DOC, text: FIXTURE + 'x' };
      await expect(tools.graph_import_doc_structure.handler({ dokumenttyp: 'lastenheft', documents: [zuLang] })).rejects.toThrow(/importDoc\.maxTextChars/);
    });
  });
});
