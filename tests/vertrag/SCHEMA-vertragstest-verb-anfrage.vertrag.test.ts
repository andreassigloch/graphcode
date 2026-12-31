// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-vertragstest-verb-anfrage → src/surface/vertragstest-verb.ts#VertragstestVerbAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { VertragstestVerbAnfrageSchema as S } from '../../src/surface/vertragstest-verb.js';

const INHALT_HASH = 'f7af0114b64dc2aa9aa033d1886a95276c07db53e065b45804fce85b892b3923';

describe('Vertrag SCHEMA-vertragstest-verb-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","ids":["beispiel"],"ziel":"beispiel"})).toEqual({"repoRoot":"beispiel","ids":["beispiel"],"ziel":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"ids":["beispiel"],"ziel":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"ids":["beispiel"],"ziel":"beispiel"}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"","ids":["beispiel"],"ziel":"beispiel"})).toEqual({"repoRoot":"","ids":["beispiel"],"ziel":"beispiel"});
  });
  it("nimmt an ohne ids (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","ziel":"beispiel"})).toEqual({"repoRoot":"beispiel","ziel":"beispiel"});
  });
  it("lehnt ab: ids mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","ids":"__falsch__","ziel":"beispiel"}).success).toBe(false);
  });
  it("ids[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"repoRoot":"beispiel","ids":[12345],"ziel":"beispiel"}).success).toBe(false);
  });
  it("ids[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","ids":[""],"ziel":"beispiel"})).toEqual({"repoRoot":"beispiel","ids":[""],"ziel":"beispiel"});
  });
  it("ids: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","ids":[],"ziel":"beispiel"})).toEqual({"repoRoot":"beispiel","ids":[],"ziel":"beispiel"});
  });
  it("nimmt an ohne ziel (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","ids":["beispiel"]})).toEqual({"repoRoot":"beispiel","ids":["beispiel"]});
  });
  it("lehnt ab: ziel mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","ids":["beispiel"],"ziel":12345}).success).toBe(false);
  });
  it("ziel: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","ids":["beispiel"],"ziel":""})).toEqual({"repoRoot":"beispiel","ids":["beispiel"],"ziel":""});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","ids":["beispiel"],"ziel":"beispiel","__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
