/**
 * TEST-sicht-ausschnitt-eingabe (CR-GC-1209) — Ausschnittsrechnung prüft ihre Eingabe.
 *
 * Läuft gegen das gebaute Paket @sigloch/graph-api-core am eingefrorenen echten Modell (Snapshot 2026-12-23):
 * Verstöße gegen den Vertrag der aufgelösten Sicht, eine doppelte Kennung, io als Verschachtelungsart und dieselbe
 * Verschachtelungsart zweimal lassen die Rechnung werfen; das Ergebnis besteht den Vertrag der Ausschnitte; die Eingabe bleibt unverändert.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { SichtAusschnitteSchema, sichtAusschnitt } from '@sigloch/graph-api-core';
import { COMPOSE, aufgeloest, modell } from './helpers/sicht-modell.js';

const frei = { elemente: ['FUNC-evaluate-rules', 'FCHAIN-apply-gate'], verschachtelung: [COMPOSE] };

describe('Ausschnittsrechnung: prüft ihre Eingabe', () => {
  it('wirft bei einer Sicht ohne Stand, bei einer doppelten Kennung im Graphen und bei einem Knoten mit leerer Kennung', () => {
    expect(() => sichtAusschnitt({ ...aufgeloest(modell(), frei), staende: [] })).toThrow();
    const doppelt = { nodes: [...modell().nodes, modell().nodes[0]!], edges: modell().edges };
    expect(() => sichtAusschnitt(aufgeloest(doppelt, frei))).toThrow();
    const leer = { nodes: [...modell().nodes, { uid: '', type: 'FUNC', name: 'x', attributes: {} }], edges: modell().edges };
    expect(() => sichtAusschnitt(aufgeloest(leer, frei))).toThrow();
  });

  it('wirft bei io als Verschachtelungsart und bei derselben Verschachtelungsart zweimal', () => {
    expect(() => sichtAusschnitt(aufgeloest(modell(), { ...frei, verschachtelung: [{ art: 'io', eltern: 'quelle' }] }))).toThrow();
    expect(() => sichtAusschnitt(aufgeloest(modell(), { ...frei, verschachtelung: [COMPOSE, COMPOSE] }))).toThrow();
  });

  it('besteht den Vertrag der Ausschnitte und lässt die aufgelöste Sicht unverändert', () => {
    const sicht = aufgeloest(modell(), frei);
    const vorher = structuredClone(sicht);
    const ausschnitte = sichtAusschnitt(sicht);
    expect(SichtAusschnitteSchema.safeParse(ausschnitte).success).toBe(true);
    expect(sicht).toEqual(vorher);
  });
});
