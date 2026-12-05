/**
 * TEST syson-laden (CR-GC-1103) — `render sysml --syson <adresse> --projekt <name>` lädt den Export in ein SysON-Projekt
 * und legt je Sicht die Darstellung an.
 *
 * Kein Live-SysON in der Suite (FAQ test-kein-live-zustand): Ein örtlicher HTTP-Server spricht die Teile der SysON-Schnittstelle,
 * die das Verb braucht (GraphQL und Upload), und hält jede Anfrage fest. Geprüft wird, was das Verb schickt und wie es auf Antworten
 * und Fehler reagiert; ob SysON es annimmt, zeigt die Abnahme von Hand am echten SysON (CR-GC-1103).
 * Echtes Temp-Repo, echte Disk-Kuzu, echter Export aus `@sigloch/sysml`.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createServer, type Server } from 'node:http';
import { Readable } from 'node:stream';
import type { AddressInfo } from 'node:net';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { executeRenderSysml, RenderSysmlOptionenSchema } from '../src/surface/sysml-verbs.js';
import { BEISPIEL, legeRepoAn } from './fixtures/sysml-beispiel.js';

interface Anfrage {
  pfad: string;
  /** GraphQL: Text der Anfrage und Variablen; Upload: Dateiname und Inhalt. */
  query?: string;
  variables?: Record<string, any>;
  datei?: { name: string; text: string };
}

const BESCHREIBUNGEN = ['General View', 'Action Flow View', 'Interconnection View', 'Requirements Table View', 'State Transition View'];

/** Der Stellvertreter: legt ein Projekt an, nimmt den Upload an, findet jede `view` des Uploads und kennt die fünf Beschreibungen. */
async function starteStellvertreter(aenderung: { ohneSicht?: string; graphqlFehler?: string } = {}): Promise<{ url: string; anfragen: Anfrage[]; schliesse: () => Promise<void> }> {
  const anfragen: Anfrage[] = [];
  let hochgeladen = '';
  const server: Server = createServer(async (req, res) => {
    const antwort = (data: unknown): void => {
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify(data));
    };
    if (req.url === '/api/graphql/upload') {
      const form = await new Request('http://stellvertreter/', { method: 'POST', headers: req.headers as Record<string, string>, body: Readable.toWeb(req) as ReadableStream, duplex: 'half' } as RequestInit).formData();
      const datei = form.get('0') as File;
      hochgeladen = await datei.text();
      anfragen.push({ pfad: req.url, datei: { name: datei.name, text: hochgeladen } });
      return antwort({ data: { uploadDocument: { __typename: 'UploadDocumentSuccessPayload', report: 'Following messages have been reported during conversion:\n[Warning] Unable to resolve name x' } } });
    }
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const { query, variables } = JSON.parse(Buffer.concat(chunks).toString('utf8')) as { query: string; variables: Record<string, any> };
    anfragen.push({ pfad: req.url ?? '', query, variables });
    if (aenderung.graphqlFehler && query.includes('createProject')) return antwort({ errors: [{ message: aenderung.graphqlFehler }] });
    if (query.includes('createProject')) return antwort({ data: { createProject: { __typename: 'CreateProjectSuccessPayload', project: { id: 'projekt-1', currentEditingContext: { id: 'ec-1' } } } } });
    if (query.includes('search(')) {
      const name = variables.q.text as string;
      const gefunden = hochgeladen.includes(`'${name}' : StandardViewDefinitions::`) && name !== aenderung.ohneSicht;
      return antwort({ data: { viewer: { editingContext: { search: { __typename: 'SearchSuccessPayload', result: { matches: gefunden ? [{ id: `obj-${name}`, kind: 'siriusComponents://semantic?domain=sysml&entity=ViewUsage', label: name }] : [] } } } } } });
    }
    if (query.includes('representationDescriptions')) return antwort({ data: { viewer: { editingContext: { representationDescriptions: { edges: BESCHREIBUNGEN.map((b) => ({ node: { id: `d-${b}`, label: b } })) } } } } });
    if (query.includes('createRepresentation')) {
      return antwort({ data: { createRepresentation: { __typename: 'CreateRepresentationSuccessPayload', representation: { id: `rep-${variables.i.representationName}`, label: variables.i.representationName, kind: 'Diagram' } } } });
    }
    return antwort({ data: { viewer: { editingContext: { id: 'ec-1' } } } });
  });
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    anfragen,
    schliesse: () => new Promise((ok) => server.close(() => ok())),
  };
}

describe('graphcode render sysml --syson (CR-GC-1103)', () => {
  let repo: string;
  let stell: Awaited<ReturnType<typeof starteStellvertreter>>;

  beforeEach(() => {
    repo = legeRepoAn(mkdtempSync(join(tmpdir(), 'graphcode-syson-laden-')), BEISPIEL);
  });

  afterEach(async () => {
    await stell?.schliesse();
    rmSync(repo, { recursive: true, force: true });
  });

  it('legt das Projekt an, lädt den Text des Exports hoch und legt je Sicht die Darstellung mit der Beschreibung der Sichtart an', async () => {
    stell = await starteStellvertreter();
    const res = await executeRenderSysml({ repoRoot: repo, syson: { url: stell.url, projekt: 'abnahme' } });

    const projekt = stell.anfragen.find((a) => a.query?.includes('createProject'))!;
    expect(projekt.variables!.i).toMatchObject({ name: 'abnahme', templateId: 'sysmlv2-template' });
    const upload = stell.anfragen.find((a) => a.datei)!;
    expect(upload.datei!.text).toBe(readFileSync(res.out, 'utf8'));
    expect(upload.datei!.name).toBe('paketstation.sysml');

    const angelegt = stell.anfragen.filter((a) => a.query?.includes('createRepresentation')).map((a) => a.variables!.i);
    expect(angelegt.map((i) => [i.representationName, i.representationDescriptionId, i.objectId])).toEqual([
      ['Wirkkette Abholung', 'd-Action Flow View', 'obj-Wirkkette Abholung'],
      ['UseCase Paket abholen', 'd-General View', 'obj-UseCase Paket abholen'],
      ['Anforderungen', 'd-Requirements Table View', 'obj-Anforderungen'],
    ]);
    expect(angelegt.every((i) => i.editingContextId === 'ec-1')).toBe(true);

    expect(res.syson).toEqual({
      projekt: { id: 'projekt-1', name: 'abnahme' },
      meldungen: 2,
      darstellungen: [
        { name: 'Wirkkette Abholung', beschreibung: 'Action Flow View', id: 'rep-Wirkkette Abholung' },
        { name: 'UseCase Paket abholen', beschreibung: 'General View', id: 'rep-UseCase Paket abholen' },
        { name: 'Anforderungen', beschreibung: 'Requirements Table View', id: 'rep-Anforderungen' },
      ],
      fehlend: [],
    });
  });

  it('eine Sicht, die SysON nicht findet, steht in fehlend; die übrigen werden angelegt', async () => {
    stell = await starteStellvertreter({ ohneSicht: 'UseCase Paket abholen' });
    const res = await executeRenderSysml({ repoRoot: repo, syson: { url: stell.url, projekt: 'abnahme' } });
    expect(res.syson!.fehlend).toEqual([{ name: 'UseCase Paket abholen', grund: 'SysON findet die Sicht nicht (0 Treffer)' }]);
    expect(res.syson!.darstellungen.map((d) => d.name)).toEqual(['Wirkkette Abholung', 'Anforderungen']);
  });

  it('ohne --syson bleibt render sysml, was es war: keine Anfrage, kein Feld syson', async () => {
    stell = await starteStellvertreter();
    const res = await executeRenderSysml({ repoRoot: repo });
    expect(res.syson).toBeUndefined();
    expect(stell.anfragen).toEqual([]);
  });

  it('ein GraphQL-Fehler von SysON wirft mit der Meldung und der Adresse', async () => {
    stell = await starteStellvertreter({ graphqlFehler: 'Projekt gesperrt' });
    await expect(executeRenderSysml({ repoRoot: repo, syson: { url: stell.url, projekt: 'abnahme' } })).rejects.toThrow(
      new RegExp(`Projekt gesperrt[^]*${stell.url.replace(/[.]/g, '\\.')}|${stell.url.replace(/[.]/g, '\\.')}[^]*Projekt gesperrt`),
    );
  });

  it('eine Adresse, unter der nichts antwortet, wirft mit der Adresse', async () => {
    stell = await starteStellvertreter();
    const url = stell.url;
    await stell.schliesse();
    await expect(executeRenderSysml({ repoRoot: repo, syson: { url, projekt: 'abnahme' } })).rejects.toThrow(url);
    stell = await starteStellvertreter();
  });

  it('Adresse und Projekt gehören zusammen: das eine ohne das andere lehnt der Vertrag ab', () => {
    expect(RenderSysmlOptionenSchema.safeParse({ repoRoot: repo, syson: { projekt: 'x' } }).success).toBe(false);
    expect(RenderSysmlOptionenSchema.safeParse({ repoRoot: repo, syson: { url: 'http://localhost:8080' } }).success).toBe(false);
    expect(RenderSysmlOptionenSchema.safeParse({ repoRoot: repo, syson: { url: 'http://localhost:8080', projekt: 'x' } }).success).toBe(true);
  });
});
