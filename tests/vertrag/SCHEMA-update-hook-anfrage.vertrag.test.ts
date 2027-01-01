// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-update-hook-anfrage → src/surface/emit.ts#UpdateHookAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { UpdateHookAnfrageSchema as S } from '../../src/surface/emit.js';

const INHALT_HASH = 'd50f204c66d75343d4dd6c01d7abf6bba472b8a1c61e3eacfa4401cdad4c4193';

const fn = (): number => 1;

describe('Vertrag SCHEMA-update-hook-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"onEvent":fn})).toEqual({"onEvent":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne onEvent", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: onEvent mit falschem Typ", () => {
    expect(S.safeParse({"onEvent":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
