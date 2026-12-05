/**
 * syson-client.ts — SysML-Export in ein SysON-Projekt laden und je Sicht die Darstellung anlegen (CR-GC-1103).
 *
 * SysON 2026.11.0 legt aus dem Text die `ViewUsage` an, aber keine Darstellung (CR-SM-506); die Darstellung entsteht mit
 * `createRepresentation`. Dieser Client macht, was das Abnahme-Skript von CR-SM-506 von Hand tat: Projekt anlegen (`createProject`),
 * Text hochladen (Upload `<adresse>/api/graphql/upload`), je Sicht die `ViewUsage` suchen (`search`), die Beschreibung der Sichtart
 * wählen (`representationDescriptions`) und die Darstellung anlegen (`createRepresentation`).
 *
 * Die Adresse ist ein Pflichtwert des Aufrufs, kein Vorgabewert. Jede Antwort wird gegen ein Zod-Schema geprüft (RC-04); ein Fehler
 * von SysON, eine Antwort ohne JSON oder eine Adresse ohne Antwort wirft mit der Adresse im Text. Eine Sicht ohne Treffer oder ohne
 * Beschreibung steht in `fehlend`, nie still.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';

/** Ziel des Ladens (SCHEMA-render-sysml-optionen, Feld `syson`): beides ist Pflicht. */
export const SysonZielSchema = z.strictObject({
  /** Adresse von SysON ohne Pfad, z. B. `http://localhost:8080`. */
  url: z.string().min(1),
  /** Name des neuen Projekts. */
  projekt: z.string().min(1),
});
export type SysonZiel = z.infer<typeof SysonZielSchema>;

/** Was das Laden meldet (SCHEMA-render-sysml-summary, Feld `syson`). */
export const SysonErgebnisSchema = z.object({
  projekt: z.object({ id: z.string().min(1), name: z.string().min(1) }),
  /** Zeilen des Berichts, den SysON beim Import liefert (Warnungen und Fehler beim Auflösen von Namen). */
  meldungen: z.number().int().nonnegative(),
  darstellungen: z.array(z.object({ name: z.string(), beschreibung: z.string(), id: z.string() })),
  /** Sichten, für die keine Darstellung entstand, mit Grund. */
  fehlend: z.array(z.object({ name: z.string(), grund: z.string() })),
});
export type SysonErgebnis = z.infer<typeof SysonErgebnisSchema>;

/** Die Beschreibung der Sichtart, die SysON für eine `ViewUsage` anbietet. SysON wählt sie nicht aus der Sichtart; die Tabelle tut es (CR-SM-506). */
const BESCHREIBUNG: Record<string, string> = {
  InterconnectionView: 'Interconnection View',
  ActionFlowView: 'Action Flow View',
  GeneralView: 'General View',
  StateTransitionView: 'State Transition View',
};
/** Die Sicht der Anforderungen ist eine GeneralView im Text, aber eine Tabelle in SysON. */
const KURZNAME_TABELLE = 'Sicht.Anforderungen';

export interface Sicht {
  name: string;
  beschreibung: string | undefined;
}

/** Die Sichten des Exports: `view <'kurz'> 'name' : StandardViewDefinitions::Art`, in der Reihenfolge des Textes. */
export function sichtenAusText(text: string): Sicht[] {
  return [...text.matchAll(/view <'((?:[^'\\]|\\.)+)'> '((?:[^'\\]|\\.)+)' : StandardViewDefinitions::(\w+)/g)].map((m) => ({
    name: m[2]!.replace(/\\(.)/g, '$1'),
    beschreibung: m[1] === KURZNAME_TABELLE ? 'Requirements Table View' : BESCHREIBUNG[m[3]!],
  }));
}

const ProjektSchema = z.object({
  createProject: z.object({ project: z.object({ id: z.string().min(1), currentEditingContext: z.object({ id: z.string().min(1) }) }) }),
});
const UploadSchema = z.object({
  uploadDocument: z.union([
    z.object({ report: z.string() }),
    z.object({ messages: z.array(z.object({ body: z.string() })) }),
  ]),
});
const SucheSchema = z.object({
  viewer: z.object({
    editingContext: z.object({
      search: z.object({ result: z.object({ matches: z.array(z.object({ id: z.string(), kind: z.string(), label: z.string() })) }) }),
    }),
  }),
});
const BeschreibungenSchema = z.object({
  viewer: z.object({ editingContext: z.object({ representationDescriptions: z.object({ edges: z.array(z.object({ node: z.object({ id: z.string(), label: z.string() }) })) }) }) }),
});
const DarstellungSchema = z.object({
  createRepresentation: z.union([
    z.object({ representation: z.object({ id: z.string().min(1) }) }),
    z.object({ messages: z.array(z.object({ body: z.string() })) }),
  ]),
});

class Sitzung {
  constructor(private readonly basis: string) {}

  private async antwort<T extends z.ZodType>(schema: T, r: Response): Promise<z.infer<T>> {
    const text = await r.text();
    let json: { data?: unknown; errors?: Array<{ message: string }> };
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error(`graphcode SysON ${this.basis}: Antwort ist kein JSON (Status ${r.status}); stimmt die Adresse?`);
    }
    if (json.errors?.length) throw new Error(`graphcode SysON ${this.basis}: ${json.errors.map((e) => e.message).join('; ')}`);
    const geprueft = schema.safeParse(json.data);
    if (!geprueft.success) throw new Error(`graphcode SysON ${this.basis}: Antwort hat nicht die erwartete Form (${geprueft.error.message.slice(0, 200)})`);
    return geprueft.data;
  }

  private async sende(pfad: string, init: RequestInit): Promise<Response> {
    try {
      return await fetch(`${this.basis}${pfad}`, init);
    } catch (err) {
      throw new Error(`graphcode SysON ${this.basis}: nicht erreichbar (${err instanceof Error ? err.message : String(err)})`);
    }
  }

  async gql<T extends z.ZodType>(schema: T, query: string, variables: Record<string, unknown>): Promise<z.infer<T>> {
    const r = await this.sende('/api/graphql', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query, variables }) });
    return this.antwort(schema, r);
  }

  async hochladen<T extends z.ZodType>(schema: T, editingContextId: string, name: string, text: string): Promise<z.infer<T>> {
    const operations = {
      query: 'mutation($input:UploadDocumentInput!){uploadDocument(input:$input){__typename ... on UploadDocumentSuccessPayload{report} ... on ErrorPayload{messages{body}}}}',
      variables: { input: { id: crypto.randomUUID(), editingContextId, file: null, readOnly: false } },
    };
    const f = new FormData();
    f.append('operations', JSON.stringify(operations));
    f.append('map', JSON.stringify({ 0: 'variables.file' }));
    f.append('0', new Blob([text], { type: 'text/plain' }), name);
    return this.antwort(schema, await this.sende('/api/graphql/upload', { method: 'POST', body: f }));
  }
}

const meldungsZeilen = (bericht: string): number => bericht.split('\n').filter((z) => z !== '').length;

/** Lädt `text` als `dateiname` in ein neues Projekt und legt je Sicht des Textes die Darstellung an. */
export async function ladeNachSyson(ziel: SysonZiel, dateiname: string, text: string): Promise<SysonErgebnis> {
  const sitzung = new Sitzung(ziel.url.replace(/\/+$/, ''));
  const angelegt = await sitzung.gql(
    ProjektSchema,
    'mutation($i:CreateProjectInput!){createProject(input:$i){__typename ... on CreateProjectSuccessPayload{project{id currentEditingContext{id}}}}}',
    { i: { id: crypto.randomUUID(), name: ziel.projekt, templateId: 'sysmlv2-template', libraryIds: [] } },
  );
  const projekt = { id: angelegt.createProject.project.id, name: ziel.projekt };
  const ec = angelegt.createProject.project.currentEditingContext.id;
  // SysON legt den Kontext erst bei der ersten Anfrage an; der Upload davor verliefe ins Leere.
  await sitzung.gql(z.object({ viewer: z.object({ editingContext: z.object({ id: z.string() }) }) }), 'query($e:ID!){viewer{editingContext(editingContextId:$e){id}}}', { e: ec });
  const hoch = await sitzung.hochladen(UploadSchema, ec, dateiname, text);
  if ('messages' in hoch.uploadDocument) throw new Error(`graphcode SysON ${ziel.url}: Upload abgelehnt: ${hoch.uploadDocument.messages.map((m) => m.body).join('; ')}`);

  const darstellungen: SysonErgebnis['darstellungen'] = [];
  const fehlend: SysonErgebnis['fehlend'] = [];
  for (const sicht of sichtenAusText(text)) {
    if (sicht.beschreibung === undefined) {
      fehlend.push({ name: sicht.name, grund: 'keine Beschreibung für diese Sichtart bekannt' });
      continue;
    }
    const suche = await sitzung.gql(
      SucheSchema,
      'query($e:ID!,$q:SearchQuery!){viewer{editingContext(editingContextId:$e){search(query:$q){__typename ... on SearchSuccessPayload{result{matches{id kind label}}}}}}}',
      { e: ec, q: { text: sicht.name, matchCase: true, matchWholeWord: true, useRegularExpression: false, searchInAttributes: false, searchInLibraries: false } },
    );
    const treffer = suche.viewer.editingContext.search.result.matches.filter((m) => m.kind.endsWith('ViewUsage'));
    if (treffer.length !== 1) {
      fehlend.push({ name: sicht.name, grund: `SysON findet die Sicht nicht (${treffer.length} Treffer)` });
      continue;
    }
    const objectId = treffer[0]!.id;
    const beschreibungen = await sitzung.gql(
      BeschreibungenSchema,
      'query($e:ID!,$o:ID!){viewer{editingContext(editingContextId:$e){representationDescriptions(objectId:$o){edges{node{id label}}}}}}',
      { e: ec, o: objectId },
    );
    const beschreibung = beschreibungen.viewer.editingContext.representationDescriptions.edges.map((e) => e.node).find((b) => b.label === sicht.beschreibung);
    if (!beschreibung) {
      fehlend.push({ name: sicht.name, grund: `SysON bietet „${sicht.beschreibung}" an dieser Sicht nicht an` });
      continue;
    }
    const dar = await sitzung.gql(
      DarstellungSchema,
      'mutation($i:CreateRepresentationInput!){createRepresentation(input:$i){__typename ... on CreateRepresentationSuccessPayload{representation{id label kind}} ... on ErrorPayload{messages{body}}}}',
      { i: { id: crypto.randomUUID(), editingContextId: ec, objectId, representationDescriptionId: beschreibung.id, representationName: sicht.name } },
    );
    if ('messages' in dar.createRepresentation) fehlend.push({ name: sicht.name, grund: dar.createRepresentation.messages.map((m) => m.body).join('; ') });
    else darstellungen.push({ name: sicht.name, beschreibung: sicht.beschreibung, id: dar.createRepresentation.representation.id });
  }
  return SysonErgebnisSchema.parse({ projekt, meldungen: 'report' in hoch.uploadDocument ? meldungsZeilen(hoch.uploadDocument.report) : 0, darstellungen, fehlend });
}
