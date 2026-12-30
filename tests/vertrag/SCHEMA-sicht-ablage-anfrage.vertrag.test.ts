// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-sicht-ablage-anfrage → src/projections/sicht-ablage-contract.ts#SichtAblageAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SichtAblageAnfrageSchema as S } from '../../src/projections/sicht-ablage-contract.js';

const INHALT_HASH = '1d1fda5581308d32e39a7133968e0180849aff64c495569d7fb027b07e7486c1';

const fn = (): number => 1;

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-sicht-ablage-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne anfrage", () => {
    expect(S.safeParse({"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("lehnt ab: anfrage mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":"__falsch__","umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":12345,"definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"__ausserhalb__","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",0],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["zeigen"]);
  });
  it("anfrage (Variante 1): lehnt ab ohne definition", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen"},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1): lehnt ab: definition mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":"__falsch__"},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition: lehnt ab ohne freigabe", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition: lehnt ab: freigabe mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":"__falsch__","basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe: lehnt ab ohne elemente", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe: lehnt ab: elemente mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":"__falsch__","zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.elemente[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":[12345],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.elemente[]: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":[""],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.elemente[]: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["x"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["x"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.freigabe.elemente: lehnt ab: Liste mit 0 Elementen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":[],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.elemente: nimmt Liste mit 1 Elementen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.freigabe: nimmt an ohne zusammengeklappt (optional)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":[],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.freigabe: lehnt ab: zusammengeklappt mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":"__falsch__","verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.zusammengeklappt[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":[12345],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.zusammengeklappt[]: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":[""],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.zusammengeklappt[]: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["x"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["x"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.freigabe.zusammengeklappt: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":[],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":[],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.freigabe: nimmt an ohne verschachtelung (optional)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.freigabe: lehnt ab: verschachtelung mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":"__falsch__","kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.verschachtelung[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":["__falsch__"],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.verschachtelung[]: lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.verschachtelung[]: lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":12345,"eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.verschachtelung[].art: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.verschachtelung[].art: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"x","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"x","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.freigabe.verschachtelung[]: lehnt ab ohne eltern", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.verschachtelung[]: lehnt ab: eltern mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":12345}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.verschachtelung[]: lehnt ab: eltern außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"__ausserhalb__"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.verschachtelung[].eltern: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",0],["shape","definition"],["shape","freigabe"],["shape","verschachtelung"],["innerType"],["element"],["shape","eltern"]])._zod.def.entries as Record<string, unknown>)).toEqual(["quelle","ziel"]);
  });
  it("anfrage (Variante 1).definition.freigabe.verschachtelung: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.freigabe: nimmt an ohne kantenarten (optional)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":[]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.freigabe: lehnt ab: kantenarten mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":"__falsch__"},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.kantenarten[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":[12345]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.kantenarten[]: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":[""]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.freigabe.kantenarten[]: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["x"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["x"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.freigabe.kantenarten: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":[]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":[]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition: lehnt ab ohne basis", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition: lehnt ab: basis mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":"__falsch__","vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.basis (Variante 1): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 1): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":12345,"name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 1): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"__ausserhalb__","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 1).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",0],["shape","definition"],["shape","basis"],["options",0],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["heute"]);
  });
  it("anfrage (Variante 1).definition.basis (Variante 1): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 1): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":12345},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 1).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":""},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 1).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"x"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"x"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.basis (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"beispiel","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"beispiel","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.basis (Variante 2): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"name":"beispiel","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 2): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":12345,"name":"beispiel","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 2): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"__ausserhalb__","name":"beispiel","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 2).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",0],["shape","definition"],["shape","basis"],["options",1],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["commit"]);
  });
  it("anfrage (Variante 1).definition.basis (Variante 2): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 2): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":12345,"ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 2).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 2).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"x","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"x","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.basis (Variante 2): lehnt ab ohne ref", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 2): lehnt ab: ref mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"beispiel","ref":12345},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 2).ref: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"beispiel","ref":""},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 2).ref: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"beispiel","ref":"x"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"beispiel","ref":"x"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.basis (Variante 3): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"beispiel","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"beispiel","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.basis (Variante 3): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"name":"beispiel","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 3): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":12345,"name":"beispiel","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 3): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"__ausserhalb__","name":"beispiel","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 3).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",0],["shape","definition"],["shape","basis"],["options",2],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["gespeichert"]);
  });
  it("anfrage (Variante 1).definition.basis (Variante 3): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 3): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":12345,"formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 3).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 3).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"x","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"x","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.basis (Variante 3): lehnt ab ohne formatE", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 3): lehnt ab: formatE mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"beispiel","formatE":12345},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 3).formatE: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"beispiel","formatE":""},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.basis (Variante 3).formatE: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"beispiel","formatE":"x"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"beispiel","formatE":"x"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition: nimmt an ohne vergleich (optional)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition: lehnt ab: vergleich mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":"__falsch__"}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 1): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 1): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":12345,"name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 1): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"__ausserhalb__","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 1).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",0],["shape","definition"],["shape","vergleich"],["innerType"],["options",0],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["heute"]);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 1): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 1): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":12345}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 1).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":""}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 1).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"x"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"x"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"beispiel","ref":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"beispiel","ref":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 2): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"name":"beispiel","ref":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 2): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":12345,"name":"beispiel","ref":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 2): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"__ausserhalb__","name":"beispiel","ref":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 2).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",0],["shape","definition"],["shape","vergleich"],["innerType"],["options",1],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["commit"]);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 2): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","ref":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 2): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":12345,"ref":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 2).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"","ref":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 2).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"x","ref":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"x","ref":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 2): lehnt ab ohne ref", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 2): lehnt ab: ref mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"beispiel","ref":12345}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 2).ref: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"beispiel","ref":""}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 2).ref: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"beispiel","ref":"x"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"beispiel","ref":"x"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 3): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"beispiel","formatE":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"beispiel","formatE":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 3): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"name":"beispiel","formatE":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 3): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":12345,"name":"beispiel","formatE":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 3): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"__ausserhalb__","name":"beispiel","formatE":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 3).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",0],["shape","definition"],["shape","vergleich"],["innerType"],["options",2],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["gespeichert"]);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 3): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","formatE":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 3): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":12345,"formatE":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 3).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"","formatE":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 3).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"x","formatE":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"x","formatE":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 3): lehnt ab ohne formatE", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 3): lehnt ab: formatE mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"beispiel","formatE":12345}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 3).formatE: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"beispiel","formatE":""}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 3).formatE: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"beispiel","formatE":"x"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"beispiel","formatE":"x"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 4): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"beispiel","aenderungssatz":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"beispiel","aenderungssatz":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 4): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"name":"beispiel","aenderungssatz":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 4): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":12345,"name":"beispiel","aenderungssatz":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 4): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"__ausserhalb__","name":"beispiel","aenderungssatz":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 4).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",0],["shape","definition"],["shape","vergleich"],["innerType"],["options",3],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["vorschlag"]);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 4): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","aenderungssatz":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 4): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":12345,"aenderungssatz":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 4).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"","aenderungssatz":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 4).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"x","aenderungssatz":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"x","aenderungssatz":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 4): lehnt ab ohne aenderungssatz", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 4): lehnt ab: aenderungssatz mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"beispiel","aenderungssatz":12345}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 4).aenderungssatz: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"beispiel","aenderungssatz":""}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 1).definition.vergleich (Variante 4).aenderungssatz: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"beispiel","aenderungssatz":"x"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"beispiel","aenderungssatz":"x"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":12345,"name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"__ausserhalb__","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",1],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["ablegen"]);
  });
  it("anfrage (Variante 2): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":12345,"definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).name: lehnt ab: Text verletzt die Regel /^[a-z0-9][a-z0-9-]*$/", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"!","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2): lehnt ab ohne definition", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2): lehnt ab: definition mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":"__falsch__","festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition: lehnt ab ohne freigabe", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition: lehnt ab: freigabe mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":"__falsch__","basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe: lehnt ab ohne elemente", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe: lehnt ab: elemente mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":"__falsch__","zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.elemente[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":[12345],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.elemente[]: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":[""],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.elemente[]: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["x"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["x"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.freigabe.elemente: lehnt ab: Liste mit 0 Elementen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":[],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.elemente: nimmt Liste mit 1 Elementen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.freigabe: nimmt an ohne zusammengeklappt (optional)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":[],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.freigabe: lehnt ab: zusammengeklappt mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":"__falsch__","verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.zusammengeklappt[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":[12345],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.zusammengeklappt[]: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":[""],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.zusammengeklappt[]: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["x"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["x"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.freigabe.zusammengeklappt: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":[],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":[],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.freigabe: nimmt an ohne verschachtelung (optional)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.freigabe: lehnt ab: verschachtelung mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":"__falsch__","kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.verschachtelung[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":["__falsch__"],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.verschachtelung[]: lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.verschachtelung[]: lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":12345,"eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.verschachtelung[].art: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.verschachtelung[].art: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"x","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"x","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.freigabe.verschachtelung[]: lehnt ab ohne eltern", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.verschachtelung[]: lehnt ab: eltern mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":12345}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.verschachtelung[]: lehnt ab: eltern außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"__ausserhalb__"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.verschachtelung[].eltern: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",1],["shape","definition"],["shape","freigabe"],["shape","verschachtelung"],["innerType"],["element"],["shape","eltern"]])._zod.def.entries as Record<string, unknown>)).toEqual(["quelle","ziel"]);
  });
  it("anfrage (Variante 2).definition.freigabe.verschachtelung: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.freigabe: nimmt an ohne kantenarten (optional)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":[]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.freigabe: lehnt ab: kantenarten mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":"__falsch__"},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.kantenarten[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":[12345]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.kantenarten[]: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":[""]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.freigabe.kantenarten[]: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["x"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["x"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.freigabe.kantenarten: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":[]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":[]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition: lehnt ab ohne basis", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition: lehnt ab: basis mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":"__falsch__","vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.basis (Variante 1): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 1): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":12345,"name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 1): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"__ausserhalb__","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 1).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",1],["shape","definition"],["shape","basis"],["options",0],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["heute"]);
  });
  it("anfrage (Variante 2).definition.basis (Variante 1): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 1): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":12345},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 1).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":""},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 1).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"x"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"x"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.basis (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"beispiel","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"beispiel","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.basis (Variante 2): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"name":"beispiel","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 2): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":12345,"name":"beispiel","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 2): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"__ausserhalb__","name":"beispiel","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 2).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",1],["shape","definition"],["shape","basis"],["options",1],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["commit"]);
  });
  it("anfrage (Variante 2).definition.basis (Variante 2): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 2): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":12345,"ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 2).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 2).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"x","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"x","ref":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.basis (Variante 2): lehnt ab ohne ref", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 2): lehnt ab: ref mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"beispiel","ref":12345},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 2).ref: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"beispiel","ref":""},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 2).ref: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"beispiel","ref":"x"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"commit","name":"beispiel","ref":"x"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.basis (Variante 3): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"beispiel","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"beispiel","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.basis (Variante 3): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"name":"beispiel","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 3): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":12345,"name":"beispiel","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 3): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"__ausserhalb__","name":"beispiel","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 3).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",1],["shape","definition"],["shape","basis"],["options",2],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["gespeichert"]);
  });
  it("anfrage (Variante 2).definition.basis (Variante 3): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 3): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":12345,"formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 3).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 3).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"x","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"x","formatE":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.basis (Variante 3): lehnt ab ohne formatE", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 3): lehnt ab: formatE mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"beispiel","formatE":12345},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 3).formatE: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"beispiel","formatE":""},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.basis (Variante 3).formatE: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"beispiel","formatE":"x"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"gespeichert","name":"beispiel","formatE":"x"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition: nimmt an ohne vergleich (optional)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition: lehnt ab: vergleich mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":"__falsch__"},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 1): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 1): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":12345,"name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 1): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"__ausserhalb__","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 1).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",1],["shape","definition"],["shape","vergleich"],["innerType"],["options",0],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["heute"]);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 1): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 1): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":12345}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 1).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":""}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 1).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"x"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"x"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"beispiel","ref":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"beispiel","ref":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 2): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"name":"beispiel","ref":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 2): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":12345,"name":"beispiel","ref":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 2): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"__ausserhalb__","name":"beispiel","ref":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 2).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",1],["shape","definition"],["shape","vergleich"],["innerType"],["options",1],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["commit"]);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 2): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","ref":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 2): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":12345,"ref":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 2).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"","ref":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 2).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"x","ref":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"x","ref":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 2): lehnt ab ohne ref", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 2): lehnt ab: ref mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"beispiel","ref":12345}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 2).ref: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"beispiel","ref":""}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 2).ref: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"beispiel","ref":"x"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"commit","name":"beispiel","ref":"x"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 3): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"beispiel","formatE":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"beispiel","formatE":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 3): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"name":"beispiel","formatE":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 3): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":12345,"name":"beispiel","formatE":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 3): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"__ausserhalb__","name":"beispiel","formatE":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 3).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",1],["shape","definition"],["shape","vergleich"],["innerType"],["options",2],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["gespeichert"]);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 3): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","formatE":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 3): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":12345,"formatE":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 3).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"","formatE":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 3).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"x","formatE":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"x","formatE":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 3): lehnt ab ohne formatE", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 3): lehnt ab: formatE mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"beispiel","formatE":12345}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 3).formatE: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"beispiel","formatE":""}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 3).formatE: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"beispiel","formatE":"x"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"gespeichert","name":"beispiel","formatE":"x"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 4): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"beispiel","aenderungssatz":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"beispiel","aenderungssatz":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 4): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"name":"beispiel","aenderungssatz":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 4): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":12345,"name":"beispiel","aenderungssatz":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 4): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"__ausserhalb__","name":"beispiel","aenderungssatz":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 4).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",1],["shape","definition"],["shape","vergleich"],["innerType"],["options",3],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["vorschlag"]);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 4): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","aenderungssatz":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 4): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":12345,"aenderungssatz":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 4).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"","aenderungssatz":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 4).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"x","aenderungssatz":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"x","aenderungssatz":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 4): lehnt ab ohne aenderungssatz", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"beispiel"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 4): lehnt ab: aenderungssatz mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"beispiel","aenderungssatz":12345}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 4).aenderungssatz: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"beispiel","aenderungssatz":""}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 2).definition.vergleich (Variante 4).aenderungssatz: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"beispiel","aenderungssatz":"x"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"vorschlag","name":"beispiel","aenderungssatz":"x"}},"festhalten":true},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2): nimmt an ohne festhalten (optional)", () => {
    expect(S.parse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":false},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 2): lehnt ab: festhalten mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"ablegen","name":"a","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}},"festhalten":"__falsch__"},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 3): nimmt das Beispiel an", () => {
    expect(S.parse({"anfrage":{"art":"aufrufen","name":"a"},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"aufrufen","name":"a"},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("anfrage (Variante 3): lehnt ab ohne art", () => {
    expect(S.safeParse({"anfrage":{"name":"a"},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 3): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":12345,"name":"a"},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 3): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"anfrage":{"art":"__ausserhalb__","name":"a"},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 3).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","anfrage"],["options",2],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["aufrufen"]);
  });
  it("anfrage (Variante 3): lehnt ab ohne name", () => {
    expect(S.safeParse({"anfrage":{"art":"aufrufen"},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 3): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"aufrufen","name":12345},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("anfrage (Variante 3).name: lehnt ab: Text verletzt die Regel /^[a-z0-9][a-z0-9-]*$/", () => {
    expect(S.safeParse({"anfrage":{"art":"aufrufen","name":"!"},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("lehnt ab ohne umgebung", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}}}).success).toBe(false);
  });
  it("lehnt ab: umgebung mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":"__falsch__"}).success).toBe(false);
  });
  it("umgebung: lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("umgebung: lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":12345,"systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("umgebung.repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"","systemId":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("umgebung.repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"x","systemId":"beispiel","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"x","systemId":"beispiel","heute":expect.any(Function)}});
  });
  it("umgebung: lehnt ab ohne systemId", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","heute":fn}}).success).toBe(false);
  });
  it("umgebung: lehnt ab: systemId mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":12345,"heute":fn}}).success).toBe(false);
  });
  it("umgebung.systemId: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"","heute":fn}}).success).toBe(false);
  });
  it("umgebung.systemId: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"x","heute":fn}})).toEqual({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"x","heute":expect.any(Function)}});
  });
  it("umgebung: lehnt ab ohne heute", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel"}}).success).toBe(false);
  });
  it("umgebung: lehnt ab: heute mit falschem Typ", () => {
    expect(S.safeParse({"anfrage":{"art":"zeigen","definition":{"freigabe":{"elemente":["beispiel"],"zusammengeklappt":["beispiel"],"verschachtelung":[{"art":"beispiel","eltern":"quelle"}],"kantenarten":["beispiel"]},"basis":{"art":"heute","name":"beispiel"},"vergleich":{"art":"heute","name":"beispiel"}}},"umgebung":{"repoRoot":"beispiel","systemId":"beispiel","heute":"__falsch__"}}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
