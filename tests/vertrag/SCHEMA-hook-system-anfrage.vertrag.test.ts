// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-hook-system-anfrage → src/kernel/hooks.ts#HookSystemAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { HookSystemAnfrageSchema as S } from '../../src/kernel/hooks.js';

const INHALT_HASH = '5b245d9e84b213e0738a6d94de0810a3cecc429f4395298c11a50feb84998fb7';

describe('Vertrag SCHEMA-hook-system-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"preCommitTimeout":1})).toEqual({"preCommitTimeout":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne preCommitTimeout", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: preCommitTimeout mit falschem Typ", () => {
    expect(S.safeParse({"preCommitTimeout":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
