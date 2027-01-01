// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-host-socket-anfrage → src/surface/host-shim.ts#HostSocketAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { HostSocketAnfrageSchema as S } from '../../src/surface/host-shim.js';

const INHALT_HASH = '421fcf15fb9a7a4fd3b1067d44b7840af94e1d3720e83e655359a0962fa9bfb0';

const fn = (): number => 1;

describe('Vertrag SCHEMA-host-socket-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"registry":{"beispiel":{"handler":fn}},"socketPath":"beispiel","feed":{"subscribe":fn}})).toEqual({"registry":{"beispiel":{"handler":expect.any(Function)}},"socketPath":"beispiel","feed":{"subscribe":expect.any(Function)}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne registry", () => {
    expect(S.safeParse({"socketPath":"beispiel","feed":{"subscribe":fn}}).success).toBe(false);
  });
  it("lehnt ab: registry mit falschem Typ", () => {
    expect(S.safeParse({"registry":"__falsch__","socketPath":"beispiel","feed":{"subscribe":fn}}).success).toBe(false);
  });
  it("registry: nimmt einen leeren Record an", () => {
    expect(S.parse({"registry":{},"socketPath":"beispiel","feed":{"subscribe":fn}})).toEqual({"registry":{},"socketPath":"beispiel","feed":{"subscribe":expect.any(Function)}});
  });
  it("registry{}: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"registry":{"beispiel":"__falsch__"},"socketPath":"beispiel","feed":{"subscribe":fn}}).success).toBe(false);
  });
  it("registry{}: lehnt ab ohne handler", () => {
    expect(S.safeParse({"registry":{"beispiel":{}},"socketPath":"beispiel","feed":{"subscribe":fn}}).success).toBe(false);
  });
  it("registry{}: lehnt ab: handler mit falschem Typ", () => {
    expect(S.safeParse({"registry":{"beispiel":{"handler":"__falsch__"}},"socketPath":"beispiel","feed":{"subscribe":fn}}).success).toBe(false);
  });
  it("lehnt ab ohne socketPath", () => {
    expect(S.safeParse({"registry":{"beispiel":{"handler":fn}},"feed":{"subscribe":fn}}).success).toBe(false);
  });
  it("lehnt ab: socketPath mit falschem Typ", () => {
    expect(S.safeParse({"registry":{"beispiel":{"handler":fn}},"socketPath":12345,"feed":{"subscribe":fn}}).success).toBe(false);
  });
  it("socketPath: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"registry":{"beispiel":{"handler":fn}},"socketPath":"","feed":{"subscribe":fn}}).success).toBe(false);
  });
  it("socketPath: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"registry":{"beispiel":{"handler":fn}},"socketPath":"x","feed":{"subscribe":fn}})).toEqual({"registry":{"beispiel":{"handler":expect.any(Function)}},"socketPath":"x","feed":{"subscribe":expect.any(Function)}});
  });
  it("nimmt an ohne feed (optional)", () => {
    expect(S.parse({"registry":{"beispiel":{"handler":fn}},"socketPath":"beispiel"})).toEqual({"registry":{"beispiel":{"handler":expect.any(Function)}},"socketPath":"beispiel"});
  });
  it("lehnt ab: feed mit falschem Typ", () => {
    expect(S.safeParse({"registry":{"beispiel":{"handler":fn}},"socketPath":"beispiel","feed":"__falsch__"}).success).toBe(false);
  });
  it("feed: lehnt ab ohne subscribe", () => {
    expect(S.safeParse({"registry":{"beispiel":{"handler":fn}},"socketPath":"beispiel","feed":{}}).success).toBe(false);
  });
  it("feed: lehnt ab: subscribe mit falschem Typ", () => {
    expect(S.safeParse({"registry":{"beispiel":{"handler":fn}},"socketPath":"beispiel","feed":{"subscribe":"__falsch__"}}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
