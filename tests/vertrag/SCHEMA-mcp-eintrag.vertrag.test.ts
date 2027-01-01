// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-mcp-eintrag → src/surface/scaffold.ts#McpEintragSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { McpEintragSchema as S } from '../../src/surface/scaffold.js';

const INHALT_HASH = '7de3489afc65913ed748d04ca93406b8e61d4392cb599b9df220958f72d6c6fd';

describe('Vertrag SCHEMA-mcp-eintrag', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"command":"beliebig","args":["beliebig"]})).toEqual({"command":"beliebig","args":["beliebig"]});
  });
  it("nimmt null an", () => {
    expect(S.parse(null)).toEqual(null);
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("nimmt an ohne command (optional)", () => {
    expect(S.parse({"args":["beliebig"]})).toEqual({"args":["beliebig"]});
  });
  it("lehnt ab ohne args", () => {
    expect(S.safeParse({"command":"beliebig"}).success).toBe(false);
  });
  it("lehnt ab: args mit falschem Typ", () => {
    expect(S.safeParse({"command":"beliebig","args":"__falsch__"}).success).toBe(false);
  });
  it("args: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"command":"beliebig","args":[]})).toEqual({"command":"beliebig","args":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
