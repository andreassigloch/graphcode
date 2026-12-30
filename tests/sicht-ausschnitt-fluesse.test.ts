/**
 * TEST-sicht-ausschnitt-fluesse (CR-GC-1209) — Integrationstest der Flüsse der Ausschnittsrechnung.
 *
 * Je Fluss ein Fall gegen das Zod-Schema aus @sigloch/graph-api-core, durch die echte Funktion aus dem gebauten Paket
 * am eingefrorenen echten Modell (Snapshot 2026-12-23): FLOW-sicht-definition (Eingang, SichtAufgeloestSchema) und
 * FLOW-sicht-ausschnitt (Ausgang, SichtAusschnitteSchema mit einem und mit zwei Ständen). Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { SichtAufgeloestSchema, SichtAusschnitteSchema, sichtAusschnitt } from '@sigloch/graph-api-core';
import { COMPOSE, aufgeloest, modell } from './helpers/sicht-modell.js';

const freigabe = { elemente: ['FUNC-evaluate-rules', 'FCHAIN-apply-gate', 'FCHAIN-steering-loop'], verschachtelung: [COMPOSE] };

describe('Ausschnittsrechnung: Flüsse gegen ihr Zod-Schema', () => {
  it('FLOW-sicht-definition: die aufgelöste Sicht besteht den Vertrag und wird angenommen, eine Sicht ohne Freigabe wirft', () => {
    const sicht = aufgeloest(modell(), freigabe);
    expect(SichtAufgeloestSchema.safeParse(sicht).success).toBe(true);
    expect(() => sichtAusschnitt(sicht)).not.toThrow();
    const ohne: Record<string, unknown> = { ...sicht };
    delete ohne.freigabe;
    expect(SichtAufgeloestSchema.safeParse(ohne).success).toBe(false);
    expect(() => sichtAusschnitt(ohne)).toThrow();
  });

  it('FLOW-sicht-ausschnitt: die Ausgabe besteht den Vertrag, mit einem Stand und mit zwei Ständen', () => {
    const sicht = aufgeloest(modell(), freigabe);
    const eins = sichtAusschnitt(sicht);
    expect(eins).toHaveLength(1);
    expect(SichtAusschnitteSchema.safeParse(eins).success).toBe(true);
    const zwei = sichtAusschnitt({ ...sicht, staende: [sicht.staende[0]!, { ...sicht.staende[0]!, name: 'Vergleich', art: 'gespeichert' }] });
    expect(zwei).toHaveLength(2);
    expect(SichtAusschnitteSchema.safeParse(zwei).success).toBe(true);
    expect(SichtAusschnitteSchema.safeParse([]).success).toBe(false);
  });
});
