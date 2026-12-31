/**
 * Der eine Leser des vitest-JSON-Berichts (CR-GC-1186): was `test-schlupf` und der Rueckweg aus einem
 * Bericht lesen, kommt aus `leseVitestBericht`. Die Tests fahren die oeffentlichen Eingaenge
 * (`parseVitestJson`, `laufUrteil`, `dauerVon`) mit Berichten, die Dateien mit failed/skipped/todo
 * tragen, und den kaputten Bericht — der Beleg, dass kein Eingang einen Fall nach gruen rundet
 * und keiner einen unlesbaren Bericht durchwinkt.
 */
import { describe, it, expect } from 'vitest';
import { leseVitestBericht, parseVitestJson } from '../src/projections/verification-report.js';
import { dauerVon, laufUrteil } from '../src/projections/test-schlupf.js';

const datei = (name: string, status: string, faelle: string[] = [], zeit?: [number, number]) => ({
  name,
  status,
  ...(zeit ? { startTime: zeit[0], endTime: zeit[1] } : {}),
  assertionResults: faelle.map((s) => ({ status: s })),
});
const bericht = (...dateien: object[]): string => JSON.stringify({ testResults: dateien });
const rel = (abs: string): string => abs.replace('/r/', '');

describe('leseVitestBericht: Datei-Status, Fall-Status, Laufzeit', () => {
  it('traegt Status je Datei und je Fall unveraendert, die Laufzeit nur mit Start und Ende', () => {
    const dateien = leseVitestBericht(bericht(datei('/r/a.ts', 'failed', ['passed', 'failed'], [100, 350]), datei('/r/b.ts', 'passed', ['todo'])));
    expect(dateien).toEqual([
      { name: '/r/a.ts', status: 'failed', faelle: ['passed', 'failed'], dauerMs: 250 },
      { name: '/r/b.ts', status: 'passed', faelle: ['todo'] },
    ]);
    // Ohne Zeiten ist die Laufzeit unbekannt, nicht 0.
    expect('dauerMs' in dateien[1]).toBe(false);
  });

  it.each([
    ['kein JSON', 'not json', /valid JSON/],
    ['ohne testResults', '{"foo":1}', /testResults/],
    ['testResults kein Array', '{"testResults":{}}', /testResults/],
    ['Datei ohne status', JSON.stringify({ testResults: [{ name: '/r/a.ts' }] }), /status/],
    ['Datei ohne name', JSON.stringify({ testResults: [{ status: 'passed' }] }), /name/],
  ])('scheitert laut bei: %s', (_wie, raw, meldung) => {
    expect(() => leseVitestBericht(raw)).toThrow(meldung);
  });
});

describe('parseVitestJson ueber den einen Leser: todo und skipped werden nie gruen', () => {
  it('eine Datei nur mit todo-Faellen ist pending, nicht passed', () => {
    expect(parseVitestJson(bericht(datei('/r/t.ts', 'todo', ['todo', 'todo'])))).toEqual([{ file: '/r/t.ts', result: 'pending' }]);
  });

  it('eine Datei nur mit uebersprungenen Faellen ist skipped, mit einem roten Fall failed', () => {
    const roh = bericht(datei('/r/s.ts', 'skipped', ['skipped', 'pending']), datei('/r/f.ts', 'failed', ['skipped', 'failed']));
    expect(parseVitestJson(roh)).toEqual([
      { file: '/r/s.ts', result: 'skipped' },
      { file: '/r/f.ts', result: 'failed' },
    ]);
  });

  it('ein kaputter Bericht scheitert, statt eine leere Ergebnisliste zu liefern', () => {
    expect(() => parseVitestJson('{"testResults":[{"name":"/r/a.ts"}]}')).toThrow();
  });
});

describe('laufUrteil ueber den einen Leser', () => {
  const lauf = (status: number, raw: string | undefined) => ({ status, signal: null, bericht: raw });

  it('nennt nur die roten Dateien; skipped und todo sind nicht rot', () => {
    const roh = bericht(datei('/r/ok.ts', 'passed', ['passed']), datei('/r/s.ts', 'skipped', ['skipped']), datei('/r/t.ts', 'todo', ['todo']), datei('/r/rot.ts', 'failed', ['failed']));
    expect(laufUrteil(lauf(1, roh), rel)).toEqual({ beleg: true, rot: ['rot.ts'], gesamt: 4 });
  });

  it('Exit 1 ohne rote Datei im Bericht ist kein Beleg', () => {
    const urteil = laufUrteil(lauf(1, bericht(datei('/r/t.ts', 'todo', ['todo']))), rel);
    expect(urteil.beleg).toBe(false);
  });

  it('ein Bericht ohne status je Datei oder kein JSON bricht laut ab, statt gruen zu urteilen', () => {
    expect(() => laufUrteil(lauf(0, JSON.stringify({ testResults: [{ name: '/r/a.ts' }] })), rel)).toThrow();
    expect(() => laufUrteil(lauf(0, 'kein json'), rel)).toThrow();
  });
});

describe('dauerVon ueber den einen Leser', () => {
  it('summiert Auswahl und alle; eine Datei ohne Laufzeit bricht laut ab, statt als 0 zu zaehlen', () => {
    const roh = bericht(datei('/r/a.ts', 'passed', [], [0, 100]), datei('/r/b.ts', 'passed', [], [10, 40]));
    expect(dauerVon({ bericht: roh, auswahl: ['a.ts'], relativ: rel })).toEqual({ auswahlMs: 100, vollMs: 130 });
    expect(() => dauerVon({ bericht: bericht(datei('/r/a.ts', 'passed', [])), auswahl: [], relativ: rel })).toThrow(/Laufzeit/);
    expect(() => dauerVon({ bericht: '{"foo":1}', auswahl: [], relativ: rel })).toThrow();
  });
});
