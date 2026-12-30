// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-sicht-rueckmeldung → packages/graph-api-core/src/sicht.ts#SichtRueckmeldungSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SichtRueckmeldungSchema as S } from '@sigloch/graph-api-core';

const INHALT_HASH = '5f5233c49cfd3f97fe4a0a52a5cc0ae1622147862a49354b7389c6ec00813f82';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-sicht-rueckmeldung', () => {
  it("Variante 1: nimmt das Beispiel an", () => {
    expect(S.parse({"art":"abgelegt","name":"a","datei":"beispiel","ersetzt":true})).toEqual({"art":"abgelegt","name":"a","datei":"beispiel","ersetzt":true});
  });
  it("Variante 1: lehnt ab ohne art", () => {
    expect(S.safeParse({"name":"a","datei":"beispiel","ersetzt":true}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"art":12345,"name":"a","datei":"beispiel","ersetzt":true}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"art":"__ausserhalb__","name":"a","datei":"beispiel","ersetzt":true}).success).toBe(false);
  });
  it("Variante 1.art: Werteliste unverändert", () => {
    expect(Object.values(bei([["options",0],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["abgelegt"]);
  });
  it("Variante 1: lehnt ab ohne name", () => {
    expect(S.safeParse({"art":"abgelegt","datei":"beispiel","ersetzt":true}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"art":"abgelegt","name":12345,"datei":"beispiel","ersetzt":true}).success).toBe(false);
  });
  it("Variante 1.name: lehnt ab: Text verletzt die Regel /^[a-z0-9][a-z0-9-]*$/", () => {
    expect(S.safeParse({"art":"abgelegt","name":"!","datei":"beispiel","ersetzt":true}).success).toBe(false);
  });
  it("Variante 1: lehnt ab ohne datei", () => {
    expect(S.safeParse({"art":"abgelegt","name":"a","ersetzt":true}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: datei mit falschem Typ", () => {
    expect(S.safeParse({"art":"abgelegt","name":"a","datei":12345,"ersetzt":true}).success).toBe(false);
  });
  it("Variante 1.datei: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"art":"abgelegt","name":"a","datei":"","ersetzt":true}).success).toBe(false);
  });
  it("Variante 1.datei: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"art":"abgelegt","name":"a","datei":"x","ersetzt":true})).toEqual({"art":"abgelegt","name":"a","datei":"x","ersetzt":true});
  });
  it("Variante 1: lehnt ab ohne ersetzt", () => {
    expect(S.safeParse({"art":"abgelegt","name":"a","datei":"beispiel"}).success).toBe(false);
  });
  it("Variante 1: lehnt ab: ersetzt mit falschem Typ", () => {
    expect(S.safeParse({"art":"abgelegt","name":"a","datei":"beispiel","ersetzt":"__falsch__"}).success).toBe(false);
  });
  it("Variante 2: nimmt das Beispiel an", () => {
    expect(S.parse({"art":"fehler","grund":"name-unbekannt","meldung":"beispiel","abgelegte":["a"]})).toEqual({"art":"fehler","grund":"name-unbekannt","meldung":"beispiel","abgelegte":["a"]});
  });
  it("Variante 2: lehnt ab ohne art", () => {
    expect(S.safeParse({"grund":"name-unbekannt","meldung":"beispiel","abgelegte":["a"]}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"art":12345,"grund":"name-unbekannt","meldung":"beispiel","abgelegte":["a"]}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"art":"__ausserhalb__","grund":"name-unbekannt","meldung":"beispiel","abgelegte":["a"]}).success).toBe(false);
  });
  it("Variante 2.art: Werteliste unverändert", () => {
    expect(Object.values(bei([["options",1],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["fehler"]);
  });
  it("Variante 2: lehnt ab ohne grund", () => {
    expect(S.safeParse({"art":"fehler","meldung":"beispiel","abgelegte":["a"]}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: grund mit falschem Typ", () => {
    expect(S.safeParse({"art":"fehler","grund":12345,"meldung":"beispiel","abgelegte":["a"]}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: grund außerhalb des Enums", () => {
    expect(S.safeParse({"art":"fehler","grund":"__ausserhalb__","meldung":"beispiel","abgelegte":["a"]}).success).toBe(false);
  });
  it("Variante 2.grund: Werteliste unverändert", () => {
    expect(Object.values(bei([["options",1],["shape","grund"]])._zod.def.entries as Record<string, unknown>)).toEqual(["name-unbekannt","commit-unbekannt","commit-ohne-modell","format-e-ungueltig","aenderungssatz-ungueltig","definition-ungueltig","ablage-nicht-schreibbar"]);
  });
  it("Variante 2: lehnt ab ohne meldung", () => {
    expect(S.safeParse({"art":"fehler","grund":"name-unbekannt","abgelegte":["a"]}).success).toBe(false);
  });
  it("Variante 2: lehnt ab: meldung mit falschem Typ", () => {
    expect(S.safeParse({"art":"fehler","grund":"name-unbekannt","meldung":12345,"abgelegte":["a"]}).success).toBe(false);
  });
  it("Variante 2.meldung: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"art":"fehler","grund":"name-unbekannt","meldung":"","abgelegte":["a"]}).success).toBe(false);
  });
  it("Variante 2.meldung: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"art":"fehler","grund":"name-unbekannt","meldung":"x","abgelegte":["a"]})).toEqual({"art":"fehler","grund":"name-unbekannt","meldung":"x","abgelegte":["a"]});
  });
  it("Variante 2: nimmt an ohne abgelegte (optional)", () => {
    expect(S.parse({"art":"fehler","grund":"name-unbekannt","meldung":"beispiel"})).toEqual({"art":"fehler","grund":"name-unbekannt","meldung":"beispiel","abgelegte":[]});
  });
  it("Variante 2: lehnt ab: abgelegte mit falschem Typ", () => {
    expect(S.safeParse({"art":"fehler","grund":"name-unbekannt","meldung":"beispiel","abgelegte":"__falsch__"}).success).toBe(false);
  });
  it("Variante 2.abgelegte[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"art":"fehler","grund":"name-unbekannt","meldung":"beispiel","abgelegte":[12345]}).success).toBe(false);
  });
  it("Variante 2.abgelegte[]: lehnt ab: Text verletzt die Regel /^[a-z0-9][a-z0-9-]*$/", () => {
    expect(S.safeParse({"art":"fehler","grund":"name-unbekannt","meldung":"beispiel","abgelegte":["!"]}).success).toBe(false);
  });
  it("Variante 2.abgelegte: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"art":"fehler","grund":"name-unbekannt","meldung":"beispiel","abgelegte":[]})).toEqual({"art":"fehler","grund":"name-unbekannt","meldung":"beispiel","abgelegte":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
