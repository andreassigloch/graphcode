/**
 * TEST-measurement-vector-contract (CR-GC-1276) — die Messung liefert den Messvektor nach dem
 * gebundenen Vertrag (`SteeringSnapshotSchema`), Feld für Feld.
 *
 * Geprüft wird die Ausgabe der Funktion, nicht ein Beispielwert.
 */
import { describe, it, expect } from 'vitest';
import { DEFAULT_METRIC_POLICY } from '@sigloch/contracts/se';
import { SteeringSnapshotSchema, takeSteeringSnapshot } from '../src/kernel/measure/steering-snapshot.js';
import { GraphSchema } from '@sigloch/graph-api-core';
import { ARCH_FIXTURE } from './fixtures/steering-graphs.js';

const graph = GraphSchema.parse({
  nodes: ARCH_FIXTURE.elements.map(({ id, type, name, description, ...attributes }) => ({ uid: id, type, name, description, attributes })),
  edges: ARCH_FIXTURE.traces.map(({ source, target, type }) => ({ sourceId: source, targetId: target, edgeType: type, attributes: {} })),
});

describe('TEST-measurement-vector-contract: die Messung hält ihren Vertrag', () => {
  const messung = takeSteeringSnapshot({ graph, policy: DEFAULT_METRIC_POLICY });

  it('liefert genau die Felder des Vertrags', () => {
    expect(Object.keys(messung).sort()).toEqual(Object.keys(SteeringSnapshotSchema.shape).sort());
  });

  it('jedes Feld erfüllt den Vertrag', () => {
    // Ohne Befunde prüfte die Zeile nur leere Listen.
    expect(messung.violations.length).toBeGreaterThan(0);
    expect(messung.focus.length).toBeGreaterThan(0);
    expect(messung.stages.length).toBeGreaterThan(0);
    for (const [feld, schema] of Object.entries(SteeringSnapshotSchema.shape)) {
      const ergebnis = schema.safeParse(messung[feld as keyof typeof messung]);
      expect(ergebnis.success, `${feld}: ${JSON.stringify(ergebnis.error?.issues.slice(0, 3))}`).toBe(true);
    }
  });
});
