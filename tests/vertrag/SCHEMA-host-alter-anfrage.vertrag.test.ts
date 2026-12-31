// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-host-alter-anfrage → src/surface/status.ts#HostAlterAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { HostAlterAnfrageSchema as S } from '../../src/surface/status.js';

const INHALT_HASH = 'ee074201a01f9462a705e51e862a8310546b753b201048da546b26068a15ec29';

describe('Vertrag SCHEMA-host-alter-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}})).toEqual({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("nimmt an ohne boot (optional)", () => {
    expect(S.parse({"stand":{"codeMtimeMs":0,"contracts":"beispiel"}})).toEqual({"stand":{"codeMtimeMs":0,"contracts":"beispiel"}});
  });
  it("lehnt ab: boot mit falschem Typ", () => {
    expect(S.safeParse({"boot":"__falsch__","stand":{"codeMtimeMs":0,"contracts":"beispiel"}}).success).toBe(false);
  });
  it("boot: lehnt ab ohne codeRoot", () => {
    expect(S.safeParse({"boot":{"codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}}).success).toBe(false);
  });
  it("boot: lehnt ab: codeRoot mit falschem Typ", () => {
    expect(S.safeParse({"boot":{"codeRoot":12345,"codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}}).success).toBe(false);
  });
  it("boot.codeRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"boot":{"codeRoot":"","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}}).success).toBe(false);
  });
  it("boot.codeRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"boot":{"codeRoot":"x","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}})).toEqual({"boot":{"codeRoot":"x","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}});
  });
  it("boot: lehnt ab ohne codeMtimeMs", () => {
    expect(S.safeParse({"boot":{"codeRoot":"beispiel","contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}}).success).toBe(false);
  });
  it("boot: lehnt ab: codeMtimeMs mit falschem Typ", () => {
    expect(S.safeParse({"boot":{"codeRoot":"beispiel","codeMtimeMs":"__falsch__","contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}}).success).toBe(false);
  });
  it("boot: nimmt an ohne contracts (optional)", () => {
    expect(S.parse({"boot":{"codeRoot":"beispiel","codeMtimeMs":1},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}})).toEqual({"boot":{"codeRoot":"beispiel","codeMtimeMs":1},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}});
  });
  it("boot: lehnt ab: contracts mit falschem Typ", () => {
    expect(S.safeParse({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":12345},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}}).success).toBe(false);
  });
  it("boot.contracts: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":""},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}})).toEqual({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":""},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}});
  });
  it("nimmt an ohne stand (optional)", () => {
    expect(S.parse({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}})).toEqual({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}});
  });
  it("lehnt ab: stand mit falschem Typ", () => {
    expect(S.safeParse({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"},"stand":"__falsch__"}).success).toBe(false);
  });
  it("stand: lehnt ab ohne codeMtimeMs", () => {
    expect(S.safeParse({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"contracts":"beispiel"}}).success).toBe(false);
  });
  it("stand: lehnt ab: codeMtimeMs mit falschem Typ", () => {
    expect(S.safeParse({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":"__falsch__","contracts":"beispiel"}}).success).toBe(false);
  });
  it("stand.codeMtimeMs: lehnt ab: -0.001 unter der Untergrenze 0", () => {
    expect(S.safeParse({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":-0.001,"contracts":"beispiel"}}).success).toBe(false);
  });
  it("stand.codeMtimeMs: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}})).toEqual({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":"beispiel"}});
  });
  it("stand: nimmt an ohne contracts (optional)", () => {
    expect(S.parse({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0}})).toEqual({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0}});
  });
  it("stand: lehnt ab: contracts mit falschem Typ", () => {
    expect(S.safeParse({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":12345}}).success).toBe(false);
  });
  it("stand.contracts: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":""}}).success).toBe(false);
  });
  it("stand.contracts: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":"x"}})).toEqual({"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"},"stand":{"codeMtimeMs":0,"contracts":"x"}});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
