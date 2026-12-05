// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-render-sysml-optionen → src/surface/sysml-verbs.ts#RenderSysmlOptionenSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RenderSysmlOptionenSchema as S } from '../../src/surface/sysml-verbs.js';

const INHALT_HASH = '5b872d65f379b64f9ed5802b898e7e2de301a338bf4f15994e5aba25f4b2154d';

describe('Vertrag SCHEMA-render-sysml-optionen', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","out":"beispiel","syson":{"url":"beispiel","projekt":"beispiel"}})).toEqual({"repoRoot":"beispiel","out":"beispiel","syson":{"url":"beispiel","projekt":"beispiel"}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"out":"beispiel","syson":{"url":"beispiel","projekt":"beispiel"}}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"out":"beispiel","syson":{"url":"beispiel","projekt":"beispiel"}}).success).toBe(false);
  });
  it("repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"","out":"beispiel","syson":{"url":"beispiel","projekt":"beispiel"}}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"x","out":"beispiel","syson":{"url":"beispiel","projekt":"beispiel"}})).toEqual({"repoRoot":"x","out":"beispiel","syson":{"url":"beispiel","projekt":"beispiel"}});
  });
  it("nimmt an ohne out (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","syson":{"url":"beispiel","projekt":"beispiel"}})).toEqual({"repoRoot":"beispiel","syson":{"url":"beispiel","projekt":"beispiel"}});
  });
  it("lehnt ab: out mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","out":12345,"syson":{"url":"beispiel","projekt":"beispiel"}}).success).toBe(false);
  });
  it("out: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"beispiel","out":"","syson":{"url":"beispiel","projekt":"beispiel"}}).success).toBe(false);
  });
  it("out: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","out":"x","syson":{"url":"beispiel","projekt":"beispiel"}})).toEqual({"repoRoot":"beispiel","out":"x","syson":{"url":"beispiel","projekt":"beispiel"}});
  });
  it("nimmt an ohne syson (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","out":"beispiel"})).toEqual({"repoRoot":"beispiel","out":"beispiel"});
  });
  it("lehnt ab: syson mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","out":"beispiel","syson":"__falsch__"}).success).toBe(false);
  });
  it("syson: lehnt ab ohne url", () => {
    expect(S.safeParse({"repoRoot":"beispiel","out":"beispiel","syson":{"projekt":"beispiel"}}).success).toBe(false);
  });
  it("syson: lehnt ab: url mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","out":"beispiel","syson":{"url":12345,"projekt":"beispiel"}}).success).toBe(false);
  });
  it("syson.url: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"beispiel","out":"beispiel","syson":{"url":"","projekt":"beispiel"}}).success).toBe(false);
  });
  it("syson.url: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","out":"beispiel","syson":{"url":"x","projekt":"beispiel"}})).toEqual({"repoRoot":"beispiel","out":"beispiel","syson":{"url":"x","projekt":"beispiel"}});
  });
  it("syson: lehnt ab ohne projekt", () => {
    expect(S.safeParse({"repoRoot":"beispiel","out":"beispiel","syson":{"url":"beispiel"}}).success).toBe(false);
  });
  it("syson: lehnt ab: projekt mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","out":"beispiel","syson":{"url":"beispiel","projekt":12345}}).success).toBe(false);
  });
  it("syson.projekt: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":"beispiel","out":"beispiel","syson":{"url":"beispiel","projekt":""}}).success).toBe(false);
  });
  it("syson.projekt: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","out":"beispiel","syson":{"url":"beispiel","projekt":"x"}})).toEqual({"repoRoot":"beispiel","out":"beispiel","syson":{"url":"beispiel","projekt":"x"}});
  });
  it("syson: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","out":"beispiel","syson":{"url":"beispiel","projekt":"beispiel","__zusatz__":1}}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","out":"beispiel","syson":{"url":"beispiel","projekt":"beispiel"},"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
