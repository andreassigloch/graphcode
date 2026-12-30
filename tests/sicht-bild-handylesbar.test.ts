/**
 * TEST-sicht-bild-handylesbar (CR-GC-1211) — Abnahme Bild ist handylesbar.
 *
 * Gelesen nach dem Parsen des SVG als XML. Die drei Invarianten (Bildbreite, Schriftgröße, Rahmenbreite) prüft der
 * Test gegen die Schemata aus @sigloch/graph-api-core, nicht gegen eigene Zahlen; nur der Faktor 0,6 der Zeichenbreite
 * steht in der Anforderung selbst.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { SichtBildbreiteSchema, SichtRahmenbreiteSchema, SichtSchriftgroesseSchema } from '@sigloch/graph-api-core';
import { sichtZeichnen } from '../src/projections/sicht-zeichnen.js';
import { alle, befund, commit, el, gruppe, heute, klassen, kt, lies, type Knoten } from './helpers/sicht-befund.js';

const ZEICHENBREITE = 0.6;
const zahl = (s: string | undefined): number => {
  expect(s).toMatch(/^-?\d+(\.\d+)?$/);
  return Number(s);
};
const codepoints = (s: string) => Array.from(s).length;
const wort = (n: number, z = 'w') => z.repeat(n);

/** Jeder Text mit der Breite seines Rahmens (der nächste umgebende mit Rechteck sicht-rahmen, sonst das Bild). */
function textMitRahmen(w: Knoten, bildbreite: number): Array<{ text: Knoten; breite: number }> {
  const aus: Array<{ text: Knoten; breite: number }> = [];
  const geh = (k: Knoten, breite: number) => {
    const r = k.kinder.find((n) => n.name === 'rect' && klassen(n).includes('sicht-rahmen'));
    const b = r ? zahl(r.attrs.width) : breite;
    for (const kind of k.kinder) {
      if (kind.name === 'text') aus.push({ text: kind, breite: b });
      else geh(kind, b);
    }
  };
  geh(w, bildbreite);
  return aus;
}

const lang = (n: number) => Array.from({ length: n }, (_, i) => `Wort${i % 10}`).join(' ').slice(0, n);
const passt = (w: Knoten) => {
  for (const { text, breite } of textMitRahmen(w, zahl(w.attrs.width))) {
    const cap = Math.floor(breite / (ZEICHENBREITE * zahl(text.attrs['font-size'])));
    for (const z of text.zeilen) expect(codepoints(z)).toBeLessThanOrEqual(cap);
  }
};

describe('Breite, Schrift, Stilblatt', () => {
  const b = befund({
    staende: [{ name: wort(80, 'S'), art: 'heute' }, commit],
    elemente: [
      el('top', 'MOD', wort(80, 'N')),
      ...Array.from({ length: 39 }, (_, i) =>
        el(`e${String(i).padStart(2, '0')}`, 'FUNC', i === 0 ? `${wort(70)} und Rest` : `Element ${i}`, { in: i === 0 ? 'top' : `e${String(i - 1).padStart(2, '0')}`, marke: i % 3 === 0 ? 'geaendert' : 'unveraendert' }),
      ),
    ],
    kanten: [kt('top', 'e05', 'verknuepft-mit-langer-art', ['k'])],
    fehlend: [wort(80, 'F')],
  });
  const w = lies(sichtZeichnen(b).svg);

  it('width ist eine Zahl ohne Einheit, gleich der Breite der viewBox, und besteht das Schema der Bildbreite', () => {
    expect(SichtBildbreiteSchema.safeParse(zahl(w.attrs.width)).success).toBe(true);
    expect(w.attrs.viewBox.split(' ')[2]).toBe(w.attrs.width);
    expect(zahl(w.attrs.height)).toBeGreaterThan(0);
  });
  it('jeder Text trägt font-size als Zahl, die das Schema der Schriftgröße besteht', () => {
    const texte = alle(w).filter((n) => n.name === 'text');
    expect(texte.length).toBeGreaterThan(40);
    for (const t of texte) expect(SichtSchriftgroesseSchema.safeParse(zahl(t.attrs['font-size'])).success).toBe(true);
  });
  it('kein Stilblatt, kein transform, jedes Rechteck mit Zahlen für x, y, width, height', () => {
    expect(alle(w).some((n) => n.name === 'style')).toBe(false);
    expect(alle(w).some((n) => 'transform' in n.attrs)).toBe(false);
    for (const r of alle(w).filter((n) => n.name === 'rect')) for (const a of ['x', 'y', 'width', 'height']) zahl(r.attrs[a]);
  });
  it('jedes Rechteck liegt im Bild, die Höhe reicht unter das unterste', () => {
    const breite = zahl(w.attrs.width);
    const rects = alle(w).filter((n) => n.name === 'rect');
    for (const r of rects) {
      expect(zahl(r.attrs.x)).toBeGreaterThanOrEqual(0);
      expect(zahl(r.attrs.x) + zahl(r.attrs.width)).toBeLessThanOrEqual(breite);
    }
    expect(zahl(w.attrs.height)).toBeGreaterThan(Math.max(...rects.map((r) => zahl(r.attrs.y) + zahl(r.attrs.height))));
  });
  it('jede Zeile hat höchstens so viele Zeichen, wie bei 0,6 der Schriftgröße in die Breite ihres Rahmens passen; die Zeilen ergeben den Wortlaut', () => {
    passt(w);
    const name = gruppe(w, 'top').kinder.find((n) => n.name === 'text')!;
    expect(name.zeilen.length).toBeGreaterThan(1);
    expect(name.text).toBe(wort(80, 'N'));
    const wortElement = gruppe(w, 'e00').kinder.find((n) => n.name === 'text')!;
    expect(wortElement.zeilen.length).toBeGreaterThan(1);
    expect(wortElement.text).toBe(`${wort(70)} und Rest`);
  });
  it('Kantenzeile mit Ziel von 80 Zeichen, liegt in mit vier langen Namen, Kopf mit Standname von 80 und fehlende Kennung von 80 brechen um und ergeben aneinandergereiht den Wortlaut', () => {
    const lang80 = (z: string) => z.repeat(80);
    const w2 = lies(
      sichtZeichnen(
        befund({
          staende: [{ name: lang80('K'), art: 'heute' }],
          elemente: [
            el('q', 'FUNC', 'Q'),
            el('z', 'FUNC', lang80('Z')),
            el('p1', 'FUNC', lang(60)),
            el('p2', 'FUNC', lang(61)),
            el('p3', 'FUNC', lang(62)),
            el('p4', 'FUNC', lang(63)),
            el('k', 'FUNC', 'K', { eltern: ['p1', 'p2', 'p3', 'p4'] }),
          ],
          kanten: [kt('q', 'z', 'art', ['x'])],
          fehlend: [lang80('F')],
        }),
      ).svg,
    );
    const sucht = (k: string) => alle(w2).filter((n) => n.name === 'text' && klassen(n).includes(k));
    const erwartet: Array<[string, string]> = [
      ['sicht-kante', `→ ${lang80('Z')} · art`],
      ['sicht-liegt-in', `liegt in: ${[lang(60), lang(61), lang(62), lang(63)].join(', ')}`],
      ['sicht-kopf', `${lang80('K')} · heute · folgt dem Modell`],
      ['sicht-fehlend-kennung', lang80('F')],
    ];
    for (const [klasse, text] of erwartet) {
      const t = sucht(klasse)[0];
      expect(t.zeilen.length).toBeGreaterThan(1);
      expect(t.text).toBe(text);
    }
    passt(w2);
  });
});

describe('Zeichen außerhalb der Grundebene und Namen aus der Messung', () => {
  it('ein Name aus 90 Zeichen außerhalb der Grundebene bricht zwischen zwei Zeichen und nie in einem', () => {
    const name = '😀'.repeat(90);
    const t = gruppe(lies(sichtZeichnen(befund({ elemente: [el('a', 'FUNC', name)] })).svg), 'a').kinder.find((n) => n.name === 'text')!;
    expect(t.zeilen.length).toBeGreaterThan(1);
    expect(t.text).toBe(name);
    for (const z of t.zeilen) expect(Array.from(z).every((c) => c === '😀')).toBe(true);
  });
  it('Namen der Messung: 1145 Zeichen und ein Wort von 60 Zeichen brechen um, laufen nicht aus dem Rahmen und bleiben vollständig', () => {
    const langer = lang(1145);
    const mit60 = `Vorspann ${wort(60, 'x')} Nachspann`;
    const w = lies(sichtZeichnen(befund({ elemente: [el('a', 'FUNC', langer), el('b', 'FUNC', mit60)] })).svg);
    expect(gruppe(w, 'a').kinder.find((n) => n.name === 'text')!.text).toBe(langer);
    expect(gruppe(w, 'b').kinder.find((n) => n.name === 'text')!.text).toBe(mit60);
    passt(w);
  });
});

describe('Verschachtelung', () => {
  it('bei 20 Stufen besteht jeder Rahmen das Schema der Rahmenbreite, keiner ragt über die Breite, jedes Element liegt in der Gruppe seines umgebenden', () => {
    const elemente = Array.from({ length: 21 }, (_, i) => el(`s${i}`, 'FUNC', `Stufe ${i}`, i === 0 ? {} : { in: `s${i - 1}` }));
    const w = lies(sichtZeichnen(befund({ elemente })).svg);
    const breite = zahl(w.attrs.width);
    const rahmen = alle(w).filter((n) => n.name === 'rect' && klassen(n).includes('sicht-rahmen'));
    expect(rahmen).toHaveLength(21);
    for (const r of rahmen) {
      expect(SichtRahmenbreiteSchema.safeParse(zahl(r.attrs.width)).success).toBe(true);
      expect(zahl(r.attrs.x) + zahl(r.attrs.width)).toBeLessThanOrEqual(breite);
    }
    for (let i = 1; i < 21; i++) expect(gruppe(gruppe(w, `s${i - 1}`), `s${i}`).name).toBe('g');
  });
  it('der Einzug rückt ab dem Rahmen, der sonst zu schmal würde, nicht weiter ein', () => {
    const elemente = Array.from({ length: 30 }, (_, i) => el(`s${i}`, 'FUNC', `S${i}`, i === 0 ? {} : { in: `s${i - 1}` }));
    const w = lies(sichtZeichnen(befund({ elemente })).svg);
    const x = alle(w).filter((n) => n.name === 'rect' && klassen(n).includes('sicht-rahmen')).map((r) => zahl(r.attrs.x));
    expect(x[1]).toBeGreaterThan(x[0]);
    expect(x[29]).toBe(x[28]);
  });
});

describe('Größe', () => {
  it('ein Befund mit 300 Elementen ergibt 300 Träger von data-kennung; die Höhe wächst mit dem Inhalt ohne Grenze', () => {
    const viele = (n: number) => befund({ elemente: Array.from({ length: n }, (_, i) => el(`e${String(i).padStart(4, '0')}`, 'FUNC', `Element ${i}`)) });
    const w = lies(sichtZeichnen(viele(300)).svg);
    expect(alle(w).filter((n) => 'data-kennung' in n.attrs)).toHaveLength(300);
    expect(zahl(lies(sichtZeichnen(viele(600)).svg).attrs.height)).toBeGreaterThan(zahl(w.attrs.height));
  });
  it('die Breite ist auch beim leeren Befund und bei zwei Ständen die Bildbreite', () => {
    const leer = lies(sichtZeichnen(befund()).svg);
    expect(SichtBildbreiteSchema.safeParse(zahl(leer.attrs.width)).success).toBe(true);
    expect(lies(sichtZeichnen(befund({ staende: [heute, commit] })).svg).attrs.width).toBe(leer.attrs.width);
  });
});
