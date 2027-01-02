/**
 * Der Rahmen je Box (CR-GC-1257): aus dem Modell, was der Code einer Funktion nutzen darf. Alles andere ist
 * gesperrt. Sprachneutral: Wie ein Zugriff im Code aussieht, weiss nur der Adapter, der denselben Vertrag
 * erfüllt (`PruefAnfrageSchema` → `PruefErgebnisSchema`).
 *
 * Erlaubnisse stehen im Modell in zwei Formen:
 * - in der Anforderung, die eine Funktion erfüllt: `[erlaubt <art>]`. Zwei Arten nennen dazu ein Ziel:
 *   - `[erlaubt datei <pfad>]`: ein Pfad, ein Muster `<ordner>/*` (der Ordner und alles darunter) oder `*`,
 *     wenn der Aufrufer den Pfad nennt;
 *   - `[erlaubt umgebung <NAME>]`: diese eine Umgebungsvariable; `[erlaubt umgebung *]`: die Umgebung als
 *     Ganzes weiterreichen oder einen Namen lesen, der erst beim Lauf feststeht; ohne Ziel: Arbeitsordner,
 *     Plattform, Prozessnummer, Aufrufargumente und Angaben zum Rechner, keine Variable;
 * - an der Beschreibung eines Akteurs: `[zugriff <art>]`; jede Funktion mit einem Fluss zu oder von ihm
 *   darf diese Art.
 *
 * Eine Klammer, die mit `erlaubt` oder `zugriff` beginnt und keine dieser Formen hat, ist unlesbar und ein
 * Befund — nie eine stille Erlaubnis.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import { OntologyGraph, readRealRef } from '@sigloch/contracts/se';

/**
 * Die Arten des Zugriffs nach aussen. Welcher Aufruf wozu gehört, ordnet der Adapter zu. `nachladen` ist das
 * Laden von Code, dessen Ort erst beim Lauf feststeht; `konsole` die Ein- und Ausgabe des Prozesses, `ende`
 * sein Beenden samt Ergebniswert.
 */
export const ZugriffsartSchema = z.enum(['datei', 'netz', 'programm', 'signal', 'umgebung', 'uhr', 'zufall', 'nachladen', 'konsole', 'ende']);
export type Zugriffsart = z.infer<typeof ZugriffsartSchema>;

export const ErlaubnisSchema = z.strictObject({
  art: ZugriffsartSchema,
  /** Bei `datei` ein Pfad, Muster oder `*`; bei `umgebung` ein Variablenname oder `*`. */
  ziel: z.string().optional(),
  /** Die Anforderung oder der Akteur, der die Erlaubnis trägt. */
  quelle: z.string(),
});
export type Erlaubnis = z.infer<typeof ErlaubnisSchema>;

/** Eine Box: eine Funktion mit gebundenem Code. */
export const KastenSchema = z.strictObject({
  func: z.string(),
  datei: z.string(),
  name: z.string(),
  /** Die Funktion, die diese Funktion zusammensetzt; ohne sie ist die Funktion ihr eigener Block. */
  block: z.string(),
  erlaubt: z.array(ErlaubnisSchema),
  /** Wie viele Flüsse in die Funktion führen. */
  eingaenge: z.number().int().min(0),
});
export type Kasten = z.infer<typeof KastenSchema>;

export const RahmenAnfrageSchema = z.object({ graph: OntologyGraph });

export const RahmenSchema = z.strictObject({
  kaesten: z.array(KastenSchema),
  /** Code, auf den das Modell ohne Box zeigt: Verträge und Träger von Flüssen. Jede Box darf sie nutzen. */
  frei: z.array(z.strictObject({ datei: z.string(), name: z.string() })),
  unlesbar: z.array(z.strictObject({ element: z.string(), text: z.string() })),
});
export type Rahmen = z.infer<typeof RahmenSchema>;

/** Was ein Adapter bekommt: Rahmen, Quelltexte nach Pfad relativ zum Repo und die eingetragenen Abhängigkeiten. */
export const PruefAnfrageSchema = z.object({
  rahmen: RahmenSchema,
  quellen: z.record(z.string(), z.string()),
  /** Namen aus dem Paketmanifest des Repos; jedes andere fremde Paket ist gesperrt. */
  abhaengigkeiten: z.array(z.string()),
});
export type PruefAnfrage = z.infer<typeof PruefAnfrageSchema>;

export const VerstossSchema = z.strictObject({
  art: z.enum(['zugriff', 'nutzung', 'signatur', 'erlaubnis']),
  datei: z.string(),
  zeile: z.number().int().min(0),
  /** Das benutzte Mittel. */
  mittel: z.string(),
  /** Was im Modell fehlt. */
  fehlt: z.string(),
  /** Die Boxen, deren Rahmen gilt; leer, wenn die Datei in keiner liegt. */
  funcs: z.array(z.string()),
});
export type Verstoss = z.infer<typeof VerstossSchema>;

export const PruefErgebnisSchema = z.strictObject({
  verstoesse: z.array(VerstossSchema),
  /** Was der Adapter nicht prüfen kann. */
  ungeprueft: z.array(z.strictObject({ datei: z.string(), was: z.string() })),
  /** Dateien mit mehreren Boxen: es gilt die Vereinigung ihrer Rahmen. */
  geteilt: z.array(z.strictObject({ datei: z.string(), funcs: z.array(z.string()) })),
});
export type PruefErgebnis = z.infer<typeof PruefErgebnisSchema>;

/** Der Vertrag jedes Adapters. */
export type Adapter = (anfrage: PruefAnfrage) => PruefErgebnis;

const KLAMMER = /\[(erlaubt|zugriff)\b([^\]]*)\]/g;

/** Liest die Klammern einer Beschreibung; `wort` ist die Form, die an diesem Element gilt. */
function klammern(element: string, text: string, wort: 'erlaubt' | 'zugriff', unlesbar: Rahmen['unlesbar']): Erlaubnis[] {
  const gelesen: Erlaubnis[] = [];
  for (const [ganz, art, rest] of text.matchAll(KLAMMER)) {
    const [klasse, ziel, ...mehr] = rest.trim().split(/\s+/);
    const urteil = ZugriffsartSchema.safeParse(klasse);
    const ohne = ziel === undefined;
    const zielPasst = wort === 'zugriff' ? ohne : urteil.data === 'datei' ? !ohne : urteil.data === 'umgebung' || ohne;
    if (art !== wort || !urteil.success || !zielPasst || mehr.length > 0) unlesbar.push({ element, text: ganz });
    else gelesen.push({ art: urteil.data, ...(ohne ? {} : { ziel }), quelle: element });
  }
  return gelesen;
}

/** Reine Funktion: Modell rein, Rahmen je Box raus. */
export function rahmenAbleiten({ graph }: z.infer<typeof RahmenAnfrageSchema>): Rahmen {
  const byId = new Map(graph.elements.map((e) => [e.id, e]));
  const typ = (id: string) => byId.get(id)?.type;
  const unlesbar: Rahmen['unlesbar'] = [];
  const gelesen = new Map<string, Erlaubnis[]>();
  for (const e of graph.elements) {
    if (e.type !== 'REQ' && e.type !== 'ACTOR') continue;
    gelesen.set(e.id, klammern(e.id, e.description, e.type === 'REQ' ? 'erlaubt' : 'zugriff', unlesbar));
  }

  const ziele = (typ: string) => {
    const m = new Map<string, string[]>();
    for (const t of graph.traces) if (t.type === typ) m.set(t.source, [...(m.get(t.source) ?? []), t.target]);
    return m;
  };
  const io = ziele('io');
  const satisfy = ziele('satisfy');
  const eltern = new Map(
    graph.traces.filter((t) => t.type === 'compose' && typ(t.source) === 'FUNC' && typ(t.target) === 'FUNC').map((t) => [t.target, t.source]),
  );
  /** Die Akteure am anderen Ende der Flüsse einer Funktion, in beiden Richtungen. */
  const erzeuger = new Map<string, string[]>();
  for (const [von, nach] of io) for (const n of nach) if (typ(n) === 'FLOW') erzeuger.set(n, [...(erzeuger.get(n) ?? []), von]);
  const nachbarn = (func: string): string[] => {
    const hin = (io.get(func) ?? []).flatMap((flow) => io.get(flow) ?? []);
    const her = [...io].filter(([flow, ziel]) => typ(flow) === 'FLOW' && ziel.includes(func)).flatMap(([flow]) => erzeuger.get(flow) ?? []);
    return [...new Set([...hin, ...her])].filter((id) => typ(id) === 'ACTOR');
  };

  const kaesten: Kasten[] = [];
  const frei: Rahmen['frei'] = [];
  for (const e of graph.elements) {
    const ref = readRealRef(e.attributes);
    if (ref.state !== 'bound' || ref.value.symbol === undefined) continue;
    const { file: datei, symbol: name } = ref.value;
    if (e.type !== 'FUNC') {
      frei.push({ datei, name });
      continue;
    }
    const quellen = [...(satisfy.get(e.id) ?? []), ...nachbarn(e.id)];
    kaesten.push({
      func: e.id,
      datei,
      name,
      block: eltern.get(e.id) ?? e.id,
      erlaubt: quellen.flatMap((q) => gelesen.get(q) ?? []),
      eingaenge: [...io].filter(([flow, ziel]) => typ(flow) === 'FLOW' && ziel.includes(e.id)).length,
    });
  }
  return { kaesten, frei, unlesbar };
}

/**
 * Ein Fall des Katalogs, den jeder Adapter bestehen muss: eine Abweichung in Worten und das Urteil. Wie sie im
 * Code aussieht, baut je Adapter sein Test. `durch` nennt, welche Prüfung sperrt.
 */
export const KatalogFallSchema = z.strictObject({
  fall: z.string().regex(/^[AT]\d{2}$/),
  abweichung: z.string(),
  urteil: z.enum(['gesperrt', 'erlaubt', 'luecke', 'vertragstest']),
  durch: z.enum(['zugriff', 'nutzung', 'signatur', 'abgleich', 'vorgaben']).optional(),
});
export type KatalogFall = z.infer<typeof KatalogFallSchema>;
