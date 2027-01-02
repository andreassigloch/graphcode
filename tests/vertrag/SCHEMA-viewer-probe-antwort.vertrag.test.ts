// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-viewer-probe-antwort → src/surface/gve.ts#ViewerProbeAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ViewerProbeAntwortSchema as S } from '../../src/surface/gve.js';

const INHALT_HASH = '277d3acba6925a31d9036a507935725479ad2dd003b5d1f163648002973ead0a';

describe('Vertrag SCHEMA-viewer-probe-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"servedBy":"beispiel"})).toEqual({"servedBy":"beispiel"});
  });
  it("nimmt null an", () => {
    expect(S.parse(null)).toEqual(null);
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne servedBy", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: servedBy mit falschem Typ", () => {
    expect(S.safeParse({"servedBy":12345}).success).toBe(false);
  });
  it("servedBy: nimmt null an", () => {
    expect(S.parse({"servedBy":null})).toEqual({"servedBy":null});
  });
  it("servedBy: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"servedBy":""})).toEqual({"servedBy":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
