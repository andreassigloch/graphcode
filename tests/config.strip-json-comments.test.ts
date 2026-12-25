/**
 * CR-GC-1179 — `stripJsonComments(text)`: JSONC → JSON für `graphcode.config.jsonc`.
 *
 * Geprüft wird die Ausgabe an Eingaben, die der Scanner richtig trennen muss: Kommentar gegen
 * Textliteral, Zeilenzählung, abschließende Kommas. Jeder Fall nimmt eine andere Zeile des Scanners
 * aus dem Weg, wenn sie fehlt.
 */
import { describe, it, expect } from 'vitest';
import { stripJsonComments, StripJsonCommentsAntwortSchema } from '../src/kernel/config.js';

describe('stripJsonComments', () => {
  it('entfernt einen Zeilenkommentar bis zum Zeilenende und lässt den Zeilenumbruch stehen', () => {
    const aus = stripJsonComments('{ "a": 1 // Begründung\n}');
    expect(aus).toBe('{ "a": 1 \n}');
    expect(StripJsonCommentsAntwortSchema.safeParse(aus).success).toBe(true);
  });

  it('entfernt einen Blockkommentar und behält dessen Zeilenumbrüche, damit Fehlermeldungen die Zeile treffen', () => {
    const aus = stripJsonComments('{ /* eins\nzwei\ndrei */ "a": 1 }');
    expect(aus).toBe('{ \n\n "a": 1 }');
    expect(aus.split('\n')).toHaveLength(3);
  });

  it('lässt Kommentarzeichen innerhalb eines Textes stehen, auch hinter einem maskierten Anführungszeichen', () => {
    const text = '{ "url": "https://example.test/x", "m": "a /* b */ c", "q": "sagt \\" // nicht", "n": 1 }';
    const aus = stripJsonComments(text);
    expect(aus).toBe(text);
    expect(JSON.parse(aus)).toEqual({ url: 'https://example.test/x', m: 'a /* b */ c', q: 'sagt " // nicht', n: 1 });
  });

  it('entfernt abschließende Kommas vor } und ], auch über Leerraum und Zeilen, und lässt Kommas dazwischen', () => {
    const aus = stripJsonComments('{ "a": [1, 2, ], "b": { "c": 3,\n  },\n}');
    expect(JSON.parse(aus)).toEqual({ a: [1, 2], b: { c: 3 } });
    expect(stripJsonComments('[1,2]')).toBe('[1,2]');
  });

  it('nimmt das Komma mit, das nach dem Entfernen eines Kommentars vor der Klammer steht', () => {
    const aus = stripJsonComments('{\n  "a": 1, // Grund\n}');
    expect(JSON.parse(aus)).toEqual({ a: 1 });
  });

  it('gibt Text ohne Kommentar und Komma unverändert zurück', () => {
    const text = '{"a":1,"b":[true,null]}';
    expect(stripJsonComments(text)).toBe(text);
    expect(stripJsonComments('')).toBe('');
  });
});
