// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-import-code-anfrage → src/surface/import-code-verb.ts#ImportCodeAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ImportCodeAnfrageSchema as S } from '../../src/surface/import-code-verb.js';

const INHALT_HASH = '002414cfb5d06e285dee1629d640157035813a8c37ffd8de1a69cfba11a03955';

describe('Vertrag SCHEMA-import-code-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}]})).toEqual({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}]}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"","dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}]})).toEqual({"repoRoot":"","dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}]});
  });
  it("nimmt an ohne dir (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","files":[{"path":"beispiel","content":"beispiel"}]})).toEqual({"repoRoot":"beispiel","files":[{"path":"beispiel","content":"beispiel"}]});
  });
  it("lehnt ab: dir mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":12345,"files":[{"path":"beispiel","content":"beispiel"}]}).success).toBe(false);
  });
  it("dir: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","dir":"","files":[{"path":"beispiel","content":"beispiel"}]})).toEqual({"repoRoot":"beispiel","dir":"","files":[{"path":"beispiel","content":"beispiel"}]});
  });
  it("nimmt an ohne files (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","dir":"beispiel"})).toEqual({"repoRoot":"beispiel","dir":"beispiel"});
  });
  it("lehnt ab: files mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":"__falsch__"}).success).toBe(false);
  });
  it("files[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":["__falsch__"]}).success).toBe(false);
  });
  it("files[]: lehnt ab ohne path", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":[{"content":"beispiel"}]}).success).toBe(false);
  });
  it("files[]: lehnt ab: path mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":12345,"content":"beispiel"}]}).success).toBe(false);
  });
  it("files[].path: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"","content":"beispiel"}]})).toEqual({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"","content":"beispiel"}]});
  });
  it("files[]: lehnt ab ohne content", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel"}]}).success).toBe(false);
  });
  it("files[]: lehnt ab: content mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":12345}]}).success).toBe(false);
  });
  it("files[].content: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":""}]})).toEqual({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":""}]});
  });
  it("files: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","dir":"beispiel","files":[]})).toEqual({"repoRoot":"beispiel","dir":"beispiel","files":[]});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","dir":"beispiel","files":[{"path":"beispiel","content":"beispiel"}],"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
