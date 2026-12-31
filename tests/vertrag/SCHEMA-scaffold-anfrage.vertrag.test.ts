// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-scaffold-anfrage → src/surface/scaffold.ts#ScaffoldAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ScaffoldAnfrageSchema as S } from '../../src/surface/scaffold.js';

const INHALT_HASH = '18ce14253166c90b77416ba45292abbe62f1fd85272e56203c18290257de48d5';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-scaffold-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"action":"init","repoRoot":"beispiel"})).toEqual({"action":"init","repoRoot":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne action", () => {
    expect(S.safeParse({"repoRoot":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: action mit falschem Typ", () => {
    expect(S.safeParse({"action":12345,"repoRoot":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: action außerhalb des Enums", () => {
    expect(S.safeParse({"action":"__ausserhalb__","repoRoot":"beispiel"}).success).toBe(false);
  });
  it("action: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","action"]])._zod.def.entries as Record<string, unknown>)).toEqual(["init","update","remove"]);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"action":"init"}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"action":"init","repoRoot":12345}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"action":"init","repoRoot":""})).toEqual({"action":"init","repoRoot":""});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"action":"init","repoRoot":"beispiel","__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
