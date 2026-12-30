/**
 * TEST-systemtest-je-anwendungsfall — jeder Anwendungsfall der Kette Frage im Bild trägt genau eine Anforderung
 * Systemtest mit Abnahme (CR-GC-1213).
 *
 * Gegenstand ist das Modell selbst, darum liest dieser Test den lebenden Snapshot und keine Kopie: ein neuer
 * Anwendungsfall der Kette ohne Systemtest soll ihn rot machen. Er liest die Datei nur.
 *
 * @author andreas@siglochconsulting
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

interface Kante {
  source: string;
  type: string;
  target: string;
}

const KETTE = 'FCHAIN-frage-im-bild';
const ELTERN_REQ = 'REQ-systemtest-je-anwendungsfall';
const { traces } = JSON.parse(readFileSync(join(__dirname, '..', 'docs', 'graph', 'graphcode.graph.json'), 'utf8')) as { traces: Kante[] };

const komponiert = (kanten: Kante[], von: string) => kanten.filter((k) => k.type === 'compose' && k.source === von).map((k) => k.target);
const anwendungsfaelle = (kanten: Kante[]) =>
  kanten.filter((k) => k.type === 'compose' && k.target === KETTE && k.source.startsWith('UC-')).map((k) => k.source);

/** Je Anwendungsfall der Kette, was fehlt oder doppelt ist; leer, wenn alles stimmt. */
function befunde(kanten: Kante[]): string[] {
  const systemtests = new Set(komponiert(kanten, ELTERN_REQ));
  return anwendungsfaelle(kanten).flatMap((uc) => {
    const anforderungen = komponiert(kanten, uc).filter((r) => systemtests.has(r));
    if (anforderungen.length !== 1) return [`${uc}: ${anforderungen.length} Anforderungen Systemtest`];
    const abnahmen = kanten.filter((k) => k.type === 'verify' && k.target === anforderungen[0]);
    return abnahmen.length > 0 ? [] : [`${uc}: ${anforderungen[0]} ohne Abnahme`];
  });
}

describe('TEST-systemtest-je-anwendungsfall', () => {
  it('jeder Anwendungsfall der Kette Frage im Bild trägt genau eine Anforderung Systemtest mit Abnahme', () => {
    expect(anwendungsfaelle(traces).length).toBeGreaterThanOrEqual(5);
    expect(befunde(traces)).toEqual([]);
  });

  it('Positivkontrolle: fehlende Anforderung, fehlende Abnahme und doppelte Anforderung werden gemeldet', () => {
    const UC = 'UC-zusammenhang-sehen';
    const REQ = 'REQ-systemtest-zusammenhang-sehen';
    const ohneAnforderung = traces.filter((k) => !(k.source === UC && k.target === REQ));
    expect(befunde(ohneAnforderung)).toEqual([`${UC}: 0 Anforderungen Systemtest`]);
    const ohneAbnahme = traces.filter((k) => !(k.type === 'verify' && k.target === REQ));
    expect(befunde(ohneAbnahme)).toEqual([`${UC}: ${REQ} ohne Abnahme`]);
    const doppelt = [...traces, { source: UC, type: 'compose', target: 'REQ-systemtest-aenderung-sehen' }];
    expect(befunde(doppelt)).toEqual([`${UC}: 2 Anforderungen Systemtest`]);
    const neuerFall = [...traces, { source: 'UC-neu', type: 'compose', target: KETTE }];
    expect(befunde(neuerFall)).toEqual(['UC-neu: 0 Anforderungen Systemtest']);
  });
});
