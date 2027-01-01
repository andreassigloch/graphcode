// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-proxy-bau-anfrage → src/surface/host-shim.ts#ProxyBauAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ProxyBauAnfrageSchema as S } from '../../src/surface/host-shim.js';

const INHALT_HASH = '7ca1ac6933d737947eb85b279c015f2bbf31ff0ba38236d986ff52b4807588c2';

const fn = (): number => 1;

describe('Vertrag SCHEMA-proxy-bau-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"socketPath":"beispiel","promote":fn})).toEqual({"socketPath":"beispiel","promote":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne socketPath", () => {
    expect(S.safeParse({"promote":fn}).success).toBe(false);
  });
  it("lehnt ab: socketPath mit falschem Typ", () => {
    expect(S.safeParse({"socketPath":12345,"promote":fn}).success).toBe(false);
  });
  it("socketPath: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"socketPath":"","promote":fn})).toEqual({"socketPath":"","promote":expect.any(Function)});
  });
  it("nimmt an ohne promote (optional)", () => {
    expect(S.parse({"socketPath":"beispiel"})).toEqual({"socketPath":"beispiel"});
  });
  it("lehnt ab: promote mit falschem Typ", () => {
    expect(S.safeParse({"socketPath":"beispiel","promote":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
