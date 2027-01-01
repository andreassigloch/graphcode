// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-store-ownership-error → src/kernel/store-lock.ts#StoreOwnershipErrorSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { StoreOwnershipErrorSchema as S } from '../../src/kernel/store-lock.js';

const INHALT_HASH = '2f2f947a350de99fef8865d5aacd781b61411739b86787ac024e897971860638';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-store-ownership-error', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"})).toEqual({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne name", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"name":12345,"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: name außerhalb des Enums", () => {
    expect(S.safeParse({"name":"__ausserhalb__","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("name: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","name"]])._zod.def.values as Record<string, unknown>)).toEqual(["StoreOwnershipError"]);
  });
  it("lehnt ab ohne owner", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: owner mit falschem Typ", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":"__falsch__","lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner: lehnt ab ohne pid", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner: lehnt ab: pid mit falschem Typ", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":"__falsch__","hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner.pid: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":0,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner.pid: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"})).toEqual({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"});
  });
  it("owner.pid: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1.5,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner: lehnt ab ohne hostname", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner: lehnt ab: hostname mit falschem Typ", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":12345,"startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner.hostname: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner.hostname: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"x","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"})).toEqual({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"x","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"});
  });
  it("owner: lehnt ab ohne startedAt", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner: lehnt ab: startedAt mit falschem Typ", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":12345,"version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner.startedAt: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner.startedAt: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"x","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"})).toEqual({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"x","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"});
  });
  it("owner: nimmt an ohne version (optional)", () => {
    expect(S.parse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"})).toEqual({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"});
  });
  it("owner: lehnt ab: version mit falschem Typ", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":12345,"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner.version: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"})).toEqual({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"});
  });
  it("owner: nimmt an ohne boot (optional)", () => {
    expect(S.parse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel"},"lockPath":"beispiel","message":"beispiel"})).toEqual({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel"},"lockPath":"beispiel","message":"beispiel"});
  });
  it("owner: lehnt ab: boot mit falschem Typ", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":"__falsch__"},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner.boot: lehnt ab ohne codeRoot", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner.boot: lehnt ab: codeRoot mit falschem Typ", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":12345,"codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner.boot.codeRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner.boot.codeRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"x","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"})).toEqual({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"x","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"});
  });
  it("owner.boot: lehnt ab ohne codeMtimeMs", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner.boot: lehnt ab: codeMtimeMs mit falschem Typ", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":"__falsch__","contracts":"beispiel"}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner.boot: nimmt an ohne contracts (optional)", () => {
    expect(S.parse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1}},"lockPath":"beispiel","message":"beispiel"})).toEqual({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1}},"lockPath":"beispiel","message":"beispiel"});
  });
  it("owner.boot: lehnt ab: contracts mit falschem Typ", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":12345}},"lockPath":"beispiel","message":"beispiel"}).success).toBe(false);
  });
  it("owner.boot.contracts: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":""}},"lockPath":"beispiel","message":"beispiel"})).toEqual({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":""}},"lockPath":"beispiel","message":"beispiel"});
  });
  it("lehnt ab ohne lockPath", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"message":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: lockPath mit falschem Typ", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":12345,"message":"beispiel"}).success).toBe(false);
  });
  it("lockPath: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"","message":"beispiel"}).success).toBe(false);
  });
  it("lockPath: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"x","message":"beispiel"})).toEqual({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"x","message":"beispiel"});
  });
  it("lehnt ab ohne message", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: message mit falschem Typ", () => {
    expect(S.safeParse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":12345}).success).toBe(false);
  });
  it("message: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":""})).toEqual({"name":"StoreOwnershipError","owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel","message":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
