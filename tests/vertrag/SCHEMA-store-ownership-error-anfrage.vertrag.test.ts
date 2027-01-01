// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-store-ownership-error-anfrage → src/kernel/store-lock.ts#StoreOwnershipErrorAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { StoreOwnershipErrorAnfrageSchema as S } from '../../src/kernel/store-lock.js';

const INHALT_HASH = 'e52a56914c0d5d57245099a81f2c92578b6a87efa5e2419f05c6ea4081f14c20';

describe('Vertrag SCHEMA-store-ownership-error-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"})).toEqual({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne owner", () => {
    expect(S.safeParse({"lockPath":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: owner mit falschem Typ", () => {
    expect(S.safeParse({"owner":"__falsch__","lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner: lehnt ab ohne pid", () => {
    expect(S.safeParse({"owner":{"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner: lehnt ab: pid mit falschem Typ", () => {
    expect(S.safeParse({"owner":{"pid":"__falsch__","hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner.pid: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse({"owner":{"pid":0,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner.pid: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"})).toEqual({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"});
  });
  it("owner.pid: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"owner":{"pid":1.5,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner: lehnt ab ohne hostname", () => {
    expect(S.safeParse({"owner":{"pid":1,"startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner: lehnt ab: hostname mit falschem Typ", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":12345,"startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner.hostname: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner.hostname: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"owner":{"pid":1,"hostname":"x","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"})).toEqual({"owner":{"pid":1,"hostname":"x","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"});
  });
  it("owner: lehnt ab ohne startedAt", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner: lehnt ab: startedAt mit falschem Typ", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","startedAt":12345,"version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner.startedAt: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner.startedAt: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"x","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"})).toEqual({"owner":{"pid":1,"hostname":"beispiel","startedAt":"x","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"});
  });
  it("owner: nimmt an ohne version (optional)", () => {
    expect(S.parse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"})).toEqual({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"});
  });
  it("owner: lehnt ab: version mit falschem Typ", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":12345,"boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner.version: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"})).toEqual({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"});
  });
  it("owner: nimmt an ohne boot (optional)", () => {
    expect(S.parse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel"},"lockPath":"beispiel"})).toEqual({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel"},"lockPath":"beispiel"});
  });
  it("owner: lehnt ab: boot mit falschem Typ", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":"__falsch__"},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner.boot: lehnt ab ohne codeRoot", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner.boot: lehnt ab: codeRoot mit falschem Typ", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":12345,"codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner.boot.codeRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner.boot.codeRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"x","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"})).toEqual({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"x","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"beispiel"});
  });
  it("owner.boot: lehnt ab ohne codeMtimeMs", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner.boot: lehnt ab: codeMtimeMs mit falschem Typ", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":"__falsch__","contracts":"beispiel"}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner.boot: nimmt an ohne contracts (optional)", () => {
    expect(S.parse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1}},"lockPath":"beispiel"})).toEqual({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1}},"lockPath":"beispiel"});
  });
  it("owner.boot: lehnt ab: contracts mit falschem Typ", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":12345}},"lockPath":"beispiel"}).success).toBe(false);
  });
  it("owner.boot.contracts: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":""}},"lockPath":"beispiel"})).toEqual({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":""}},"lockPath":"beispiel"});
  });
  it("lehnt ab ohne lockPath", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}}}).success).toBe(false);
  });
  it("lehnt ab: lockPath mit falschem Typ", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":12345}).success).toBe(false);
  });
  it("lockPath: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":""}).success).toBe(false);
  });
  it("lockPath: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"x"})).toEqual({"owner":{"pid":1,"hostname":"beispiel","startedAt":"beispiel","version":"beispiel","boot":{"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"}},"lockPath":"x"});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
