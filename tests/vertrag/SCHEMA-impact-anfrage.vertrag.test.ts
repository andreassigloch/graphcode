// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-impact-anfrage → src/kernel/harness-handle-contract.ts#ImpactAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ImpactAnfrageSchema as S } from '../../src/kernel/harness-handle-contract.js';

const INHALT_HASH = '2d20347a66d6f12c2e9a6c469428aa371e04e8d86e6aae81288e0007c9bcbf2f';

describe('Vertrag SCHEMA-impact-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"rootId":"beispiel","depth":1})).toEqual({"rootId":"beispiel","depth":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne rootId", () => {
    expect(S.safeParse({"depth":1}).success).toBe(false);
  });
  it("lehnt ab: rootId mit falschem Typ", () => {
    expect(S.safeParse({"rootId":12345,"depth":1}).success).toBe(false);
  });
  it("rootId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rootId":"","depth":1})).toEqual({"rootId":"","depth":1});
  });
  it("lehnt ab ohne depth", () => {
    expect(S.safeParse({"rootId":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: depth mit falschem Typ", () => {
    expect(S.safeParse({"rootId":"beispiel","depth":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
