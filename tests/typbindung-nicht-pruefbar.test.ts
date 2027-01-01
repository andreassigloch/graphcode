/**
 * TEST-typbindung-nicht-pruefbar (CR-GC-1260) — die Abweisung nennt je Fall Funktion und Grund.
 */
import { describe, expect, it } from 'vitest';
import { TypbindungNichtPruefbar, TypbindungNichtPruefbarSchema } from '../src/projections/typbindung.js';

describe('TypbindungNichtPruefbar', () => {
  it('nennt je Fall Funktion und Grund, eine Zeile je Fall', () => {
    const faelle = [
      { func: 'FUNC-a', grund: 'kein Fluss' },
      { func: 'FUNC-b', grund: 'zwei Anfragen' },
    ];
    const fehler = TypbindungNichtPruefbarSchema.parse(new TypbindungNichtPruefbar({ faelle }));
    expect(fehler).toEqual({ name: 'TypbindungNichtPruefbar', faelle, message: 'FUNC-a: kein Fluss\nFUNC-b: zwei Anfragen' });
  });

  it('lehnt eine Abweisung ohne Fall ab', () => {
    expect(() => new TypbindungNichtPruefbar({ faelle: [] })).toThrow();
  });
});
