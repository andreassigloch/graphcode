// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-collect-status-anfrage → src/surface/status.ts#CollectStatusAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { CollectStatusAnfrageSchema as S } from '../../src/surface/status.js';

const INHALT_HASH = '14b82f00fc41c95ab58e5288edddb7e7f6d694c1f6f81f968a3087a991267143';

const fn = (): number => 1;

describe('Vertrag SCHEMA-collect-status-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","fetchImpl":fn,"pidAlive":fn,"hostnameImpl":fn,"cliVersion":"beispiel","plattenStand":fn})).toEqual({"repoRoot":"beispiel","fetchImpl":expect.any(Function),"pidAlive":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel","plattenStand":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"fetchImpl":fn,"pidAlive":fn,"hostnameImpl":fn,"cliVersion":"beispiel","plattenStand":fn}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"fetchImpl":fn,"pidAlive":fn,"hostnameImpl":fn,"cliVersion":"beispiel","plattenStand":fn}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"","fetchImpl":fn,"pidAlive":fn,"hostnameImpl":fn,"cliVersion":"beispiel","plattenStand":fn})).toEqual({"repoRoot":"","fetchImpl":expect.any(Function),"pidAlive":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel","plattenStand":expect.any(Function)});
  });
  it("nimmt an ohne fetchImpl (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","pidAlive":fn,"hostnameImpl":fn,"cliVersion":"beispiel","plattenStand":fn})).toEqual({"repoRoot":"beispiel","pidAlive":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel","plattenStand":expect.any(Function)});
  });
  it("lehnt ab: fetchImpl mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","fetchImpl":"__falsch__","pidAlive":fn,"hostnameImpl":fn,"cliVersion":"beispiel","plattenStand":fn}).success).toBe(false);
  });
  it("nimmt an ohne pidAlive (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","fetchImpl":fn,"hostnameImpl":fn,"cliVersion":"beispiel","plattenStand":fn})).toEqual({"repoRoot":"beispiel","fetchImpl":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel","plattenStand":expect.any(Function)});
  });
  it("lehnt ab: pidAlive mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","fetchImpl":fn,"pidAlive":"__falsch__","hostnameImpl":fn,"cliVersion":"beispiel","plattenStand":fn}).success).toBe(false);
  });
  it("nimmt an ohne hostnameImpl (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","fetchImpl":fn,"pidAlive":fn,"cliVersion":"beispiel","plattenStand":fn})).toEqual({"repoRoot":"beispiel","fetchImpl":expect.any(Function),"pidAlive":expect.any(Function),"cliVersion":"beispiel","plattenStand":expect.any(Function)});
  });
  it("lehnt ab: hostnameImpl mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","fetchImpl":fn,"pidAlive":fn,"hostnameImpl":"__falsch__","cliVersion":"beispiel","plattenStand":fn}).success).toBe(false);
  });
  it("nimmt an ohne cliVersion (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","fetchImpl":fn,"pidAlive":fn,"hostnameImpl":fn,"plattenStand":fn})).toEqual({"repoRoot":"beispiel","fetchImpl":expect.any(Function),"pidAlive":expect.any(Function),"hostnameImpl":expect.any(Function),"plattenStand":expect.any(Function)});
  });
  it("lehnt ab: cliVersion mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","fetchImpl":fn,"pidAlive":fn,"hostnameImpl":fn,"cliVersion":12345,"plattenStand":fn}).success).toBe(false);
  });
  it("cliVersion: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","fetchImpl":fn,"pidAlive":fn,"hostnameImpl":fn,"cliVersion":"","plattenStand":fn})).toEqual({"repoRoot":"beispiel","fetchImpl":expect.any(Function),"pidAlive":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"","plattenStand":expect.any(Function)});
  });
  it("nimmt an ohne plattenStand (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","fetchImpl":fn,"pidAlive":fn,"hostnameImpl":fn,"cliVersion":"beispiel"})).toEqual({"repoRoot":"beispiel","fetchImpl":expect.any(Function),"pidAlive":expect.any(Function),"hostnameImpl":expect.any(Function),"cliVersion":"beispiel"});
  });
  it("lehnt ab: plattenStand mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","fetchImpl":fn,"pidAlive":fn,"hostnameImpl":fn,"cliVersion":"beispiel","plattenStand":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
