/**
 * TEST-sicht-bild-nennt-stand (CR-GC-1211) — Abnahme Bild nennt seinen Stand.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtZeichnen } from '../src/projections/sicht-zeichnen.js';
import { befund, lies, mitKlasse } from './helpers/sicht-befund.js';

const kopf = (svg: string) => mitKlasse(lies(svg), 'sicht-kopf').map((t) => t.text);

describe('Kopf der Stände', () => {
  it('zwei Stände: zwei Texte, die Basis zuerst; heute mit Zusatz folgt dem Modell, Commit mit fester Stand', () => {
    const bild = sichtZeichnen(befund({ staende: [{ name: 'Arbeitsstand', art: 'heute' }, { name: 'Alt', art: 'commit' }] }));
    expect(kopf(bild.svg)).toEqual(['Arbeitsstand · heute · folgt dem Modell', 'Alt · Commit · fester Stand']);
  });

  it('gespeichert endet auf fester Stand, ein Vorschlag auf Vorschlag ohne Zusatz und ohne offen oder übernommen', () => {
    const offen = sichtZeichnen(befund({ staende: [{ name: 'S', art: 'gespeichert' }, { name: 'V', art: 'vorschlag', vorschlag: 'offen' }] }));
    expect(kopf(offen.svg)).toEqual(['S · gespeichert · fester Stand', 'V · Vorschlag']);
    const uebernommen = sichtZeichnen(befund({ staende: [{ name: 'S', art: 'heute' }, { name: 'V', art: 'vorschlag', vorschlag: 'uebernommen' }] }));
    expect(kopf(uebernommen.svg)[1]).toBe('V · Vorschlag');
  });

  it('das Feld der Stände nennt dieselben Angaben unverändert in derselben Reihenfolge, auch das Merkmal eines Vorschlags', () => {
    const staende = [{ name: 'S', art: 'commit' }, { name: 'V', art: 'vorschlag', vorschlag: 'uebernommen' }];
    expect(sichtZeichnen(befund({ staende: staende as never })).staende).toEqual(staende);
    const eins = [{ name: 'Nur', art: 'heute' }];
    expect(sichtZeichnen(befund({ staende: eins as never })).staende).toEqual(eins);
  });
});
