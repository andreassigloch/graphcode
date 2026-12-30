/**
 * TEST-sicht-bild-form (CR-GC-1211) — Form je Typ im Bild.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtZeichnen } from '../src/projections/sicht-zeichnen.js';
import { befund, commit, el, gruppe, heute, klassen, kt, lies, mitKlasse, eigeneTexte } from './helpers/sicht-befund.js';

const bild = (b: ReturnType<typeof befund>) => lies(sichtZeichnen(b).svg);
const nurText = (g: ReturnType<typeof gruppe>, k: string) => eigeneTexte(g).filter((t) => klassen(t).includes(k));
const rahmen = (g: ReturnType<typeof gruppe>) => g.kinder.filter((n) => n.name === 'rect' && klassen(n).includes('sicht-rahmen'));

describe('Form je Typ', () => {
  const w = bild(
    befund({
      elemente: [
        el('m', 'MOD', 'Modul'),
        el('a', 'ACTOR', 'Akteur'),
        el('s', 'SYS', 'System'),
        el('f', 'FUNC', 'Funktion'),
        el('k', 'mod', 'klein'),
      ],
    }),
  );
  it('MOD Karte, ACTOR Pille, SYS System, FUNC Kasten mit Kürzel; mod ist ein Kasten mit dem Kürzel mod', () => {
    expect(klassen(gruppe(w, 'm'))).toContain('sicht-karte');
    expect(klassen(gruppe(w, 'a'))).toContain('sicht-pille');
    expect(klassen(gruppe(w, 's'))).toContain('sicht-system');
    for (const u of ['m', 'a', 's']) expect(nurText(gruppe(w, u), 'sicht-kuerzel')).toHaveLength(0);
    expect(klassen(gruppe(w, 'f'))).toContain('sicht-kasten');
    expect(nurText(gruppe(w, 'f'), 'sicht-kuerzel').map((t) => t.text)).toEqual(['FUNC']);
    expect(klassen(gruppe(w, 'k'))).toContain('sicht-kasten');
    expect(nurText(gruppe(w, 'k'), 'sicht-kuerzel').map((t) => t.text)).toEqual(['mod']);
  });

  it('jede Gruppe hat genau ein eigenes Rechteck sicht-rahmen, nur das des SYS mit stroke-dasharray', () => {
    for (const u of ['m', 'a', 's', 'f', 'k']) {
      const r = rahmen(gruppe(w, u));
      expect(r).toHaveLength(1);
      expect('stroke-dasharray' in r[0].attrs).toBe(u === 's');
    }
  });
});

describe('Name, Plus und liegt in', () => {
  it('ein MOD im Rahmen eines FUNC liegt in dessen Gruppe', () => {
    const x = bild(befund({ elemente: [el('f', 'FUNC', 'F'), el('m', 'MOD', 'M', { in: 'f' })] }));
    expect(gruppe(gruppe(x, 'f'), 'm').name).toBe('g');
  });

  it('Plus nur am zusammengeklappten; Name leer ist die Kennung; Leerzeichen bleibt Leerzeichen', () => {
    const x = bild(
      befund({
        elemente: [
          el('zu', 'FUNC', 'Zu', { zusammengeklappt: true }),
          el('auf', 'FUNC', 'Auf'),
          el('leer', 'FUNC', ''),
          el('blank', 'FUNC', ' '),
        ],
      }),
    );
    expect(nurText(gruppe(x, 'zu'), 'sicht-plus').map((t) => t.text)).toEqual(['+']);
    expect(nurText(gruppe(x, 'zu'), 'sicht-name').map((t) => t.text)).toEqual(['Zu']);
    expect(nurText(gruppe(x, 'auf'), 'sicht-plus')).toHaveLength(0);
    expect(nurText(gruppe(x, 'leer'), 'sicht-name').map((t) => t.text)).toEqual(['leer']);
    expect(nurText(gruppe(x, 'blank'), 'sicht-name').map((t) => t.text)).toEqual([' ']);
  });

  it('liegt in: Doppelpunkt, Leerzeichen, alle Namen mit Komma, in der Reihenfolge des Befunds; leerer Name als Kennung; ohne Eltern keine Zeile', () => {
    const x = bild(
      befund({
        elemente: [
          el('p2', 'FUNC', 'Zweiter'),
          el('p1', 'FUNC', ''),
          el('k', 'MOD', 'Kind', { eltern: ['p2', 'p1'] }),
          el('z', 'FUNC', 'Zu', { zusammengeklappt: true }),
          el('k2', 'MOD', 'Kind2', { eltern: ['z'] }),
        ],
      }),
    );
    expect(nurText(gruppe(x, 'k'), 'sicht-liegt-in').map((t) => t.text)).toEqual(['liegt in: Zweiter, p1']);
    expect(nurText(gruppe(x, 'k2'), 'sicht-liegt-in').map((t) => t.text)).toEqual(['liegt in: Zu']);
    expect(nurText(gruppe(x, 'p2'), 'sicht-liegt-in')).toHaveLength(0);
    expect(mitKlasse(x, 'sicht-liegt-in')).toHaveLength(2);
  });

  it('in einer Gruppe mit allem stehen Name, Pluszeichen, Kürzel, Wort der Marke, liegt in, Zählzeile, Kantenzeile und Kind in dieser Folge', () => {
    const x = bild(
      befund({
        staende: [heute, commit],
        elemente: [
          el('v', 'FUNC', 'Vater'),
          el('e', 'FUNC', 'Ein', {
            zusammengeklappt: true,
            marke: 'geaendert',
            eltern: ['v'],
            darunter: { hinzugekommen: ['h1'], weggefallen: [], geaendert: [] },
          }),
          el('kind', 'REQ', 'Kind', { in: 'e' }),
        ],
        kanten: [kt('e', 'v', 'x', ['k1'])],
      }),
    );
    const g = gruppe(x, 'e');
    const folge = g.kinder.map((n) => (n.name === 'rect' ? 'rahmen' : n.name === 'g' ? 'kind' : klassen(n)[0]));
    expect(folge).toEqual(['rahmen', 'sicht-name', 'sicht-plus', 'sicht-kuerzel', 'sicht-marke', 'sicht-liegt-in', 'sicht-zaehlung', 'sicht-kante', 'kind']);
  });
});
