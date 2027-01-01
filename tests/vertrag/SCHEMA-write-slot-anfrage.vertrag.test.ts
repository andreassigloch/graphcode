// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-write-slot-anfrage → src/surface/tool-context-contract.ts#WriteSlotAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { WriteSlotAnfrageSchema as S } from '../../src/surface/tool-context-contract.js';

const INHALT_HASH = '20a5a9ab170945f3dd317051091df42032a040306c6fd5e57e187047c6ce7ce2';

const fn = (): number => 1;

describe('Vertrag SCHEMA-write-slot-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"body":fn})).toEqual({"body":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne body", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: body mit falschem Typ", () => {
    expect(S.safeParse({"body":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
