/**
 * Geänderte Vorgaben brauchen eine Meldung (CR-GC-1274): was eine Box leisten und erfüllen soll, ändert sich nur
 * mit einer Zeile unter „Geänderte Vorgaben" in einem CR desselben Commits. Vergleicht zwei Stände aus Modell und
 * Dateien; woher die Stände kommen, sagt der Aufrufer.
 *
 * Vorgabe ist: der Text einer Anforderung; ein TEST und seine Verbindung zur Anforderung; die Testdateien, an die
 * er gebunden ist; darin jeder Testfall mit seinen Erwartungen; jeder Vertrag samt Vertragstest. Neu ist frei.
 * Nicht gezählt: neue Anforderungen mit Erlaubnis und neue Zugriffe an Akteuren.
 *
 * @author andreas@siglochconsulting
 */
import { OntologyGraph, readRealRef, readTestRefs } from '@sigloch/contracts/se';
import { z } from 'zod/v4';
import { leseGestalt, type Gestalt } from './adapter-ts-gestalt.js';

const InhaltSchema = z.strictObject({ alt: z.string().optional(), neu: z.string().optional() });
export const VorgabenAnfrageSchema = z.strictObject({
  alt: OntologyGraph.optional(),
  neu: OntologyGraph.optional(),
  /** Jede Datei, die sich zwischen den Ständen unterscheidet oder an die ein Vertrag neu gebunden ist. */
  dateien: z.record(z.string(), InhaltSchema),
  /** `false` beim Merge: seine Zeilen hat schon der Commit im Strang belegt. */
  ueberzaehligeZaehlen: z.boolean(),
});
export type VorgabenAnfrage = z.infer<typeof VorgabenAnfrageSchema>;

export const VorgabenBefundSchema = z.strictObject({ stelle: z.string(), text: z.string() });
export const VorgabenErgebnisSchema = z.strictObject({
  aenderungen: z.array(VorgabenBefundSchema),
  /** Leer heißt grün. */
  befunde: z.array(VorgabenBefundSchema),
});
export type VorgabenErgebnis = z.infer<typeof VorgabenErgebnisSchema>;
type Befund = z.infer<typeof VorgabenBefundSchema>;

const UEBERSCHRIFT = 'Geänderte Vorgaben';
const istCrDatei = (datei: string): boolean => datei.startsWith('docs/cr/') && datei.endsWith('.md');
const istVertragstest = (datei: string): boolean => datei.endsWith('.vertrag.test.ts') || datei.endsWith('.vertrag.md');
const glatt = (text: string): string => text.replace(/\s+/g, ' ').trim();

/** Hochkommas sind im CR Auszeichnung: Stelle und Zeile werden ohne sie verglichen. */
const ohneHochkommas = (text: string): string => glatt(text.replace(/`/g, ''));

/** Die Zeilen unter „Geänderte Vorgaben". */
function meldezeilen(text: string | undefined): string[] {
  const zeilen: string[] = [];
  let drin = false;
  for (const zeile of (text ?? '').split('\n')) {
    if (zeile.startsWith('#')) drin = zeile.replace(/^#+/, '').trim() === UEBERSCHRIFT;
    else if (drin && /^\s*[-*] /.test(zeile)) zeilen.push(ohneHochkommas(zeile.replace(/^\s*[-*] /, '')));
  }
  return zeilen;
}

/** Die Zeilen, die dieser Vergleich hinzubringt. Ein CR, der nach `done/` wandert, ist derselbe. */
function neueZeilen(dateien: VorgabenAnfrage['dateien']): { zeilen: string[]; crDatei: boolean } {
  const staende = new Map<string, { alt: string[]; neu: string[] }>();
  for (const [datei, { alt, neu }] of Object.entries(dateien)) {
    if (!istCrDatei(datei)) continue;
    const name = datei.split('/').at(-1)!;
    const stand = staende.get(name) ?? { alt: [], neu: [] };
    stand.alt.push(...meldezeilen(alt));
    stand.neu.push(...meldezeilen(neu));
    staende.set(name, stand);
  }
  const zeilen = [...staende.values()].flatMap(({ alt, neu }) => neu.filter((z) => !alt.includes(z)));
  return { zeilen, crDatei: staende.size > 0 };
}

interface Modell {
  anforderungen: Map<string, string>;
  tests: Map<string, { ziele: string[]; dateien: string[] }>;
  vertraege: Map<string, { datei: string; symbol: string }>;
}

function modellVon(graph: OntologyGraph | undefined): Modell {
  const modell: Modell = { anforderungen: new Map(), tests: new Map(), vertraege: new Map() };
  for (const e of graph?.elements ?? []) {
    if (e.type === 'REQ') modell.anforderungen.set(e.id, glatt(e.description ?? ''));
    if (e.type === 'TEST') {
      const refs = readTestRefs(e.attributes);
      modell.tests.set(e.id, {
        ziele: graph!.traces.filter((t) => t.type === 'verify' && t.source === e.id).map((t) => t.target),
        dateien: refs.state === 'bound' ? refs.value.map((r) => r.file) : [],
      });
    }
    if (e.type === 'SCHEMA') {
      const ref = readRealRef(e.attributes);
      if (ref.state === 'bound' && ref.value.symbol !== undefined) modell.vertraege.set(e.id, { datei: ref.value.file, symbol: ref.value.symbol });
    }
  }
  return modell;
}

function modellAenderungen(alt: Modell, neu: Modell): Befund[] {
  const aenderungen: Befund[] = [];
  for (const [id, text] of alt.anforderungen) {
    const jetzt = neu.anforderungen.get(id);
    if (jetzt !== text) aenderungen.push({ stelle: id, text: jetzt === undefined ? 'Anforderung gelöscht' : 'Anforderungstext geändert' });
  }
  for (const [id, test] of alt.tests) {
    const jetzt = neu.tests.get(id);
    if (jetzt === undefined) {
      aenderungen.push({ stelle: id, text: 'TEST gelöscht' });
      continue;
    }
    const geloest = test.ziele.filter((z) => !jetzt.ziele.includes(z));
    if (geloest.length > 0) aenderungen.push({ stelle: id, text: `von ${geloest.join(', ')} gelöst` });
    const entbunden = test.dateien.filter((d) => !jetzt.dateien.includes(d));
    if (entbunden.length > 0) aenderungen.push({ stelle: id, text: `Testbindung an ${entbunden.join(', ')} entfernt` });
  }
  return aenderungen;
}

function vertragsAenderungen(alt: Modell, neu: Modell, dateien: VorgabenAnfrage['dateien']): Befund[] {
  const aenderungen: Befund[] = [];
  const formVon = (modell: Modell, ort: { datei: string; symbol: string }, quelle: string): string => {
    const ohne = [...modell.vertraege.values()].filter((v) => v.datei === ort.datei).map((v) => v.symbol);
    return leseGestalt({ quelle, datei: ort.datei, symbol: ort.symbol, ohne }).ganz;
  };
  for (const [id, vorher] of alt.vertraege) {
    const nachher = neu.vertraege.get(id);
    if (nachher === undefined) {
      aenderungen.push({ stelle: id, text: 'Vertrag aus dem Modell oder seine Bindung entfernt' });
      continue;
    }
    const alterText = dateien[vorher.datei]?.alt;
    const neuerText = dateien[nachher.datei]?.neu;
    // Ohne Eintrag ist die Datei unverändert und die Bindung dieselbe; Verträge fremder Pakete stehen nie darin.
    if (alterText === undefined) continue;
    if (neuerText === undefined || formVon(alt, vorher, alterText) !== formVon(neu, nachher, neuerText))
      aenderungen.push({ stelle: id, text: `Vertrag ${vorher.symbol} geändert` });
  }
  return aenderungen;
}

function fallAenderungen(datei: string, alt: Gestalt, neu: Gestalt): Befund[] {
  const jetzt = new Map(neu.faelle.map((f) => [f.name, f]));
  const vorher = new Map(alt.faelle.map((f) => [f.name, f]));
  const aenderungen: Befund[] = [];
  const melde = (name: string, text: string) => aenderungen.push({ stelle: `${datei} › ${name}`, text });
  for (const f of alt.faelle) {
    const n = jetzt.get(f.name);
    if (!n) {
      melde(f.name, 'Testfall entfernt oder umbenannt');
      continue;
    }
    const uebrig = [...n.erwartungen];
    const fehlt = f.erwartungen.filter((e) => {
      const i = uebrig.indexOf(e);
      if (i >= 0) uebrig.splice(i, 1);
      return i < 0;
    });
    if (fehlt.length > 0) melde(f.name, `${fehlt.length} Erwartungen geändert oder entfernt`);
    else if (n.anzahl < f.anzahl || n.zeilen < f.zeilen || f.tabelle.some((t) => !n.tabelle.includes(t))) melde(f.name, 'Testfälle der Tabelle entfernt oder geändert');
  }
  for (const n of neu.faelle) {
    const alte = vorher.get(n.name)?.sperren ?? [];
    // Ein neuer Fall darf übersprungen dazukommen; `only` schaltet die anderen aus.
    const gesperrt = n.sperren.filter((s) => !alte.includes(s) && (vorher.has(n.name) || s === 'only'));
    if (gesperrt.length > 0) melde(n.name, `neu mit ${[...new Set(gesperrt)].join(', ')}`);
  }
  return aenderungen;
}

/** Die gebundenen Testdateien des alten Stands. Ein Vertragstest gehört zu seinem Vertrag. */
function testAenderungen(alt: Modell, dateien: VorgabenAnfrage['dateien']): Befund[] {
  const traeger = new Map<string, string[]>();
  for (const test of alt.tests.values()) for (const d of test.dateien) traeger.set(d, [...(traeger.get(d) ?? []), ...test.ziele]);
  const aenderungen: Befund[] = [];
  for (const [datei, ziele] of traeger) {
    const inhalt = dateien[datei];
    if (inhalt?.alt === undefined) continue;
    const vertraege = istVertragstest(datei) ? ziele.filter((z) => alt.vertraege.has(z)) : [];
    const melde = (text: string) => {
      for (const stelle of vertraege.length > 0 ? vertraege : [datei]) aenderungen.push({ stelle, text });
    };
    if (inhalt.neu === undefined) melde(`gebundene Testdatei ${datei} gelöscht`);
    else if (vertraege.length > 0) {
      const form = (quelle: string) => (datei.endsWith('.md') ? glatt(quelle) : leseGestalt({ quelle, datei }).ganz);
      if (form(inhalt.alt) !== form(inhalt.neu)) melde(`Vertragstest ${datei} geändert`);
    } else {
      aenderungen.push(...fallAenderungen(datei, leseGestalt({ quelle: inhalt.alt, datei }), leseGestalt({ quelle: inhalt.neu, datei })));
    }
  }
  return aenderungen;
}

export function pruefeVorgaben({ alt, neu, dateien, ueberzaehligeZaehlen }: VorgabenAnfrage): VorgabenErgebnis {
  const vorher = modellVon(alt);
  const nachher = modellVon(neu);
  const alle = [...modellAenderungen(vorher, nachher), ...vertragsAenderungen(vorher, nachher, dateien), ...testAenderungen(vorher, dateien)];
  // Eine Stelle, eine Zeile: Vertrag und Vertragstest fallen zusammen.
  const jeStelle = new Map<string, string[]>();
  for (const a of alle) jeStelle.set(a.stelle, [...(jeStelle.get(a.stelle) ?? []), a.text]);
  const aenderungen = [...jeStelle].map(([stelle, texte]) => ({ stelle, text: [...new Set(texte)].join('; ') }));

  const { zeilen, crDatei } = neueZeilen(dateien);
  const passt = (zeile: string, stelle: string): boolean => {
    const ort = `${ohneHochkommas(stelle)}:`;
    return zeile.startsWith(ort) && zeile.slice(ort.length).trim() !== '';
  };
  const wohin = crDatei ? `eine Zeile „- <Stelle>: <Grund>" unter „${UEBERSCHRIFT}" im CR` : `keine CR-Datei im Commit — die Zeile gehört in »${UEBERSCHRIFT}« des CR`;
  const befunde = aenderungen
    .filter((a) => !zeilen.some((z) => passt(z, a.stelle)))
    .map((a) => ({ stelle: a.stelle, text: `${a.text}; fehlt: ${wohin}` }));
  if (ueberzaehligeZaehlen) {
    for (const z of zeilen) {
      if (aenderungen.some((a) => passt(z, a.stelle))) continue;
      // Ohne Grund ist die Zeile selbst keine Meldung; die offene Stelle steht dann schon oben.
      if (aenderungen.some((a) => z === `${ohneHochkommas(a.stelle)}:`)) continue;
      befunde.push({ stelle: z.replace(/:\s[^]*$/, ''), text: 'keine passende Änderung zu dieser Zeile' });
    }
  }
  return { aenderungen, befunde };
}
