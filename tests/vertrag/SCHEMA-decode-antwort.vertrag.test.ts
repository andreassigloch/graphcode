// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-decode-antwort → src/kernel/format-e-commands.ts#DecodeAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { DecodeAntwortSchema as S } from '../../src/kernel/format-e-commands.js';

const INHALT_HASH = 'a1cd1b2c512f0c58c8163799379ebb52ae599129aff6fa50cfd0781414a2ede5';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-decode-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne commands", () => {
    expect(S.safeParse({"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: commands mit falschem Typ", () => {
    expect(S.safeParse({"commands":"__falsch__","unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 1): lehnt ab ohne op", () => {
    expect(S.safeParse({"commands":[{"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 1): lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":12345,"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 1): lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"commands":[{"op":"__ausserhalb__","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 1).op: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","commands"],["element"],["options",0],["shape","op"]])._zod.def.values as Record<string, unknown>)).toEqual(["add-node"]);
  });
  it("commands[] (Variante 1): lehnt ab ohne node", () => {
    expect(S.safeParse({"commands":[{"op":"add-node"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 1): lehnt ab: node mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"add-node","node":"__falsch__"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node: lehnt ab ohne uid", () => {
    expect(S.safeParse({"commands":[{"op":"add-node","node":{"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node: lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"add-node","node":{"uid":12345,"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node.uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"add-node","node":{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-node","node":{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 1).node: lehnt ab ohne type", () => {
    expect(S.safeParse({"commands":[{"op":"add-node","node":{"uid":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":12345,"name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node.type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 1).node: lehnt ab ohne name", () => {
    expect(S.safeParse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":12345,"description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node.name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 1).node: nimmt an ohne description (optional)", () => {
    expect(S.parse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 1).node: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":12345,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node.description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 1).node: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 1).node: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":"__falsch__"}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node.attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 2): lehnt ab ohne op", () => {
    expect(S.safeParse({"commands":[{"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 2): lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":12345,"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 2): lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"commands":[{"op":"__ausserhalb__","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 2).op: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","commands"],["element"],["options",1],["shape","op"]])._zod.def.values as Record<string, unknown>)).toEqual(["update-node"]);
  });
  it("commands[] (Variante 2): lehnt ab ohne node", () => {
    expect(S.safeParse({"commands":[{"op":"update-node"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 2): lehnt ab: node mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"update-node","node":"__falsch__"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 2).node: lehnt ab ohne uid", () => {
    expect(S.safeParse({"commands":[{"op":"update-node","node":{"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 2).node: lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"update-node","node":{"uid":12345,"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 2).node.uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"update-node","node":{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-node","node":{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 2).node: nimmt an ohne type (optional)", () => {
    expect(S.parse({"commands":[{"op":"update-node","node":{"uid":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-node","node":{"uid":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 2).node: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":12345,"name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 2).node.type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 2).node: nimmt an ohne name (optional)", () => {
    expect(S.parse({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 2).node: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":12345,"description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 2).node.name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 2).node: nimmt an ohne description (optional)", () => {
    expect(S.parse({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 2).node: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":12345,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 2).node.description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 2).node: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 2).node: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":"__falsch__"}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 2).node.attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 3): nimmt das Beispiel an", () => {
    expect(S.parse({"commands":[{"op":"delete-node","uid":"beispiel"}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"delete-node","uid":"beispiel"}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 3): lehnt ab ohne op", () => {
    expect(S.safeParse({"commands":[{"uid":"beispiel"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 3): lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":12345,"uid":"beispiel"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 3): lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"commands":[{"op":"__ausserhalb__","uid":"beispiel"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 3).op: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","commands"],["element"],["options",2],["shape","op"]])._zod.def.values as Record<string, unknown>)).toEqual(["delete-node"]);
  });
  it("commands[] (Variante 3): lehnt ab ohne uid", () => {
    expect(S.safeParse({"commands":[{"op":"delete-node"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 3): lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"delete-node","uid":12345}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 3).uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"delete-node","uid":""}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"delete-node","uid":""}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 4): nimmt das Beispiel an", () => {
    expect(S.parse({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 4): lehnt ab ohne op", () => {
    expect(S.safeParse({"commands":[{"edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 4): lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":12345,"edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 4): lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"commands":[{"op":"__ausserhalb__","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 4).op: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","commands"],["element"],["options",3],["shape","op"]])._zod.def.values as Record<string, unknown>)).toEqual(["add-edge"]);
  });
  it("commands[] (Variante 4): lehnt ab ohne edge", () => {
    expect(S.safeParse({"commands":[{"op":"add-edge"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 4): lehnt ab: edge mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"add-edge","edge":"__falsch__"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge: lehnt ab ohne sourceId", () => {
    expect(S.safeParse({"commands":[{"op":"add-edge","edge":{"targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge: lehnt ab: sourceId mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"add-edge","edge":{"sourceId":12345,"targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge.sourceId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"add-edge","edge":{"sourceId":"","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-edge","edge":{"sourceId":"","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 4).edge: lehnt ab ohne targetId", () => {
    expect(S.safeParse({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge: lehnt ab: targetId mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":12345,"edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge.targetId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 4).edge: lehnt ab ohne edgeType", () => {
    expect(S.safeParse({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":12345,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge.edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 4).edge: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 4).edge: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":"__falsch__"}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge.attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 5): nimmt das Beispiel an", () => {
    expect(S.parse({"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 5): lehnt ab ohne op", () => {
    expect(S.safeParse({"commands":[{"edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 5): lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":12345,"edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 5): lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"commands":[{"op":"__ausserhalb__","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 5).op: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","commands"],["element"],["options",4],["shape","op"]])._zod.def.values as Record<string, unknown>)).toEqual(["delete-edge"]);
  });
  it("commands[] (Variante 5): lehnt ab ohne edge", () => {
    expect(S.safeParse({"commands":[{"op":"delete-edge"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 5): lehnt ab: edge mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"delete-edge","edge":"__falsch__"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 5).edge: lehnt ab ohne sourceId", () => {
    expect(S.safeParse({"commands":[{"op":"delete-edge","edge":{"targetId":"beispiel","edgeType":"beispiel"}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 5).edge: lehnt ab: sourceId mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"delete-edge","edge":{"sourceId":12345,"targetId":"beispiel","edgeType":"beispiel"}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 5).edge.sourceId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"delete-edge","edge":{"sourceId":"","targetId":"beispiel","edgeType":"beispiel"}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"delete-edge","edge":{"sourceId":"","targetId":"beispiel","edgeType":"beispiel"}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 5).edge: lehnt ab ohne targetId", () => {
    expect(S.safeParse({"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","edgeType":"beispiel"}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 5).edge: lehnt ab: targetId mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":12345,"edgeType":"beispiel"}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 5).edge.targetId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"","edgeType":"beispiel"}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"","edgeType":"beispiel"}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 5).edge: lehnt ab ohne edgeType", () => {
    expect(S.safeParse({"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"beispiel"}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 5).edge: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":12345}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 5).edge.edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":""}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":""}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 6): nimmt das Beispiel an", () => {
    expect(S.parse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 6): lehnt ab ohne op", () => {
    expect(S.safeParse({"commands":[{"edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6): lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":12345,"edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6): lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"commands":[{"op":"__ausserhalb__","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6).op: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","commands"],["element"],["options",5],["shape","op"]])._zod.def.values as Record<string, unknown>)).toEqual(["update-edge"]);
  });
  it("commands[] (Variante 6): lehnt ab ohne edge", () => {
    expect(S.safeParse({"commands":[{"op":"update-edge","set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6): lehnt ab: edge mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"update-edge","edge":"__falsch__","set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6).edge: lehnt ab ohne sourceId", () => {
    expect(S.safeParse({"commands":[{"op":"update-edge","edge":{"targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6).edge: lehnt ab: sourceId mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"update-edge","edge":{"sourceId":12345,"targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6).edge.sourceId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"update-edge","edge":{"sourceId":"","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-edge","edge":{"sourceId":"","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 6).edge: lehnt ab ohne targetId", () => {
    expect(S.safeParse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6).edge: lehnt ab: targetId mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":12345,"edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6).edge.targetId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 6).edge: lehnt ab ohne edgeType", () => {
    expect(S.safeParse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6).edge: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":12345},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6).edge.edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":""},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":""},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 6): lehnt ab ohne set", () => {
    expect(S.safeParse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6): lehnt ab: set mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":"__falsch__"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6).set: nimmt an ohne edgeType (optional)", () => {
    expect(S.parse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 6).set: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":12345,"flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6).set.edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"","flip":true,"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 6).set: nimmt an ohne flip (optional)", () => {
    expect(S.parse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 6).set: lehnt ab: flip mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":"__falsch__","attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6).set: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 6).set: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":"__falsch__"}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6).set.attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 6).set: lehnt ab: keines von edgeType, flip, attributes gesetzt", () => {
    expect(S.safeParse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{}}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 6).set: nimmt an: nur edgeType gesetzt (mindestens eines von edgeType, flip, attributes)", () => {
    expect(S.parse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel"}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel"}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 6).set: nimmt an: nur flip gesetzt (mindestens eines von edgeType, flip, attributes)", () => {
    expect(S.parse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"flip":true}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"flip":true}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 6).set: nimmt an: nur attributes gesetzt (mindestens eines von edgeType, flip, attributes)", () => {
    expect(S.parse({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"attributes":{"beispiel":"beliebig"}}}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 7): nimmt das Beispiel an", () => {
    expect(S.parse({"commands":[{"op":"merge-nodes","sourceUid":"beispiel","targetUid":"beispiel"}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"merge-nodes","sourceUid":"beispiel","targetUid":"beispiel"}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 7): lehnt ab ohne op", () => {
    expect(S.safeParse({"commands":[{"sourceUid":"beispiel","targetUid":"beispiel"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 7): lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":12345,"sourceUid":"beispiel","targetUid":"beispiel"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 7): lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"commands":[{"op":"__ausserhalb__","sourceUid":"beispiel","targetUid":"beispiel"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 7).op: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","commands"],["element"],["options",6],["shape","op"]])._zod.def.values as Record<string, unknown>)).toEqual(["merge-nodes"]);
  });
  it("commands[] (Variante 7): lehnt ab ohne sourceUid", () => {
    expect(S.safeParse({"commands":[{"op":"merge-nodes","targetUid":"beispiel"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 7): lehnt ab: sourceUid mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"merge-nodes","sourceUid":12345,"targetUid":"beispiel"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 7).sourceUid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"merge-nodes","sourceUid":"","targetUid":"beispiel"}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"merge-nodes","sourceUid":"","targetUid":"beispiel"}],"unnamed":["beispiel"]});
  });
  it("commands[] (Variante 7): lehnt ab ohne targetUid", () => {
    expect(S.safeParse({"commands":[{"op":"merge-nodes","sourceUid":"beispiel"}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 7): lehnt ab: targetUid mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"merge-nodes","sourceUid":"beispiel","targetUid":12345}],"unnamed":["beispiel"]}).success).toBe(false);
  });
  it("commands[] (Variante 7).targetUid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"merge-nodes","sourceUid":"beispiel","targetUid":""}],"unnamed":["beispiel"]})).toEqual({"commands":[{"op":"merge-nodes","sourceUid":"beispiel","targetUid":""}],"unnamed":["beispiel"]});
  });
  it("commands: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"commands":[],"unnamed":["beispiel"]})).toEqual({"commands":[],"unnamed":["beispiel"]});
  });
  it("lehnt ab ohne unnamed", () => {
    expect(S.safeParse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("lehnt ab: unnamed mit falschem Typ", () => {
    expect(S.safeParse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":"__falsch__"}).success).toBe(false);
  });
  it("unnamed[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":[12345]}).success).toBe(false);
  });
  it("unnamed[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":[""]})).toEqual({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":[""]});
  });
  it("unnamed: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":[]})).toEqual({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}],"unnamed":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
