/**
 * TEST-aenderung-im-bild — das Bild zeichnet genau das aus, was sich zwischen zwei Ständen unterscheidet (CR-GC-1214).
 *
 * Zwei eingecheckte Stände eines Wegwerf-Repos, das Bild über `graph_sicht` eines Wegwerf-Hosts mit beiden Commits.
 * Freigegeben ist jedes Element beider Stände; was sich unterscheidet, rechnet der Test selbst aus den beiden
 * Modellen. Braucht einen Build.
 *
 * @author andreas@siglochconsulting
 */
import { isDeepStrictEqual } from 'node:util';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SichtBildSchema } from '@sigloch/graph-api-core';
import { alle, gruppe, lies, markenImBild, mitKlasse, type Knoten } from './helpers/sicht-befund.js';
import { starteSichtHost, type SichtHost } from './helpers/sicht-host.js';
import { committeModell, element, kante, type Modell } from './helpers/sicht-repo.js';

const vorher: Modell = {
  elements: [
    element('MOD-laden', 'MOD', 'Laden'),
    element('FUNC-kasse', 'FUNC', 'Kasse'),
    element('FUNC-lager', 'FUNC', 'Lager'),
    element('FUNC-versand', 'FUNC', 'Versand'),
    element('FLOW-verkauf', 'FLOW', 'Verkauf'),
    element('REQ-bestand', 'REQ', 'Bestand stimmt', { kinds: ['functional'] }),
    element('REQ-porto', 'REQ', 'Porto stimmt', { kinds: ['functional'] }),
    element('TEST-bestand', 'TEST', 'Bestandsprobe'),
  ],
  traces: [
    kante('FUNC-kasse', 'allocate', 'MOD-laden'),
    kante('FUNC-lager', 'allocate', 'MOD-laden'),
    kante('FUNC-kasse', 'io', 'FLOW-verkauf'),
    kante('FLOW-verkauf', 'io', 'FUNC-lager'),
    kante('FUNC-lager', 'satisfy', 'REQ-bestand'),
    kante('FUNC-versand', 'satisfy', 'REQ-porto'),
    kante('TEST-bestand', 'verify', 'REQ-bestand'),
  ],
};

const ohne = (m: Modell, kanten: string[]): Modell => ({ ...m, traces: m.traces.filter((t) => !kanten.includes(schluessel(t))) });
const schluessel = (t: Record<string, unknown>): string => `${String(t.source)} -${String(t.type)}-> ${String(t.target)}`;

/** Nach dem Umbau: Versand weg, Retoure neu, Lager und eine Anforderung geändert, eine Kante weg, eine neu. */
const nachher: Modell = {
  elements: [
    ...vorher.elements
      .filter((e) => e.id !== 'FUNC-versand')
      .map((e) =>
        e.id === 'FUNC-lager' ? { ...e, description: 'Führt den Bestand und bucht Rückläufer.' } : e.id === 'REQ-porto' ? { ...e, status: 'draft' } : e,
      ),
    element('FUNC-retoure', 'FUNC', 'Retoure'),
  ],
  traces: [
    ...vorher.traces.filter((t) => t.source !== 'FUNC-versand' && schluessel(t) !== 'TEST-bestand -verify-> REQ-bestand'),
    kante('FUNC-retoure', 'allocate', 'MOD-laden'),
    kante('FUNC-kasse', 'satisfy', 'REQ-bestand'),
  ],
};

/** Der Unterschied zweier Modelle, gerechnet aus den Modellen selbst: Elemente nach Kennung, Kanten nach Quelle, Art, Ziel. */
function unterschied(a: Modell, b: Modell): ReturnType<typeof markenImBild> {
  const vergleiche = (alt: Map<string, unknown>, neu: Map<string, unknown>): Record<string, string> => {
    const marken: Record<string, string> = {};
    for (const [k, v] of neu) {
      if (!alt.has(k)) marken[k] = 'hinzugekommen';
      else if (!isDeepStrictEqual(alt.get(k), v)) marken[k] = 'geaendert';
    }
    for (const k of alt.keys()) if (!neu.has(k)) marken[k] = 'weggefallen';
    return marken;
  };
  const elemente = (m: Modell) => new Map(m.elements.map((e) => [String(e.id), e]));
  const kanten = (m: Modell) => new Map(m.traces.map((t) => [schluessel(t), t]));
  return { elemente: vergleiche(elemente(a), elemente(b)), kanten: vergleiche(kanten(a), kanten(b)) };
}

describe('TEST-aenderung-im-bild', () => {
  let host: SichtHost;

  beforeAll(async () => {
    host = await starteSichtHost(vorher);
  }, 60_000);

  afterAll(async () => {
    await host?.schliessen();
  });

  /** Ein Bild zwischen zwei eingecheckten Ständen; beide kommen aus dem Commit, nicht aus dem Modell des Hosts. */
  const bild = async (basis: Modell, vergleich: Modell, freigabe: Record<string, unknown> = {}): Promise<Knoten> => {
    const ref = (m: Modell, name: string) => ({ art: 'commit', name, ref: committeModell(host.repo, m, name) });
    const elemente = [...new Set([...basis.elements, ...vergleich.elements].map((e) => String(e.id)))];
    const antwort = await host.ruf('graph_sicht', {
      anfrage: { art: 'zeigen', definition: { freigabe: { elemente, ...freigabe }, basis: ref(basis, 'alt'), vergleich: ref(vergleich, 'neu') } },
    });
    return lies(SichtBildSchema.parse(antwort).svg);
  };

  const elementeImBild = (b: Knoten): number => alle(b).filter((k) => k.attrs['data-kennung'] !== undefined).length;

  it('ausgezeichnet sind genau die Elemente und Kanten, die sich zwischen den Ständen unterscheiden', async () => {
    const erwartet = unterschied(vorher, nachher);
    expect(erwartet, 'die Stände unterscheiden sich in jeder Art').toEqual({
      elemente: { 'FUNC-retoure': 'hinzugekommen', 'FUNC-versand': 'weggefallen', 'FUNC-lager': 'geaendert', 'REQ-porto': 'geaendert' },
      kanten: {
        'FUNC-retoure -allocate-> MOD-laden': 'hinzugekommen',
        'FUNC-kasse -satisfy-> REQ-bestand': 'hinzugekommen',
        'FUNC-versand -satisfy-> REQ-porto': 'weggefallen',
        'TEST-bestand -verify-> REQ-bestand': 'weggefallen',
      },
    });
    const b = await bild(vorher, nachher);
    expect(markenImBild(b)).toEqual(erwartet);
    // Das Unveränderte ist mit im Bild, nur ohne Marke.
    expect(elementeImBild(b)).toBe(vorher.elements.length + 1);
    expect(mitKlasse(b, 'sicht-kante').filter((k) => k.attrs['data-marke'] === undefined)).toHaveLength(5);
  }, 60_000);

  it.each([
    ['weggefallen', vorher, ohne(vorher, ['TEST-bestand -verify-> REQ-bestand'])],
    ['hinzugekommen', ohne(vorher, ['TEST-bestand -verify-> REQ-bestand']), vorher],
  ])('eine einzelne Kante, %s: nur sie trägt eine Marke, kein Element', async (marke, a, b) => {
    expect(markenImBild(await bild(a, b))).toEqual({ elemente: {}, kanten: { 'TEST-bestand -verify-> REQ-bestand': marke } });
  }, 60_000);

  it('zwei gleiche Stände: alles steht im Bild, nichts ist ausgezeichnet', async () => {
    const b = await bild(vorher, { ...vorher, elements: [...vorher.elements].reverse() });
    expect(elementeImBild(b)).toBe(vorher.elements.length);
    expect(markenImBild(b)).toEqual({ elemente: {}, kanten: {} });
  }, 60_000);

  it('eine zusammengefasste Verbindung, die einen Fluss dazubekommt, ist als geändert ausgezeichnet', async () => {
    const zweiFluesse: Modell = {
      elements: [...vorher.elements, element('FLOW-storno', 'FLOW', 'Storno')],
      traces: [...vorher.traces, kante('FUNC-kasse', 'io', 'FLOW-storno'), kante('FLOW-storno', 'io', 'FUNC-lager')],
    };
    const b = await bild(vorher, zweiFluesse, { elemente: ['FUNC-kasse', 'FUNC-lager'], kantenarten: ['io'] });
    expect(markenImBild(b)).toEqual({ elemente: {}, kanten: { 'FLOW-storno': 'geaendert', 'FLOW-verkauf': 'geaendert' } });
    expect(mitKlasse(b, 'sicht-kante').map((k) => k.text)).toEqual(['→ Lager · io ×2 geändert']);
  }, 60_000);

  it('unter einem eingerollten Modul zählt das Bild, was darunter neu, entfallen und geändert ist', async () => {
    const mitVersand: Modell = { ...vorher, traces: [...vorher.traces, kante('FUNC-versand', 'allocate', 'MOD-laden')] };
    const b = await bild(mitVersand, nachher, { elemente: ['MOD-laden'], zusammengeklappt: ['MOD-laden'], verschachtelung: [{ art: 'allocate', eltern: 'ziel' }] });
    expect(mitKlasse(gruppe(b, 'MOD-laden'), 'sicht-zaehlung').map((k) => k.text)).toEqual(['1 neu, 1 entfällt, 1 geändert']);
    expect(markenImBild(b).elemente).toEqual({ 'MOD-laden': 'geaendert' });
  }, 60_000);
});
