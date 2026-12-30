/**
 * TEST-sicht-unterschied-fluesse (CR-GC-1210) — Integrationstest der Flüsse der Unterschiedsrechnung.
 *
 * Je Fluss ein Fall gegen das Zod-Schema aus @sigloch/graph-api-core, durch die echten Funktionen aus dem gebauten Paket
 * am eingefrorenen echten Modell (Snapshot 2026-12-23): FLOW-sicht-unterschied-anfrage (Eingang, SichtAusschnitteSchema,
 * erzeugt von der Ausschnittsrechnung) und FLOW-sicht-befund (Ausgang, SichtBefundSchema, ein und zwei Stände). Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { SichtAusschnitteSchema, SichtBefundSchema, sichtAusschnitt, sichtUnterschied } from '@sigloch/graph-api-core';
import { COMPOSE, aufgeloest, modell } from './helpers/sicht-modell.js';

const freigabe = { elemente: ['FUNC-evaluate-rules', 'FCHAIN-apply-gate', 'FCHAIN-steering-loop'], verschachtelung: [COMPOSE] };
const sicht = aufgeloest(modell(), freigabe);
const heute = sicht.staende[0]!;

describe('Unterschiedsrechnung: Flüsse gegen ihr Zod-Schema', () => {
  it('FLOW-sicht-unterschied-anfrage: Ausschnitte der Rechnung bestehen den Vertrag und werden angenommen, eine leere Liste wirft', () => {
    const ausschnitte = sichtAusschnitt(sicht);
    expect(SichtAusschnitteSchema.safeParse(ausschnitte).success).toBe(true);
    expect(() => sichtUnterschied(ausschnitte)).not.toThrow();
    expect(SichtAusschnitteSchema.safeParse([]).success).toBe(false);
    expect(() => sichtUnterschied([])).toThrow();
  });

  it('FLOW-sicht-befund: die Ausgabe besteht den Vertrag, mit einem Stand und mit zwei Ständen', () => {
    const eins = sichtUnterschied(sichtAusschnitt(sicht));
    expect(eins.staende).toHaveLength(1);
    expect(SichtBefundSchema.safeParse(eins).success).toBe(true);
    const zwei = sichtUnterschied(sichtAusschnitt({ ...sicht, staende: [heute, { ...heute, name: 'Vergleich', art: 'gespeichert' }] }));
    expect(zwei.staende).toHaveLength(2);
    expect(SichtBefundSchema.safeParse(zwei).success).toBe(true);
    expect(zwei.elemente.every((e) => e.marke === 'unveraendert')).toBe(true);
  });
});
