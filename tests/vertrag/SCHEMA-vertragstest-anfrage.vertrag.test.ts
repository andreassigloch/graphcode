// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-vertragstest-anfrage → src/projections/vertragstest.ts#VertragstestAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { VertragstestAnfrageSchema as S } from '../../src/projections/vertragstest.js';

const INHALT_HASH = 'ff0075fcffb8c20cff247f0e95fadb90a33ed8a686a10b648a2543dd245a59a4';

describe('Vertrag SCHEMA-vertragstest-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel"}],"root":"beispiel","zielDir":"beispiel"})).toEqual({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel"}],"root":"beispiel","zielDir":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne satz", () => {
    expect(S.safeParse({"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: satz mit falschem Typ", () => {
    expect(S.safeParse({"satz":"__falsch__","root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel"}],"root":"beispiel","zielDir":"beispiel"})).toEqual({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel"}],"root":"beispiel","zielDir":"beispiel"});
  });
  it("satz[] (Variante 1): lehnt ab ohne id", () => {
    expect(S.safeParse({"satz":[{"file":"beispiel","symbol":"beispiel"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 1): lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"satz":[{"id":12345,"file":"beispiel","symbol":"beispiel"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 1).id: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"satz":[{"id":"","file":"beispiel","symbol":"beispiel"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 1).id: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"satz":[{"id":"x","file":"beispiel","symbol":"beispiel"}],"root":"beispiel","zielDir":"beispiel"})).toEqual({"satz":[{"id":"x","file":"beispiel","symbol":"beispiel"}],"root":"beispiel","zielDir":"beispiel"});
  });
  it("satz[] (Variante 1): lehnt ab ohne file", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","symbol":"beispiel"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 1): lehnt ab: file mit falschem Typ", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":12345,"symbol":"beispiel"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 1).file: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"","symbol":"beispiel"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 1).file: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"satz":[{"id":"beispiel","file":"x","symbol":"beispiel"}],"root":"beispiel","zielDir":"beispiel"})).toEqual({"satz":[{"id":"beispiel","file":"x","symbol":"beispiel"}],"root":"beispiel","zielDir":"beispiel"});
  });
  it("satz[] (Variante 1): lehnt ab ohne symbol", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"beispiel"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 1): lehnt ab: symbol mit falschem Typ", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"beispiel","symbol":12345}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 1).symbol: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"beispiel","symbol":""}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 1).symbol: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"satz":[{"id":"beispiel","file":"beispiel","symbol":"x"}],"root":"beispiel","zielDir":"beispiel"})).toEqual({"satz":[{"id":"beispiel","file":"beispiel","symbol":"x"}],"root":"beispiel","zielDir":"beispiel"});
  });
  it("satz[] (Variante 1): lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel","__zusatz__":1}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"satz":[{"id":"beispiel","file":"packages/a/src/a.ts","symbol":"beispiel","paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"})).toEqual({"satz":[{"id":"beispiel","file":"packages/a/src/a.ts","symbol":"beispiel","paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"});
  });
  it("satz[] (Variante 2): lehnt ab ohne id", () => {
    expect(S.safeParse({"satz":[{"file":"packages/a/src/a.ts","symbol":"beispiel","paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 2): lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"satz":[{"id":12345,"file":"packages/a/src/a.ts","symbol":"beispiel","paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 2).id: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"satz":[{"id":"","file":"packages/a/src/a.ts","symbol":"beispiel","paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 2).id: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"satz":[{"id":"x","file":"packages/a/src/a.ts","symbol":"beispiel","paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"})).toEqual({"satz":[{"id":"x","file":"packages/a/src/a.ts","symbol":"beispiel","paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"});
  });
  it("satz[] (Variante 2): lehnt ab ohne file", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","symbol":"beispiel","paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 2): lehnt ab: file mit falschem Typ", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":12345,"symbol":"beispiel","paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 2).file: lehnt ab: Text verletzt die Regel /^packages\\/[a-z0-9-]+\\/src\\/.+\\.ts$/", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"!","symbol":"beispiel","paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 2): lehnt ab ohne symbol", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"packages/a/src/a.ts","paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 2): lehnt ab: symbol mit falschem Typ", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"packages/a/src/a.ts","symbol":12345,"paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 2).symbol: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"packages/a/src/a.ts","symbol":"","paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 2).symbol: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"satz":[{"id":"beispiel","file":"packages/a/src/a.ts","symbol":"x","paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"})).toEqual({"satz":[{"id":"beispiel","file":"packages/a/src/a.ts","symbol":"x","paket":"@sigloch/a"}],"root":"beispiel","zielDir":"beispiel"});
  });
  it("satz[] (Variante 2): lehnt ab: paket mit falschem Typ", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"packages/a/src/a.ts","symbol":"beispiel","paket":12345}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 2).paket: lehnt ab: Text verletzt die Regel /^@sigloch\\/[a-z0-9-]+$/", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"packages/a/src/a.ts","symbol":"beispiel","paket":"!"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 2): lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"packages/a/src/a.ts","symbol":"beispiel","paket":"@sigloch/a","__zusatz__":1}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 3): nimmt das Beispiel an", () => {
    expect(S.parse({"satz":[{"id":"beispiel","file":".md"}],"root":"beispiel","zielDir":"beispiel"})).toEqual({"satz":[{"id":"beispiel","file":".md"}],"root":"beispiel","zielDir":"beispiel"});
  });
  it("satz[] (Variante 3): lehnt ab ohne id", () => {
    expect(S.safeParse({"satz":[{"file":".md"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 3): lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"satz":[{"id":12345,"file":".md"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 3).id: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"satz":[{"id":"","file":".md"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 3).id: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"satz":[{"id":"x","file":".md"}],"root":"beispiel","zielDir":"beispiel"})).toEqual({"satz":[{"id":"x","file":".md"}],"root":"beispiel","zielDir":"beispiel"});
  });
  it("satz[] (Variante 3): lehnt ab ohne file", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 3): lehnt ab: file mit falschem Typ", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":12345}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 3).file: lehnt ab: Text verletzt die Regel /\\.md$/", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"!"}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz[] (Variante 3): lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":".md","__zusatz__":1}],"root":"beispiel","zielDir":"beispiel"}).success).toBe(false);
  });
  it("satz: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"satz":[],"root":"beispiel","zielDir":"beispiel"})).toEqual({"satz":[],"root":"beispiel","zielDir":"beispiel"});
  });
  it("lehnt ab ohne root", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel"}],"zielDir":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: root mit falschem Typ", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel"}],"root":12345,"zielDir":"beispiel"}).success).toBe(false);
  });
  it("root: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel"}],"root":"","zielDir":"beispiel"}).success).toBe(false);
  });
  it("root: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel"}],"root":"x","zielDir":"beispiel"})).toEqual({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel"}],"root":"x","zielDir":"beispiel"});
  });
  it("lehnt ab ohne zielDir", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel"}],"root":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: zielDir mit falschem Typ", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel"}],"root":"beispiel","zielDir":12345}).success).toBe(false);
  });
  it("zielDir: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel"}],"root":"beispiel","zielDir":""}).success).toBe(false);
  });
  it("zielDir: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel"}],"root":"beispiel","zielDir":"x"})).toEqual({"satz":[{"id":"beispiel","file":"beispiel","symbol":"beispiel"}],"root":"beispiel","zielDir":"x"});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
