// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-viewer-probe-anfrage → src/surface/gve.ts#ViewerProbeAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ViewerProbeAnfrageSchema as S } from '../../src/surface/gve.js';

const INHALT_HASH = 'fc83c919168f34ffd49cc97b9d7d1474c54ec8b4b202b4b876ac7dfe673f58d3';

const fn = (): number => 1;

describe('Vertrag SCHEMA-viewer-probe-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"url":"beispiel","fetchImpl":fn})).toEqual({"url":"beispiel","fetchImpl":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne url", () => {
    expect(S.safeParse({"fetchImpl":fn}).success).toBe(false);
  });
  it("lehnt ab: url mit falschem Typ", () => {
    expect(S.safeParse({"url":12345,"fetchImpl":fn}).success).toBe(false);
  });
  it("url: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"url":"","fetchImpl":fn})).toEqual({"url":"","fetchImpl":expect.any(Function)});
  });
  it("nimmt an ohne fetchImpl (optional)", () => {
    expect(S.parse({"url":"beispiel"})).toEqual({"url":"beispiel"});
  });
  it("lehnt ab: fetchImpl mit falschem Typ", () => {
    expect(S.safeParse({"url":"beispiel","fetchImpl":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
