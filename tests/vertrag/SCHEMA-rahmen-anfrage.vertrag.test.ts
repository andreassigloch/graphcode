// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-rahmen-anfrage → src/projections/rahmen.ts#RahmenAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RahmenAnfrageSchema as S } from '../../src/projections/rahmen.js';

const INHALT_HASH = 'd7a100988d4cbbf20b6dddb5e18f879694340b5d15c3b7c6c3732c81708388a8';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-rahmen-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne graph", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: graph mit falschem Typ", () => {
    expect(S.safeParse({"graph":"__falsch__"}).success).toBe(false);
  });
  it("graph: lehnt ab ohne elements", () => {
    expect(S.safeParse({"graph":{"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph: lehnt ab: elements mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":"__falsch__","traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"graph":{"elements":["__falsch__"],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[]: lehnt ab ohne id", () => {
    expect(S.safeParse({"graph":{"elements":[{"type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[]: lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":12345,"type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[].id: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.elements[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":12345,"name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[]: lehnt ab: type außerhalb des Enums", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"__ausserhalb__","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[].type: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","graph"],["shape","elements"],["element"],["shape","type"]])._zod.def.entries as Record<string, unknown>)).toEqual(["SYS","UC","ACTOR","FCHAIN","FUNC","FLOW","REQ","TEST","MOD","SCHEMA","CR","MS"]);
  });
  it("graph.elements[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":12345,"description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.elements[]: lehnt ab ohne description", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[]: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":12345,"method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[].description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.elements[]: nimmt an ohne method (optional)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.elements[]: lehnt ab: method mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":12345,"kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[]: lehnt ab: method außerhalb des Enums", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"__ausserhalb__","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[].method: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","graph"],["shape","elements"],["element"],["shape","method"],["innerType"]])._zod.def.entries as Record<string, unknown>)).toEqual(["test","inspection","analysis","demonstration"]);
  });
  it("graph.elements[]: nimmt an ohne kinds (optional)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.elements[]: lehnt ab: kinds mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":"__falsch__","attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[].kinds[]: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","graph"],["shape","elements"],["element"],["shape","kinds"],["innerType"],["element"]])._zod.def.entries as Record<string, unknown>)).toEqual(["functional","non-functional"]);
  });
  it("graph.elements[].kinds[]: nimmt functional an", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.elements[].kinds[]: nimmt non-functional an", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["non-functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["non-functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.elements[].kinds[]: lehnt einen Wert außerhalb ab", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["__ausserhalb__"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[].kinds: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":[],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":[],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.elements[]: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.elements[]: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":"__falsch__","status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[].attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.elements[]: nimmt an ohne status (optional)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.elements[]: lehnt ab: status mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":12345,"created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[]: lehnt ab: status außerhalb des Enums", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"__ausserhalb__","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[].status: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","graph"],["shape","elements"],["element"],["shape","status"],["innerType"]])._zod.def.entries as Record<string, unknown>)).toEqual(["draft","reviewed","open","done"]);
  });
  it("graph.elements[]: lehnt ab ohne created_at", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[]: lehnt ab: created_at mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":12345,"updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[].created_at: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.elements[]: nimmt an ohne updated_at (optional)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.elements[]: lehnt ab: updated_at mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":12345}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.elements[].updated_at: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":""}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":""}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.elements: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"graph":{"elements":[],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph: lehnt ab ohne traces", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph: lehnt ab: traces mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":"__falsch__"}}).success).toBe(false);
  });
  it("graph.traces[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":["__falsch__"]}}).success).toBe(false);
  });
  it("graph.traces[]: lehnt ab ohne source", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[]: lehnt ab: source mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":12345,"target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[].source: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.traces[]: lehnt ab ohne target", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[]: lehnt ab: target mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":12345,"type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[].target: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.traces[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":12345,"label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[]: lehnt ab: type außerhalb des Enums", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"__ausserhalb__","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[].type: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","graph"],["shape","traces"],["element"],["shape","type"]])._zod.def.entries as Record<string, unknown>)).toEqual(["compose","io","satisfy","verify","allocate","relation"]);
  });
  it("graph.traces[]: nimmt an ohne label (optional)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.traces[]: lehnt ab: label mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":12345,"weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[].label: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.traces[]: nimmt an ohne weight (optional)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.traces[]: lehnt ab: weight mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":"__falsch__","attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[]: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.traces[]: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":"__falsch__","created_at":"beispiel","verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[].attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{},"created_at":"beispiel","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{},"created_at":"beispiel","verified_at":"beispiel"}]}});
  });
  it("graph.traces[]: lehnt ab ohne created_at", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[]: lehnt ab: created_at mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":12345,"verified_at":"beispiel"}]}}).success).toBe(false);
  });
  it("graph.traces[].created_at: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"","verified_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"","verified_at":"beispiel"}]}});
  });
  it("graph.traces[]: nimmt an ohne verified_at (optional)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel"}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel"}]}});
  });
  it("graph.traces[]: lehnt ab: verified_at mit falschem Typ", () => {
    expect(S.safeParse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":12345}]}}).success).toBe(false);
  });
  it("graph.traces[].verified_at: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":""}]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[{"source":"beispiel","target":"beispiel","type":"compose","label":"beispiel","weight":1,"attributes":{"beispiel":"beliebig"},"created_at":"beispiel","verified_at":""}]}});
  });
  it("graph.traces: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[]}})).toEqual({"graph":{"elements":[{"id":"beispiel","type":"SYS","name":"beispiel","description":"beispiel","method":"test","kinds":["functional"],"attributes":{"beispiel":"beliebig"},"status":"draft","created_at":"beispiel","updated_at":"beispiel"}],"traces":[]}});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
