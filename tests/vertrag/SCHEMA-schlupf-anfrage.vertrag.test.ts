// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-schlupf-anfrage → src/projections/test-schlupf.ts#SchlupfAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SchlupfAnfrageSchema as S } from '../../src/projections/test-schlupf.js';

const INHALT_HASH = '879df335f6ba45012691c139ee23733d99eefa6c80f5171e344f4d11cb8a6e1a';

describe('Vertrag SCHEMA-schlupf-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"rot":["beispiel"],"auswahl":["beispiel"],"ausGraph":["beispiel"]})).toEqual({"rot":["beispiel"],"auswahl":["beispiel"],"ausGraph":["beispiel"]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne rot", () => {
    expect(S.safeParse({"auswahl":["beispiel"],"ausGraph":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: rot mit falschem Typ", () => {
    expect(S.safeParse({"rot":"__falsch__","auswahl":["beispiel"],"ausGraph":["beispiel"]}).success).toBe(false);
  });
  it("rot[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"rot":[12345],"auswahl":["beispiel"],"ausGraph":["beispiel"]}).success).toBe(false);
  });
  it("rot[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rot":[""],"auswahl":["beispiel"],"ausGraph":["beispiel"]})).toEqual({"rot":[""],"auswahl":["beispiel"],"ausGraph":["beispiel"]});
  });
  it("rot: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"rot":[],"auswahl":["beispiel"],"ausGraph":["beispiel"]})).toEqual({"rot":[],"auswahl":["beispiel"],"ausGraph":["beispiel"]});
  });
  it("lehnt ab ohne auswahl", () => {
    expect(S.safeParse({"rot":["beispiel"],"ausGraph":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: auswahl mit falschem Typ", () => {
    expect(S.safeParse({"rot":["beispiel"],"auswahl":"__falsch__","ausGraph":["beispiel"]}).success).toBe(false);
  });
  it("auswahl[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"rot":["beispiel"],"auswahl":[12345],"ausGraph":["beispiel"]}).success).toBe(false);
  });
  it("auswahl[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rot":["beispiel"],"auswahl":[""],"ausGraph":["beispiel"]})).toEqual({"rot":["beispiel"],"auswahl":[""],"ausGraph":["beispiel"]});
  });
  it("auswahl: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"rot":["beispiel"],"auswahl":[],"ausGraph":["beispiel"]})).toEqual({"rot":["beispiel"],"auswahl":[],"ausGraph":["beispiel"]});
  });
  it("lehnt ab ohne ausGraph", () => {
    expect(S.safeParse({"rot":["beispiel"],"auswahl":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: ausGraph mit falschem Typ", () => {
    expect(S.safeParse({"rot":["beispiel"],"auswahl":["beispiel"],"ausGraph":"__falsch__"}).success).toBe(false);
  });
  it("ausGraph[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"rot":["beispiel"],"auswahl":["beispiel"],"ausGraph":[12345]}).success).toBe(false);
  });
  it("ausGraph[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"rot":["beispiel"],"auswahl":["beispiel"],"ausGraph":[""]})).toEqual({"rot":["beispiel"],"auswahl":["beispiel"],"ausGraph":[""]});
  });
  it("ausGraph: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"rot":["beispiel"],"auswahl":["beispiel"],"ausGraph":[]})).toEqual({"rot":["beispiel"],"auswahl":["beispiel"],"ausGraph":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
