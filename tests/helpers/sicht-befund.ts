/**
 * Hilfen für die Tests des Zeichners der Sicht (CR-GC-1211): Befunde bauen und das gezeichnete SVG als XML lesen.
 * Keine Mocks. Das SVG liest ein kleiner strenger XML-Leser (kein XML-Parser im Repo installiert, keine neue Abhängigkeit).
 *
 * @author andreas@siglochconsulting
 */
import type { SichtBefund } from '@sigloch/graph-api-core';

type Marke = 'hinzugekommen' | 'weggefallen' | 'geaendert' | 'unveraendert';

export const heute = { name: 'Heute', art: 'heute' } as const;
export const commit = { name: 'Vorher', art: 'commit' } as const;

export function el(uid: string, type: string, name: string, extra: Record<string, unknown> = {}) {
  return { uid, type, name, zusammengeklappt: false, eltern: [] as string[], marke: 'unveraendert' as Marke, ...extra };
}
export function kt(von: string, nach: string, art: string, kennungen: string[], marke: Marke = 'unveraendert') {
  return { von, nach, art, kennungen, marke };
}
export function befund(teil: Partial<Record<keyof SichtBefund, unknown>> = {}): SichtBefund {
  return { staende: [heute], elemente: [], kanten: [], fehlend: [], ...teil } as unknown as SichtBefund;
}

export interface Knoten {
  name: string;
  attrs: Record<string, string>;
  /** Der Text des Knotens, tspan-Zeilen ohne Trennzeichen aneinandergereiht. */
  text: string;
  /** Die Zeilen (je ein tspan) eines text. */
  zeilen: string[];
  kinder: Knoten[];
}

const ENTITAET = /&(?:(lt|gt|amp|quot|apos)|#([0-9]+)|#x([0-9a-fA-F]+));/g;
const xmlErlaubt = (cp: number): boolean =>
  cp === 0x9 || cp === 0xa || cp === 0xd || (cp >= 0x20 && cp <= 0xd7ff) || (cp >= 0xe000 && cp <= 0xfffd) || (cp >= 0x10000 && cp <= 0x10ffff);

/** Löst Zeichenverweise auf; ein `&` ohne Verweis, ein `<` oder ein unzulässiges Zeichen heißt: nicht wohlgeformt. */
function entschluessele(roh: string, wo: string, istAttribut: boolean): string {
  if (roh.includes('<') || (istAttribut && roh.includes('"'))) throw new Error(`nicht wohlgeformt: ungemaskiertes Zeichen in ${wo}`);
  const ohne = roh.replace(ENTITAET, '');
  if (ohne.includes('&')) throw new Error(`nicht wohlgeformt: ungemaskiertes & in ${wo}`);
  for (const z of ohne) if (!xmlErlaubt(z.codePointAt(0) as number)) throw new Error(`nicht wohlgeformt: unzulässiges Zeichen U+${(z.codePointAt(0) as number).toString(16)} in ${wo}`);
  return roh.replace(ENTITAET, (_m, benannt: string | undefined, dez: string | undefined, hex: string | undefined) => {
    if (benannt) return { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" }[benannt] as string;
    const cp = dez !== undefined ? parseInt(dez, 10) : parseInt(hex as string, 16);
    if (!xmlErlaubt(cp)) throw new Error(`nicht wohlgeformt: Zeichenverweis auf unzulässiges Zeichen ${cp}`);
    return String.fromCodePoint(cp);
  });
}

/**
 * Liest ein SVG als XML in einen Baum. Strenger Leser für genau das, was der Zeichner schreibt (Elemente, Attribute
 * in Anführungszeichen, Text, Zeichenverweise): ein SVG, das kein wohlgeformtes XML ist, lässt den Test scheitern.
 */
export function lies(svg: string): Knoten {
  const wurzel: Knoten = { name: '#wurzel', attrs: {}, text: '', zeilen: [], kinder: [] };
  const stapel: Knoten[] = [wurzel];
  const marke = /<(\/?)([A-Za-z][\w:.-]*)((?:\s+[\w:.-]+="[^"<]*")*)\s*(\/?)>|([^<]+)|(<)/g;
  for (let m = marke.exec(svg); m !== null; m = marke.exec(svg)) {
    if (m[6] !== undefined) throw new Error(`nicht wohlgeformt: ungültiges Tag bei ${m.index}`);
    const oben = stapel[stapel.length - 1];
    if (m[5] !== undefined) {
      if (oben === wurzel) {
        if (m[5].trim() !== '') throw new Error('nicht wohlgeformt: Text außerhalb des Wurzelelements');
        continue;
      }
      oben.kinder.push({ name: '#text', attrs: {}, text: entschluessele(m[5], 'Text', false), zeilen: [], kinder: [] });
      continue;
    }
    if (m[1] === '/') {
      if (stapel.length < 2 || oben.name !== m[2]) throw new Error(`nicht wohlgeformt: </${m[2]}> schließt ${oben.name}`);
      stapel.pop();
      const zeilen = oben.kinder.filter((k) => k.name === 'tspan').map((k) => k.text);
      oben.zeilen = zeilen;
      oben.text = oben.kinder.map((k) => k.text).join('');
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of m[3].matchAll(/([\w:.-]+)="([^"<]*)"/g)) {
      if (a[1] in attrs) throw new Error(`nicht wohlgeformt: Attribut ${a[1]} doppelt`);
      attrs[a[1]] = entschluessele(a[2], `Attribut ${a[1]}`, true);
    }
    const knoten: Knoten = { name: m[2], attrs, text: '', zeilen: [], kinder: [] };
    oben.kinder.push(knoten);
    if (m[4] === '/') knoten.text = '';
    else stapel.push(knoten);
  }
  if (stapel.length !== 1) throw new Error('nicht wohlgeformt: Element nicht geschlossen');
  if (wurzel.kinder.length !== 1 || wurzel.kinder[0].name !== 'svg') throw new Error('kein einzelnes svg-Wurzelelement');
  return wurzel.kinder[0];
}

/** Alle Knoten des Baums in Dokumentreihenfolge. */
export function alle(k: Knoten): Knoten[] {
  return [k, ...k.kinder.flatMap(alle)];
}
export const klassen = (k: Knoten): string[] => (k.attrs.class ?? '').split(/\s+/).filter(Boolean);
export const mitKlasse = (k: Knoten, klasse: string): Knoten[] => alle(k).filter((n) => klassen(n).includes(klasse));
export const gruppe = (k: Knoten, kennung: string): Knoten => {
  const g = alle(k).find((n) => n.name === 'g' && n.attrs['data-kennung'] === kennung);
  if (!g) throw new Error(`keine Gruppe ${kennung}`);
  return g;
};
/** Die Texte einer Gruppe, die ihr selbst gehören (nicht denen in Untergruppen), in Dokumentreihenfolge. */
export const eigeneTexte = (g: Knoten): Knoten[] => g.kinder.filter((n) => n.name === 'text');

/** Was das Bild auszeichnet: je Kennung eines Elements und einer Kante ihre Marke; Unverändertes fehlt. */
export function markenImBild(bild: Knoten): { elemente: Record<string, string>; kanten: Record<string, string> } {
  const elemente: Record<string, string> = {};
  const kanten: Record<string, string> = {};
  for (const k of alle(bild)) {
    const marke = k.attrs['data-marke'];
    if (marke === undefined) continue;
    if (k.attrs['data-kennung'] !== undefined) elemente[k.attrs['data-kennung']] = marke;
    else for (const kennung of JSON.parse(k.attrs['data-kennungen']) as string[]) kanten[kennung] = marke;
  }
  return { elemente, kanten };
}

/** Die Kennungen aller Elemente, die das Bild zeigt. */
export const elementeImBild = (bild: Knoten): string[] =>
  alle(bild)
    .map((k) => k.attrs['data-kennung'])
    .filter((k): k is string => k !== undefined)
    .sort();
/** Die Kennungen aller Kanten, die das Bild zeigt. */
export const kantenImBild = (bild: Knoten): string[] => mitKlasse(bild, 'sicht-kante').flatMap((k) => JSON.parse(k.attrs['data-kennungen']) as string[]).sort();
