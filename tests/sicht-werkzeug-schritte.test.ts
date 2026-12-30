/**
 * TEST-sicht-werkzeug-schritte (CR-GC-1212) — Integrationstest des Werkzeugs `graph_sicht` am Modell eines Wegwerf-Repos.
 *
 * Jede der vier Übergaben besteht die Prüfung gegen den Vertrag ihres Flusses, keiner der Schritte ruft einen
 * anderen, die Antwort ist genau ein Bild oder genau eine Rückmeldung. Durch das echte Werkzeug im echten Host;
 * die Schemata werden beobachtet (der Spion ruft durch), nichts wird ersetzt.
 *
 * @author andreas@siglochconsulting
 */
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { SichtAufgeloestSchema, SichtAusschnitteSchema, SichtBefundSchema, SichtBildSchema, SichtRueckmeldungSchema } from '@sigloch/graph-api-core';
import { SichtAblageAnfrageSchema } from '../src/projections/sicht-ablage-contract.js';
import { FREIGABE, aufraeumen } from './helpers/sicht-repo.js';
import { startHost, type WerkzeugHost } from './helpers/sicht-werkzeug.js';

let host: WerkzeugHost;
beforeAll(async () => {
  host = await startHost();
});
afterAll(async () => {
  await host.schliessen();
  aufraeumen();
});
afterEach(() => vi.restoreAllMocks());

const definition = { freigabe: FREIGABE, basis: { art: 'heute' as const, name: 'Heute' } };
const zeigen = { anfrage: { art: 'zeigen' as const, definition } };
const zweiStaende = { anfrage: { art: 'zeigen' as const, definition: { ...definition, vergleich: { art: 'commit' as const, name: 'Damals', ref: 'HEAD' } } } };

function beobachte() {
  return {
    ablage: vi.spyOn(SichtAblageAnfrageSchema, 'parse'),
    aufgeloest: vi.spyOn(SichtAufgeloestSchema, 'parse'),
    ausschnitte: vi.spyOn(SichtAusschnitteSchema, 'parse'),
    befund: vi.spyOn(SichtBefundSchema, 'parse'),
    bild: vi.spyOn(SichtBildSchema, 'parse'),
  };
}

describe('graph_sicht: die Schritte des Werkzeugs', () => {
  it('das Werkzeug steht in der Werkzeugliste des Hosts und in der Anleitung (graph_help)', async () => {
    expect(Object.keys(host.registry)).toContain('graph_sicht');
    const hilfe = await host.registry['graph_help'].handler({ token: 'graph_sicht' });
    expect(hilfe).toMatchObject({ id: 'graph_sicht', kind: 'tool' });
  });

  it('jede der vier Übergaben wird gegen den Vertrag ihres Flusses geparst, in der Reihenfolge der Kette', async () => {
    const spion = beobachte();
    const bild = await host.registry['graph_sicht'].handler(zweiStaende);
    // 1. Anfrage mit Umgebung herein (FLOW-sicht-ablage-anfrage)
    expect(spion.ablage).toHaveBeenCalled();
    const [uebergabe] = spion.ablage.mock.calls[0]!;
    expect(uebergabe).toMatchObject({ anfrage: zweiStaende.anfrage, umgebung: { repoRoot: host.repo, systemId: 'wegwerf' } });
    // 2. aufgelöste Sicht (FLOW-sicht-ablage-aufgeloest), 3. Ausschnitte (FLOW-sicht-ausschnitt), 4. Befund (FLOW-sicht-befund), Bild (FLOW-sicht-zeichnen-bild)
    for (const s of [spion.aufgeloest, spion.ausschnitte, spion.befund, spion.bild]) expect(s).toHaveBeenCalled();
    const [letztes] = spion.bild.mock.calls.at(-1)!;
    expect(letztes).toEqual(bild);
    const erste = (s: { mock: { invocationCallOrder: number[] } }) => s.mock.invocationCallOrder[0]!;
    expect(erste(spion.ablage)).toBeLessThan(erste(spion.aufgeloest));
    expect(erste(spion.aufgeloest)).toBeLessThan(erste(spion.ausschnitte));
    expect(erste(spion.ausschnitte)).toBeLessThan(erste(spion.befund));
    expect(erste(spion.befund)).toBeLessThan(erste(spion.bild));
  });

  it('die Antwort ist genau ein Bild oder genau eine Rückmeldung, nie beides', async () => {
    const bild = await host.registry['graph_sicht'].handler(zeigen);
    expect(SichtBildSchema.safeParse(bild).success).toBe(true);
    expect(SichtRueckmeldungSchema.safeParse(bild).success).toBe(false);
    const meldung = await host.registry['graph_sicht'].handler({ anfrage: { art: 'aufrufen' as const, name: 'gibt-es-nicht' } });
    expect(SichtRueckmeldungSchema.safeParse(meldung).success).toBe(true);
    expect(SichtBildSchema.safeParse(meldung).success).toBe(false);
    const abgelegt = await host.registry['graph_sicht'].handler({ anfrage: { art: 'ablegen' as const, name: 'meine', definition } });
    expect(abgelegt).toMatchObject({ art: 'abgelegt', name: 'meine' });
    expect(SichtBildSchema.safeParse(abgelegt).success).toBe(false);
  });

  it('eine Rückmeldung der Ablage beendet den Durchlauf: Ausschnitt, Unterschied und Zeichner werden nicht erreicht', async () => {
    const spion = beobachte();
    await host.registry['graph_sicht'].handler({ anfrage: { art: 'aufrufen' as const, name: 'gibt-es-nicht' } });
    expect(spion.ablage).toHaveBeenCalled();
    for (const s of [spion.ausschnitte, spion.befund, spion.bild]) expect(s).not.toHaveBeenCalled();
  });

  it('ein Verstoß gegen den Vertrag der Anfrage wirft, es kommt weder Bild noch Rückmeldung', async () => {
    await expect(host.registry['graph_sicht'].handler({ anfrage: { art: 'loeschen', name: 'x' } } as never)).rejects.toThrow();
    await expect(host.registry['graph_sicht'].handler({} as never)).rejects.toThrow();
  });

  it('keiner der vier Schritte ruft einen anderen: kein Schritt importiert einen Nachbarn oder das Werkzeug', () => {
    const quelle = (pfad: string) => readFileSync(new URL(pfad, import.meta.url), 'utf8');
    const importe = (text: string) => [...text.matchAll(/^(?:import|export)\b[^;]*?from\s+'([^']+)'/gms)].map((m) => m[1]!);
    const nachbarn = ['sicht-werkzeug', 'sicht-zeichnen', 'sicht-ablage.js', 'sicht-ausschnitt', 'sicht-unterschied'];
    const ablage = importe(quelle('../src/projections/sicht-ablage.ts'));
    const zeichner = importe(quelle('../src/projections/sicht-zeichnen.ts'));
    for (const liste of [ablage, zeichner]) {
      expect(ablage.length).toBeGreaterThan(0);
      expect(liste.filter((i) => nachbarn.some((n) => i.includes(n)))).toEqual([]);
    }
    // Ausschnitt und Unterschied (im Graph-Kern): der Unterschied nimmt nur Hilfen der Ordnung, ruft die Rechnung des Ausschnitts nicht.
    const unterschied = quelle('../node_modules/@sigloch/graph-api-core/dist/sicht-unterschied.js');
    const ausschnitt = quelle('../node_modules/@sigloch/graph-api-core/dist/sicht-ausschnitt.js');
    expect(unterschied).not.toMatch(/\bsichtAusschnitt\s*\(/);
    expect(ausschnitt).not.toMatch(/\bsichtUnterschied\s*\(|\bsichtZeichnen\s*\(|\bsichtAblage\s*\(/);
    // Das Werkzeug ist die eine Stelle, die die Schritte kennt.
    const werkzeug = importe(quelle('../src/projections/sicht-werkzeug.ts')).join(' ');
    expect(werkzeug).toMatch(/sicht-ablage\.js/);
    expect(werkzeug).toMatch(/sicht-zeichnen\.js/);
  });
});
