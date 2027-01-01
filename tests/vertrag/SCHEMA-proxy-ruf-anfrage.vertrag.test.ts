// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-proxy-ruf-anfrage → src/surface/host-shim.ts#ProxyRufAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ProxyRufAnfrageSchema as S } from '../../src/surface/host-shim.js';

const INHALT_HASH = '4a11e0cd4ed7d95b8c10dc8c365feadf4a5c3ae5434e35cff8f51b44d97e1d1c';

const fn = (): number => 1;

describe('Vertrag SCHEMA-proxy-ruf-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","promote":fn,"lokal":{"register":{"beispiel":{"handler":fn}}}})).toEqual({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","promote":expect.any(Function),"lokal":{"register":{"beispiel":{"handler":expect.any(Function)}}}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne tool", () => {
    expect(S.safeParse({"input":"beliebig","socketPath":"beispiel","promote":fn,"lokal":{"register":{"beispiel":{"handler":fn}}}}).success).toBe(false);
  });
  it("lehnt ab: tool mit falschem Typ", () => {
    expect(S.safeParse({"tool":12345,"input":"beliebig","socketPath":"beispiel","promote":fn,"lokal":{"register":{"beispiel":{"handler":fn}}}}).success).toBe(false);
  });
  it("tool: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"tool":"","input":"beliebig","socketPath":"beispiel","promote":fn,"lokal":{"register":{"beispiel":{"handler":fn}}}})).toEqual({"tool":"","input":"beliebig","socketPath":"beispiel","promote":expect.any(Function),"lokal":{"register":{"beispiel":{"handler":expect.any(Function)}}}});
  });
  it("lehnt ab ohne socketPath", () => {
    expect(S.safeParse({"tool":"beispiel","input":"beliebig","promote":fn,"lokal":{"register":{"beispiel":{"handler":fn}}}}).success).toBe(false);
  });
  it("lehnt ab: socketPath mit falschem Typ", () => {
    expect(S.safeParse({"tool":"beispiel","input":"beliebig","socketPath":12345,"promote":fn,"lokal":{"register":{"beispiel":{"handler":fn}}}}).success).toBe(false);
  });
  it("socketPath: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"tool":"beispiel","input":"beliebig","socketPath":"","promote":fn,"lokal":{"register":{"beispiel":{"handler":fn}}}})).toEqual({"tool":"beispiel","input":"beliebig","socketPath":"","promote":expect.any(Function),"lokal":{"register":{"beispiel":{"handler":expect.any(Function)}}}});
  });
  it("nimmt an ohne promote (optional)", () => {
    expect(S.parse({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","lokal":{"register":{"beispiel":{"handler":fn}}}})).toEqual({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","lokal":{"register":{"beispiel":{"handler":expect.any(Function)}}}});
  });
  it("lehnt ab: promote mit falschem Typ", () => {
    expect(S.safeParse({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","promote":"__falsch__","lokal":{"register":{"beispiel":{"handler":fn}}}}).success).toBe(false);
  });
  it("lehnt ab ohne lokal", () => {
    expect(S.safeParse({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","promote":fn}).success).toBe(false);
  });
  it("lehnt ab: lokal mit falschem Typ", () => {
    expect(S.safeParse({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","promote":fn,"lokal":"__falsch__"}).success).toBe(false);
  });
  it("lokal: lehnt ab ohne register", () => {
    expect(S.safeParse({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","promote":fn,"lokal":{}}).success).toBe(false);
  });
  it("lokal: lehnt ab: register mit falschem Typ", () => {
    expect(S.safeParse({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","promote":fn,"lokal":{"register":"__falsch__"}}).success).toBe(false);
  });
  it("lokal.register: nimmt null an", () => {
    expect(S.parse({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","promote":fn,"lokal":{"register":null}})).toEqual({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","promote":expect.any(Function),"lokal":{"register":null}});
  });
  it("lokal.register: nimmt einen leeren Record an", () => {
    expect(S.parse({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","promote":fn,"lokal":{"register":{}}})).toEqual({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","promote":expect.any(Function),"lokal":{"register":{}}});
  });
  it("lokal.register{}: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","promote":fn,"lokal":{"register":{"beispiel":"__falsch__"}}}).success).toBe(false);
  });
  it("lokal.register{}: lehnt ab ohne handler", () => {
    expect(S.safeParse({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","promote":fn,"lokal":{"register":{"beispiel":{}}}}).success).toBe(false);
  });
  it("lokal.register{}: lehnt ab: handler mit falschem Typ", () => {
    expect(S.safeParse({"tool":"beispiel","input":"beliebig","socketPath":"beispiel","promote":fn,"lokal":{"register":{"beispiel":{"handler":"__falsch__"}}}}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
