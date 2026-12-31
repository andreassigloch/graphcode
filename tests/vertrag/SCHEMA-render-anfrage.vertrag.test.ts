// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-render-anfrage → src/surface/render-verb.ts#RenderAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RenderAnfrageSchema as S } from '../../src/surface/render-verb.js';

const INHALT_HASH = 'ed7665263a14d7a9c527fd241f547bf8f7ff6e9ffb40e5ad9b89488d9a99f4c9';

describe('Vertrag SCHEMA-render-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","view":"beispiel","format":"beispiel","out":"beispiel"})).toEqual({"repoRoot":"beispiel","view":"beispiel","format":"beispiel","out":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"view":"beispiel","format":"beispiel","out":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"view":"beispiel","format":"beispiel","out":"beispiel"}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"","view":"beispiel","format":"beispiel","out":"beispiel"})).toEqual({"repoRoot":"","view":"beispiel","format":"beispiel","out":"beispiel"});
  });
  it("lehnt ab ohne view", () => {
    expect(S.safeParse({"repoRoot":"beispiel","format":"beispiel","out":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: view mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","view":12345,"format":"beispiel","out":"beispiel"}).success).toBe(false);
  });
  it("view: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","view":"","format":"beispiel","out":"beispiel"})).toEqual({"repoRoot":"beispiel","view":"","format":"beispiel","out":"beispiel"});
  });
  it("lehnt ab ohne format", () => {
    expect(S.safeParse({"repoRoot":"beispiel","view":"beispiel","out":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: format mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","view":"beispiel","format":12345,"out":"beispiel"}).success).toBe(false);
  });
  it("format: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","view":"beispiel","format":"","out":"beispiel"})).toEqual({"repoRoot":"beispiel","view":"beispiel","format":"","out":"beispiel"});
  });
  it("nimmt an ohne out (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","view":"beispiel","format":"beispiel"})).toEqual({"repoRoot":"beispiel","view":"beispiel","format":"beispiel"});
  });
  it("lehnt ab: out mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","view":"beispiel","format":"beispiel","out":12345}).success).toBe(false);
  });
  it("out: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","view":"beispiel","format":"beispiel","out":""})).toEqual({"repoRoot":"beispiel","view":"beispiel","format":"beispiel","out":""});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","view":"beispiel","format":"beispiel","out":"beispiel","__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
