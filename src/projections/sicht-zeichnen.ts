/**
 * sicht-zeichnen.ts — FUNC-sicht-zeichnen (CR-GC-1211): zeichnet aus dem Befund ein Bild als SVG-Text.
 *
 * Reine Funktion: sie liest weder Dateien noch die Uhr, derselbe Befund ergibt dieselben Bytes. Eine Spalte, die
 * nach unten waechst: Module als Karten, Akteure als Pillen, das System gestrichelt, Koralle fuer Vorschlag und
 * fehlende Kennungen. Die Vertraege (Befund, Bild, die drei Invarianten der Lesbarkeit) liegen im Paket
 * `@sigloch/graph-api-core` (`sicht.ts`); die Reihenfolge und die Marken rechnet der Graph-Kern, hier wird nichts
 * gerechnet, nur gezeichnet.
 *
 *   SichtBefund  ->  SichtBild  (FLOW-sicht-zeichnen-anfrage herein, FLOW-sicht-zeichnen-bild heraus)
 *   Ein Verstoss gegen den Vertrag oder gegen REQ-sicht-bild-eingabe wirft (Fehler des Aufrufers).
 *
 * @author andreas@siglochconsulting
 */
import {
  SichtBefundSchema,
  SichtBildSchema,
  SichtBildbreiteSchema,
  SichtRahmenbreiteSchema,
  SichtSchriftgroesseSchema,
  type SichtBefund,
  type SichtBild,
} from '@sigloch/graph-api-core';

type Stand = SichtBefund['staende'][number];
type Element = SichtBefund['elemente'][number];
type Kante = SichtBefund['kanten'][number];
type Marke = Element['marke'];

/** Invariante (REQ-sicht-bild-handylesbar): Breite des Bilds; der Test prueft sie gegen `SichtBildbreiteSchema`. */
export const BILDBREITE = 390;
/** Invariante (REQ-sicht-bild-handylesbar): kleinste Schrift; geprueft gegen `SichtSchriftgroesseSchema`. */
const SCHRIFT = 12;
/** Gestaltung: Schrift des Namens, nie kleiner als die Invariante. */
const SCHRIFT_NAME = 13;
/** Invariante (REQ-sicht-bild-handylesbar): kleinste Rahmenbreite; geprueft gegen `SichtRahmenbreiteSchema`. */
export const RAHMENBREITE_MIN = 150;
/** Festlegung der Anforderung: eine Zeichenbreite ist 0,6 der Schriftgroesse. */
const ZEICHENBREITE = 0.6;

// Gestaltung innerhalb der Invarianten: Raender, Einzug, Zeilenhoehe.
const RAND = 8;
const INNEN = 8;
const EINZUG = 10;
const ZEILE_ZUSATZ = 4;
const LUECKE = 6;

// Die Invarianten duerfen nie unter ihre Schemata fallen (Unverstellbarkeit, geprueft im Test).
SichtBildbreiteSchema.parse(BILDBREITE);
SichtSchriftgroesseSchema.parse(SCHRIFT);
SichtSchriftgroesseSchema.parse(SCHRIFT_NAME);
SichtRahmenbreiteSchema.parse(RAHMENBREITE_MIN);

const WORT: Record<Exclude<Marke, 'unveraendert'>, string> = { hinzugekommen: 'neu', weggefallen: 'entfällt', geaendert: 'geändert' };

interface Farbe {
  fuell: string;
  rand: string;
  strich: number;
  schrift: string;
}
const FARBE_TEXT = '#1b1f24';
const FARBE_KORALLE = '#d9473a';
const AUSZEICHNUNG: Record<string, Farbe> = {
  hinzugekommen: { fuell: '#e6f6ea', rand: '#1a7f37', strich: 2, schrift: '#14692d' },
  weggefallen: { fuell: '#fdecea', rand: '#b42318', strich: 2, schrift: '#a01f15' },
  geaendert: { fuell: '#fff4d6', rand: '#b7791f', strich: 2, schrift: '#8a5a13' },
  vorschlag: { fuell: '#fff0ee', rand: FARBE_KORALLE, strich: 2, schrift: '#b8352a' },
};
const FARBE_FORM: Record<string, { fuell: string; rand: string }> = {
  'sicht-karte': { fuell: '#f2f5fb', rand: '#3b5b92' },
  'sicht-pille': { fuell: '#eef7f0', rand: '#3c7a4e' },
  'sicht-system': { fuell: '#ffffff', rand: '#555555' },
  'sicht-kasten': { fuell: '#ffffff', rand: '#7a808a' },
};

/** Ein Zeichen, das XML 1.0 zulaesst. */
function xmlErlaubt(cp: number): boolean {
  return cp === 0x9 || cp === 0xa || cp === 0xd || (cp >= 0x20 && cp <= 0xd7ff) || (cp >= 0xe000 && cp <= 0xfffd) || (cp >= 0x10000 && cp <= 0x10ffff);
}

/** Ersetzt jedes Zeichen, das XML 1.0 nicht zulaesst (auch einen einzelnen Surrogat), durch U+FFFD. Gleich viele Codepoints. */
function rein(s: string): string {
  let aus = '';
  for (const z of s) aus += xmlErlaubt(z.codePointAt(0) as number) ? z : '\uFFFD';
  return aus;
}

/** Maskiert fuer Text und Attributwert; Zeilenende und Tabulator als Zeichenverweis, damit sie den Parser ueberleben. */
function maske(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\r/g, '&#13;')
    .replace(/\n/g, '&#10;')
    .replace(/\t/g, '&#9;');
}

/** Bricht einen Text nach einer Zeichenzahl um: an Wortgrenzen, ein zu langes Wort mitten im Wort, nach Codepoints. Die Zeilen ergeben aneinandergereiht den Text. */
function bricheUm(text: string, kapazitaet: number): string[] {
  const k = Math.max(1, kapazitaet);
  const zeilen: string[] = [];
  let aktuell: string[] = [];
  const leer = () => {
    zeilen.push(aktuell.join(''));
    aktuell = [];
  };
  for (const wort of text.match(/\S+\s*|\s+/g) ?? []) {
    const zeichen = Array.from(wort);
    if (aktuell.length + zeichen.length <= k) {
      aktuell.push(...zeichen);
      continue;
    }
    if (aktuell.length > 0) leer();
    let rest = zeichen;
    while (rest.length > k) {
      zeilen.push(rest.slice(0, k).join(''));
      rest = rest.slice(k);
    }
    aktuell = rest;
  }
  if (aktuell.length > 0 || zeilen.length === 0) leer();
  return zeilen;
}

interface Block {
  svg: string;
  hoehe: number;
}

interface TextOptionen {
  klasse: string;
  text: string;
  x: number;
  y: number;
  breite: number;
  schrift?: number;
  fuell?: string;
  fett?: boolean;
  attribute?: string;
}

/** Ein Text, in seiner Breite umgebrochen: je Zeile ein tspan. */
function textBlock(o: TextOptionen): Block {
  const schrift = o.schrift ?? SCHRIFT;
  const kapazitaet = Math.floor(o.breite / (ZEICHENBREITE * schrift));
  const zeilen = bricheUm(o.text, kapazitaet);
  const zeilenhoehe = schrift + ZEILE_ZUSATZ;
  const tspans = zeilen.map((z, i) => `<tspan x="${o.x}" y="${o.y + schrift + i * zeilenhoehe}">${maske(z)}</tspan>`).join('');
  const svg =
    `<text class="${o.klasse}" font-size="${schrift}" fill="${o.fuell ?? FARBE_TEXT}"${o.fett ? ' font-weight="bold"' : ''} xml:space="preserve"` +
    `${o.attribute ? ' ' + o.attribute : ''}>${tspans}</text>`;
  return { svg, hoehe: zeilen.length * zeilenhoehe };
}

const standText = (s: Stand): string => {
  const name = rein(s.name);
  if (s.art === 'heute') return `${name} · heute · folgt dem Modell`;
  if (s.art === 'commit') return `${name} · Commit · fester Stand`;
  if (s.art === 'gespeichert') return `${name} · gespeichert · fester Stand`;
  return `${name} · Vorschlag`;
};

/** Prueft, was der Vertrag nicht ausdruecken kann (REQ-sicht-bild-eingabe). Wirft beim ersten Verstoss. */
function pruefeEingabe(b: SichtBefund): void {
  const doppelt = (liste: readonly string[], was: string) => {
    if (new Set(liste).size !== liste.length) throw new Error(`Befund ungültig: ${was} nennt eine Kennung zweimal`);
  };
  const uids = b.elemente.map((e) => e.uid);
  doppelt(uids, 'die Liste der Elemente');
  const schluessel = b.kanten.map((k) => JSON.stringify([k.von, k.nach, k.art]));
  doppelt(schluessel, 'die Liste der Kanten (Quelle, Ziel, Art)');
  const bekannt = new Set(uids);
  for (const e of b.elemente) {
    if (e.in !== undefined && !bekannt.has(e.in)) throw new Error(`Befund ungültig: ${e.uid} liegt in ${e.in}, das kein Element des Befunds ist`);
    doppelt(e.eltern, `die Eltern von ${e.uid}`);
    for (const p of e.eltern) {
      if (p === e.uid) throw new Error(`Befund ungültig: ${e.uid} nennt sich selbst als Elternteil`);
      if (!bekannt.has(p)) throw new Error(`Befund ungültig: Elternteil ${p} von ${e.uid} ist kein Element des Befunds`);
    }
  }
  for (const k of b.kanten) {
    doppelt(k.kennungen, `die Kennungen der Kante ${k.von} ${k.art} ${k.nach}`);
    if (!bekannt.has(k.von)) throw new Error(`Befund ungültig: Quelle ${k.von} einer Kante ist kein Element des Befunds`);
    if (!bekannt.has(k.nach)) throw new Error(`Befund ungültig: Ziel ${k.nach} einer Kante ist kein Element des Befunds`);
  }
  doppelt(b.fehlend, 'die Liste der fehlenden');
  for (const f of b.fehlend) if (bekannt.has(f)) throw new Error(`Befund ungültig: ${f} ist Element und zugleich fehlend`);
  const umgebend = new Map(b.elemente.map((e) => [e.uid, e.in]));
  for (const e of b.elemente) {
    const gesehen = new Set<string>([e.uid]);
    for (let n = umgebend.get(e.uid); n !== undefined; n = umgebend.get(n)) {
      if (gesehen.has(n)) throw new Error(`Befund ungültig: ${e.uid} erreicht sich über seine umgebenden Elemente selbst`);
      gesehen.add(n);
    }
  }
}

/** Zeichnet einen Befund als SVG. Wirft bei einem Verstoss gegen den Vertrag des Befunds; liefert sonst das Bild. */
export function sichtZeichnen(befund: unknown): SichtBild {
  const b = SichtBefundSchema.parse(befund);
  pruefeEingabe(b);

  const zweiter = b.staende[1];
  const zweiStaende = zweiter !== undefined;
  const vorschlag = zweiter !== undefined && zweiter.art === 'vorschlag' && zweiter.vorschlag === 'offen';
  const markiert = zweiStaende; // ein Stand zeichnet ohne Auszeichnung, Legende und Zaehlzeile
  const marke = (m: Marke): string | undefined => (markiert && m !== 'unveraendert' ? (vorschlag ? 'vorschlag' : m) : undefined);

  const nameVon = new Map(b.elemente.map((e) => [e.uid, e.name === '' ? rein(e.uid) : rein(e.name)]));
  const kinder = new Map<string | undefined, Element[]>();
  for (const e of b.elemente) {
    const liste = kinder.get(e.in) ?? [];
    liste.push(e);
    kinder.set(e.in, liste);
  }
  const kantenVon = new Map<string, Kante[]>();
  for (const k of b.kanten) {
    const liste = kantenVon.get(k.von) ?? [];
    liste.push(k);
    kantenVon.set(k.von, liste);
  }

  const kantenText = (k: Kante): string => {
    let t = `→ ${nameVon.get(k.nach)} · ${rein(k.art)}`;
    if (k.kennungen.length >= 2) t += ` ×${k.kennungen.length}`;
    const m = marke(k.marke);
    if (m !== undefined) t += ` ${WORT[k.marke as Exclude<Marke, 'unveraendert'>]}`;
    return t;
  };

  const zaehlText = (e: Element): string | undefined => {
    if (!zweiStaende || e.darunter === undefined) return undefined;
    const teile: string[] = [];
    if (e.darunter.hinzugekommen.length > 0) teile.push(`${e.darunter.hinzugekommen.length} neu`);
    if (e.darunter.weggefallen.length > 0) teile.push(`${e.darunter.weggefallen.length} entfällt`);
    if (e.darunter.geaendert.length > 0) teile.push(`${e.darunter.geaendert.length} geändert`);
    return teile.length > 0 ? teile.join(', ') : undefined;
  };

  /** Ein Element samt seinen Kindern an Ort x, y in Breite breite. */
  const zeichneElement = (e: Element, x: number, y: number, breite: number): Block => {
    const form =
      e.type === 'MOD' ? 'sicht-karte' : e.type === 'ACTOR' ? 'sicht-pille' : e.type === 'SYS' ? 'sicht-system' : 'sicht-kasten';
    const m = marke(e.marke);
    const farbe = m !== undefined ? AUSZEICHNUNG[m] : undefined;
    const form_ = FARBE_FORM[form];
    const tx = x + INNEN;
    const tb = breite - 2 * INNEN;
    const schrift = farbe?.schrift ?? FARBE_TEXT;
    let ty = y + LUECKE;
    const teile: string[] = [];
    const lege = (blk: Block) => {
      teile.push(blk.svg);
      ty += blk.hoehe + 2;
    };

    lege(textBlock({ klasse: 'sicht-name', text: nameVon.get(e.uid) as string, x: tx, y: ty, breite: tb, schrift: SCHRIFT_NAME, fett: true }));
    if (e.zusammengeklappt) lege(textBlock({ klasse: 'sicht-plus', text: '+', x: tx, y: ty, breite: tb, fett: true }));
    if (form === 'sicht-kasten') lege(textBlock({ klasse: 'sicht-kuerzel', text: rein(e.type), x: tx, y: ty, breite: tb, fuell: '#5b6470' }));
    if (m !== undefined) {
      lege(
        textBlock({
          klasse: 'sicht-marke',
          text: WORT[e.marke as Exclude<Marke, 'unveraendert'>],
          x: tx,
          y: ty,
          breite: tb,
          fuell: schrift,
          fett: true,
        }),
      );
    }
    if (e.eltern.length > 0) {
      const namen = e.eltern.map((p) => nameVon.get(p) as string).join(', ');
      lege(textBlock({ klasse: 'sicht-liegt-in', text: `liegt in: ${namen}`, x: tx, y: ty, breite: tb, fuell: '#5b6470' }));
    }
    const zaehl = zaehlText(e);
    if (zaehl !== undefined) {
      lege(
        textBlock({
          klasse: vorschlag ? 'sicht-zaehlung sicht-vorschlag' : 'sicht-zaehlung',
          text: zaehl,
          x: tx,
          y: ty,
          breite: tb,
          fuell: vorschlag ? AUSZEICHNUNG.vorschlag.schrift : FARBE_TEXT,
        }),
      );
    }
    for (const k of kantenVon.get(e.uid) ?? []) {
      const km = marke(k.marke);
      const attribute =
        `data-kennungen="${maske(JSON.stringify(k.kennungen.map(rein)))}"` + (km !== undefined ? ` data-marke="${km}"` : '');
      lege(
        textBlock({
          klasse: 'sicht-kante',
          text: kantenText(k),
          x: tx,
          y: ty,
          breite: tb,
          fuell: km !== undefined ? AUSZEICHNUNG[km].schrift : FARBE_TEXT,
          attribute,
        }),
      );
    }

    // Kinder: der Einzug bleibt in der Breite; wird der Rahmen dadurch zu schmal, rueckt er nicht weiter ein.
    const schmaler = breite - 2 * EINZUG;
    const einrueck = schmaler >= RAHMENBREITE_MIN;
    const kx = einrueck ? x + EINZUG : x;
    const kb = einrueck ? schmaler : breite;
    for (const kind of kinder.get(e.uid) ?? []) {
      const blk = zeichneElement(kind, kx, ty, kb);
      teile.push(blk.svg);
      ty += blk.hoehe + LUECKE;
    }

    // Nach den Kindern steht die Luecke schon unter dem letzten; ohne Kinder fehlt sie unter dem letzten Text.
    const hoehe = ty - y + (kinder.has(e.uid) ? 0 : LUECKE - 2);
    const rahmenFarbe = farbe ?? { fuell: form_.fuell, rand: form_.rand, strich: 1, schrift: FARBE_TEXT };
    const rx = form === 'sicht-pille' ? 14 : form === 'sicht-karte' ? 6 : 2;
    const rahmen =
      `<rect class="sicht-rahmen" x="${x}" y="${y}" width="${breite}" height="${hoehe}" rx="${rx}" fill="${rahmenFarbe.fuell}" stroke="${rahmenFarbe.rand}" stroke-width="${rahmenFarbe.strich}"` +
      `${form === 'sicht-system' ? ' stroke-dasharray="6 4"' : ''}/>`;
    const svg =
      `<g class="${form}" data-kennung="${maske(rein(e.uid))}"${m !== undefined ? ` data-marke="${m}"` : ''}>` + rahmen + teile.join('') + '</g>';
    return { svg, hoehe };
  };

  const aussenX = RAND;
  const aussenB = BILDBREITE - 2 * RAND;
  const teile: string[] = [];
  let y = RAND;
  const lege = (blk: Block, luecke = 2) => {
    teile.push(blk.svg);
    y += blk.hoehe + luecke;
  };

  // Kopf: je Stand ein Text, die Basis zuerst.
  for (const s of b.staende) lege(textBlock({ klasse: 'sicht-kopf', text: standText(s), x: aussenX, y, breite: aussenB, fett: true }));
  if (zweiter !== undefined && zweiter.art === 'vorschlag') {
    lege(
      textBlock({
        klasse: 'sicht-hinweis',
        text: zweiter.vorschlag === 'offen' ? 'Vorschlag, nicht im Modell' : 'Vorschlag ist übernommen',
        x: aussenX,
        y,
        breite: aussenB,
        fuell: AUSZEICHNUNG.vorschlag.schrift,
        fett: true,
      }),
    );
  }
  if (zweiStaende) {
    const eintraege: Array<[string, string]> = vorschlag
      ? [['Vorschlag', AUSZEICHNUNG.vorschlag.schrift]]
      : [
          ['neu', AUSZEICHNUNG.hinzugekommen.schrift],
          ['entfällt', AUSZEICHNUNG.weggefallen.schrift],
          ['geändert', AUSZEICHNUNG.geaendert.schrift],
        ];
    const inner: string[] = [];
    for (const [wort, fuell] of eintraege) {
      const blk = textBlock({ klasse: 'sicht-legende-text', text: wort, x: aussenX, y, breite: aussenB, fuell, fett: true });
      inner.push(blk.svg);
      y += blk.hoehe + 2;
    }
    teile.push(`<g class="sicht-legende">${inner.join('')}</g>`);
  }
  y += LUECKE;

  for (const e of kinder.get(undefined) ?? []) {
    const blk = zeichneElement(e, aussenX, y, aussenB);
    teile.push(blk.svg);
    y += blk.hoehe + LUECKE;
  }

  if (b.fehlend.length > 0) {
    const inner: string[] = [];
    const kopf = textBlock({ klasse: 'sicht-fehlend-kopf', text: 'Nicht im Stand', x: aussenX, y, breite: aussenB, fuell: FARBE_KORALLE, fett: true });
    inner.push(kopf.svg);
    y += kopf.hoehe + 2;
    for (const f of b.fehlend) {
      const blk = textBlock({ klasse: 'sicht-fehlend-kennung', text: rein(f), x: aussenX, y, breite: aussenB, fuell: FARBE_KORALLE });
      inner.push(blk.svg);
      y += blk.hoehe + 2;
    }
    teile.push(`<g class="sicht-fehlend">${inner.join('')}</g>`);
  }

  const hoehe = y + RAND;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${BILDBREITE}" height="${hoehe}" viewBox="0 0 ${BILDBREITE} ${hoehe}" font-family="Helvetica, Arial, sans-serif">` +
    teile.join('') +
    '</svg>';

  return SichtBildSchema.parse({
    svg,
    staende: b.staende.map((s) => (s.art === 'vorschlag' ? { name: s.name, art: s.art, vorschlag: s.vorschlag } : { name: s.name, art: s.art })),
    fehlend: [...b.fehlend],
  });
}
