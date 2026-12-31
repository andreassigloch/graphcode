// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-mcp-server → src/surface/mcp-server.ts#McpServerSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { McpServerSchema as S } from '../../src/surface/mcp-server.js';

const INHALT_HASH = '892331ac7e247a7e059a2a35a2f858a404dfa83e6e430a7e63eaf6304ca6e14e';

const fn = (): number => 1;

describe('Vertrag SCHEMA-mcp-server', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"connect":fn,"close":fn})).toEqual({"connect":expect.any(Function),"close":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne connect", () => {
    expect(S.safeParse({"close":fn}).success).toBe(false);
  });
  it("lehnt ab: connect mit falschem Typ", () => {
    expect(S.safeParse({"connect":"__falsch__","close":fn}).success).toBe(false);
  });
  it("lehnt ab ohne close", () => {
    expect(S.safeParse({"connect":fn}).success).toBe(false);
  });
  it("lehnt ab: close mit falschem Typ", () => {
    expect(S.safeParse({"connect":fn,"close":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
