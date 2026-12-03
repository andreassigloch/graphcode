// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-get-node-answer → src/surface/read.ts#GraphGetNodeAnswerSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphGetNodeAnswerSchema as S } from '../../src/surface/read.js';

const INHALT_HASH = 'f38f2978216bcdb82fbeaaa835e9bae7a268f910792578271325f126f0412ece';

describe('Vertrag SCHEMA-get-node-answer', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0})).toEqual({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne node", () => {
    expect(S.safeParse({"graphVersion":0}).success).toBe(false);
  });
  it("lehnt ab: node mit falschem Typ", () => {
    expect(S.safeParse({"node":"__falsch__","graphVersion":0}).success).toBe(false);
  });
  it("node: nimmt null an", () => {
    expect(S.parse({"node":null,"graphVersion":0})).toEqual({"node":null,"graphVersion":0});
  });
  it("node: lehnt ab ohne uid", () => {
    expect(S.safeParse({"node":{"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0}).success).toBe(false);
  });
  it("node: lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"node":{"uid":12345,"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0}).success).toBe(false);
  });
  it("node.uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"node":{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0})).toEqual({"node":{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0});
  });
  it("node: lehnt ab ohne type", () => {
    expect(S.safeParse({"node":{"uid":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0}).success).toBe(false);
  });
  it("node: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"node":{"uid":"beispiel","type":12345,"name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0}).success).toBe(false);
  });
  it("node.type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"node":{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0})).toEqual({"node":{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0});
  });
  it("node: lehnt ab ohne name", () => {
    expect(S.safeParse({"node":{"uid":"beispiel","type":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0}).success).toBe(false);
  });
  it("node: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"node":{"uid":"beispiel","type":"beispiel","name":12345,"description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0}).success).toBe(false);
  });
  it("node.name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"node":{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0})).toEqual({"node":{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0});
  });
  it("node: nimmt an ohne description (optional)", () => {
    expect(S.parse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0})).toEqual({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0});
  });
  it("node: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":12345,"attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0}).success).toBe(false);
  });
  it("node.description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0})).toEqual({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0});
  });
  it("node: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0})).toEqual({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0});
  });
  it("node: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":"__falsch__","createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0}).success).toBe(false);
  });
  it("node.attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0})).toEqual({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0});
  });
  it("node: nimmt an ohne createdAt (optional)", () => {
    expect(S.parse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"updatedAt":"beispiel"},"graphVersion":0})).toEqual({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"updatedAt":"beispiel"},"graphVersion":0});
  });
  it("node: lehnt ab: createdAt mit falschem Typ", () => {
    expect(S.safeParse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":12345,"updatedAt":"beispiel"},"graphVersion":0}).success).toBe(false);
  });
  it("node.createdAt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"","updatedAt":"beispiel"},"graphVersion":0})).toEqual({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"","updatedAt":"beispiel"},"graphVersion":0});
  });
  it("node: nimmt an ohne updatedAt (optional)", () => {
    expect(S.parse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel"},"graphVersion":0})).toEqual({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel"},"graphVersion":0});
  });
  it("node: lehnt ab: updatedAt mit falschem Typ", () => {
    expect(S.safeParse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":12345},"graphVersion":0}).success).toBe(false);
  });
  it("node.updatedAt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":""},"graphVersion":0})).toEqual({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":""},"graphVersion":0});
  });
  it("lehnt ab ohne graphVersion", () => {
    expect(S.safeParse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}}).success).toBe(false);
  });
  it("lehnt ab: graphVersion mit falschem Typ", () => {
    expect(S.safeParse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":"__falsch__"}).success).toBe(false);
  });
  it("graphVersion: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":-1}).success).toBe(false);
  });
  it("graphVersion: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0})).toEqual({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0});
  });
  it("graphVersion: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0.5}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"},"graphVersion":0,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
