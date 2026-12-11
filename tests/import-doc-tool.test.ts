/**
 * CR-GC-910 — `graph_import_doc_structure`: Stufe 1 von import-doc als Werkzeug der Tool-Schicht.
 *
 * Known-Answer: das Skelett eines Markdown-Dokuments ist das, was das bisherige Skript lieferte
 * (graphifys `handleMcpStructure`), samt Typ-Vorschlag je Knoten nach dem Dokumenttyp. Die Werte unten
 * stammen aus einem Lauf des alten Skripts gegen dieselbe Fixture.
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
import { importDocStructure, ImportDocStructureResultSchema } from '../src/surface/import-doc-tool.js';
import { DEFAULT_CONFIG, CONFIG_FILENAME } from '../src/kernel/config.js';

const FIXTURE = readFileSync(join(__dirname, 'fixtures', 'import-doc', 'lastenheft.md'), 'utf8');
/** Die Grenzen kommen aus der Config; ohne Datei gilt der Standard. */
const GRENZEN = DEFAULT_CONFIG.importDoc;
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

describe('CR-GC-910: graph_import_doc_structure', () => {
  it('Known-Answer: Skelett der Markdown-Fixture wie das bisherige Skript, mit Typ-Vorschlag je Knoten', async () => {
    const r = await importDocStructure({ dokumenttyp: 'lastenheft', documents: [DOC] }, GRENZEN);
    expect(r.rejected).toEqual([]);
    expect(r.documents).toHaveLength(1);
    const sk = r.documents[0].skeleton;
    expect(sk.docTokens).toBe(71);
    expect(sk.nodes.map((n) => [n.name, n.number, n.depth, n.line, n.blockLines, n.blockTokens])).toEqual([
      ['Wallbox-Ladestation', undefined, 1, 1, 1, 0],
      ['Ladesteuerung', '1', 1, 3, 4, 26],
      ['Lastmanagement', '1.1', 2, 8, 4, 15],
      ['Sicherheit', '2', 1, 13, 3, 9],
      ['Abnahme', '3', 1, 17, 3, 10],
    ]);
    for (const n of sk.nodes) expect(n.vorschlag).toEqual(['REQ']);
  });

  it('der Typ-Vorschlag folgt dem Dokumenttyp', async () => {
    const je = async (dokumenttyp: 'datenblatt' | 'betriebsanleitung' | 'installationshandbuch') =>
      (await importDocStructure({ dokumenttyp, documents: [DOC] }, GRENZEN)).documents[0].skeleton.nodes[1].vorschlag;
    expect(await je('datenblatt')).toEqual(['MOD']);
    expect(await je('betriebsanleitung')).toEqual(['MOD']);
    expect(await je('installationshandbuch')).toEqual(['FCHAIN', 'UC']);
  });

  it('ein PDF kommt als Base64 an und ergibt ein Skelett', async () => {
    const r = await importDocStructure({
      dokumenttyp: 'lastenheft',
      documents: [{ art: 'pdf', id: 'a.pdf', filename: 'a.pdf', base64: pdfBase64() }],
    }, GRENZEN);
    expect(r.rejected).toEqual([]);
    expect(r.documents[0].skeleton.nodes.map((n) => n.name)).toContain('Ladesteuerung');
  });

  it('fehlt pdftotext, nennt das Ergebnis das und der Text-Teil läuft weiter', async () => {
    const pfad = process.env.PATH;
    process.env.PATH = '';
    try {
      const r = await importDocStructure({
        dokumenttyp: 'lastenheft',
        documents: [DOC, { art: 'pdf', id: 'a.pdf', filename: 'a.pdf', base64: pdfBase64() }],
      }, GRENZEN);
      expect(r.documents.map((d) => d.id)).toEqual(['lastenheft.md']);
      expect(r.rejected).toHaveLength(1);
      expect(r.rejected[0]).toMatchObject({ id: 'a.pdf', filename: 'a.pdf' });
      expect(r.rejected[0].reason).toContain('pdftotext');
    } finally {
      process.env.PATH = pfad;
    }
  });

  describe('Eingabegrenzen aus der Config (CR-GC-910)', () => {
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

  it('ein Ergebnis, das den Vertrag bricht, wird vom Erzeuger abgewiesen', () => {
    expect(() => ImportDocStructureResultSchema.parse({ documents: [{ id: 'x' }], rejected: [] })).toThrow();
  });

  describe('im Register', () => {
    let tmp: string;
    let harness: GraphCodeHarness;
    let tools: ToolRegistry;

    beforeEach(async () => {
      tmp = mkdtempSync(join(tmpdir(), 'gc-import-doc-tool-'));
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

    it('das Werkzeug ist registriert, parst seine Eingabe und liefert dasselbe Skelett', async () => {
      const r = await tools.graph_import_doc_structure.handler({ dokumenttyp: 'lastenheft', documents: [DOC] });
      expect(r.documents[0].skeleton.nodes.map((n) => n.name)).toEqual([
        'Wallbox-Ladestation', 'Ladesteuerung', 'Lastmanagement', 'Sicherheit', 'Abnahme',
      ]);
    });

    it('das Werkzeug liest die Grenze aus der Config des Harness', async () => {
      const zuLang = { ...DOC, text: FIXTURE + 'x' };
      await expect(tools.graph_import_doc_structure.handler({ dokumenttyp: 'lastenheft', documents: [zuLang] })).rejects.toThrow(/importDoc\.maxTextChars/);
    });

    it('ein unbekannter Dokumenttyp wird am Eingang abgewiesen', async () => {
      await expect(
        tools.graph_import_doc_structure.handler({ dokumenttyp: 'roman' as never, documents: [DOC] }),
      ).rejects.toThrow();
    });
  });
});
