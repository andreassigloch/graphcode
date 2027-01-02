// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-import-code-anfrage → src/surface/import-code-verb.ts#ImportCodeAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ImportCodeAnfrageSchema as S } from '../../src/surface/import-code-verb.js';

const INHALT_HASH = 'f24da31b3fb498ff8030efa77af2a5e3a752b9176f13f9c419b53509a4e90eb4';

const fn = (): number => 1;

describe('Vertrag SCHEMA-import-code-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}],"trace":fn})).toEqual({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}],"trace":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}],"trace":fn}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}],"trace":fn}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"","dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}],"trace":fn})).toEqual({"repoRoot":"","dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}],"trace":expect.any(Function)});
  });
  it("nimmt an ohne dir (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","files":[{"path":"beispiel","content":"beispiel"}],"trace":fn})).toEqual({"repoRoot":"beispiel","files":[{"path":"beispiel","content":"beispiel"}],"trace":expect.any(Function)});
  });
  it("lehnt ab: dir mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":12345,"files":[{"path":"beispiel","content":"beispiel"}],"trace":fn}).success).toBe(false);
  });
  it("dir: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","dir":"","files":[{"path":"beispiel","content":"beispiel"}],"trace":fn})).toEqual({"repoRoot":"beispiel","dir":"","files":[{"path":"beispiel","content":"beispiel"}],"trace":expect.any(Function)});
  });
  it("nimmt an ohne files (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","dir":"beispiel","trace":fn})).toEqual({"repoRoot":"beispiel","dir":"beispiel","trace":expect.any(Function)});
  });
  it("lehnt ab: files mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":"__falsch__","trace":fn}).success).toBe(false);
  });
  it("files[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":["__falsch__"],"trace":fn}).success).toBe(false);
  });
  it("files[]: lehnt ab ohne path", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":[{"content":"beispiel"}],"trace":fn}).success).toBe(false);
  });
  it("files[]: lehnt ab: path mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":12345,"content":"beispiel"}],"trace":fn}).success).toBe(false);
  });
  it("files[].path: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"","content":"beispiel"}],"trace":fn})).toEqual({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"","content":"beispiel"}],"trace":expect.any(Function)});
  });
  it("files[]: lehnt ab ohne content", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel"}],"trace":fn}).success).toBe(false);
  });
  it("files[]: lehnt ab: content mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":12345}],"trace":fn}).success).toBe(false);
  });
  it("files[].content: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":""}],"trace":fn})).toEqual({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":""}],"trace":expect.any(Function)});
  });
  it("files: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","dir":"beispiel","files":[],"trace":fn})).toEqual({"repoRoot":"beispiel","dir":"beispiel","files":[],"trace":expect.any(Function)});
  });
  it("nimmt an ohne trace (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}]})).toEqual({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}]});
  });
  it("lehnt ab: trace mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}],"trace":"__falsch__"}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}],"trace":fn,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
