// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-attach-gve-anfrage → src/surface/gve.ts#AttachGveAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { AttachGveAnfrageSchema as S } from '../../src/surface/gve.js';

const INHALT_HASH = '4198621c1506001c06a45a09d13810c86267cb2c3f342b7c886ae800203b3a63';

const fn = (): number => 1;

describe('Vertrag SCHEMA-attach-gve-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1})).toEqual({"repoRoot":"beispiel","spawnImpl":expect.any(Function),"fetchImpl":expect.any(Function),"env":{"beispiel":"beispiel"},"resolveGve":expect.any(Function),"now":expect.any(Function),"allowSpawn":true,"killImpl":expect.any(Function),"pidAlive":expect.any(Function),"setIntervalImpl":expect.any(Function),"pid":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1})).toEqual({"repoRoot":"","spawnImpl":expect.any(Function),"fetchImpl":expect.any(Function),"env":{"beispiel":"beispiel"},"resolveGve":expect.any(Function),"now":expect.any(Function),"allowSpawn":true,"killImpl":expect.any(Function),"pidAlive":expect.any(Function),"setIntervalImpl":expect.any(Function),"pid":1});
  });
  it("nimmt an ohne spawnImpl (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1})).toEqual({"repoRoot":"beispiel","fetchImpl":expect.any(Function),"env":{"beispiel":"beispiel"},"resolveGve":expect.any(Function),"now":expect.any(Function),"allowSpawn":true,"killImpl":expect.any(Function),"pidAlive":expect.any(Function),"setIntervalImpl":expect.any(Function),"pid":1});
  });
  it("lehnt ab: spawnImpl mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","spawnImpl":"__falsch__","fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1}).success).toBe(false);
  });
  it("nimmt an ohne fetchImpl (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","spawnImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1})).toEqual({"repoRoot":"beispiel","spawnImpl":expect.any(Function),"env":{"beispiel":"beispiel"},"resolveGve":expect.any(Function),"now":expect.any(Function),"allowSpawn":true,"killImpl":expect.any(Function),"pidAlive":expect.any(Function),"setIntervalImpl":expect.any(Function),"pid":1});
  });
  it("lehnt ab: fetchImpl mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":"__falsch__","env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1}).success).toBe(false);
  });
  it("nimmt an ohne env (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1})).toEqual({"repoRoot":"beispiel","spawnImpl":expect.any(Function),"fetchImpl":expect.any(Function),"resolveGve":expect.any(Function),"now":expect.any(Function),"allowSpawn":true,"killImpl":expect.any(Function),"pidAlive":expect.any(Function),"setIntervalImpl":expect.any(Function),"pid":1});
  });
  it("lehnt ab: env mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":"__falsch__","resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1}).success).toBe(false);
  });
  it("env: nimmt einen leeren Record an", () => {
    expect(S.parse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1})).toEqual({"repoRoot":"beispiel","spawnImpl":expect.any(Function),"fetchImpl":expect.any(Function),"env":{},"resolveGve":expect.any(Function),"now":expect.any(Function),"allowSpawn":true,"killImpl":expect.any(Function),"pidAlive":expect.any(Function),"setIntervalImpl":expect.any(Function),"pid":1});
  });
  it("env{}: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":12345},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1}).success).toBe(false);
  });
  it("env{}: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":""},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1})).toEqual({"repoRoot":"beispiel","spawnImpl":expect.any(Function),"fetchImpl":expect.any(Function),"env":{"beispiel":""},"resolveGve":expect.any(Function),"now":expect.any(Function),"allowSpawn":true,"killImpl":expect.any(Function),"pidAlive":expect.any(Function),"setIntervalImpl":expect.any(Function),"pid":1});
  });
  it("nimmt an ohne resolveGve (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1})).toEqual({"repoRoot":"beispiel","spawnImpl":expect.any(Function),"fetchImpl":expect.any(Function),"env":{"beispiel":"beispiel"},"now":expect.any(Function),"allowSpawn":true,"killImpl":expect.any(Function),"pidAlive":expect.any(Function),"setIntervalImpl":expect.any(Function),"pid":1});
  });
  it("lehnt ab: resolveGve mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":"__falsch__","now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1}).success).toBe(false);
  });
  it("nimmt an ohne now (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1})).toEqual({"repoRoot":"beispiel","spawnImpl":expect.any(Function),"fetchImpl":expect.any(Function),"env":{"beispiel":"beispiel"},"resolveGve":expect.any(Function),"allowSpawn":true,"killImpl":expect.any(Function),"pidAlive":expect.any(Function),"setIntervalImpl":expect.any(Function),"pid":1});
  });
  it("lehnt ab: now mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":"__falsch__","allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1}).success).toBe(false);
  });
  it("nimmt an ohne allowSpawn (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1})).toEqual({"repoRoot":"beispiel","spawnImpl":expect.any(Function),"fetchImpl":expect.any(Function),"env":{"beispiel":"beispiel"},"resolveGve":expect.any(Function),"now":expect.any(Function),"killImpl":expect.any(Function),"pidAlive":expect.any(Function),"setIntervalImpl":expect.any(Function),"pid":1});
  });
  it("lehnt ab: allowSpawn mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":"__falsch__","killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":1}).success).toBe(false);
  });
  it("nimmt an ohne killImpl (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"pidAlive":fn,"setIntervalImpl":fn,"pid":1})).toEqual({"repoRoot":"beispiel","spawnImpl":expect.any(Function),"fetchImpl":expect.any(Function),"env":{"beispiel":"beispiel"},"resolveGve":expect.any(Function),"now":expect.any(Function),"allowSpawn":true,"pidAlive":expect.any(Function),"setIntervalImpl":expect.any(Function),"pid":1});
  });
  it("lehnt ab: killImpl mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":"__falsch__","pidAlive":fn,"setIntervalImpl":fn,"pid":1}).success).toBe(false);
  });
  it("nimmt an ohne pidAlive (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"setIntervalImpl":fn,"pid":1})).toEqual({"repoRoot":"beispiel","spawnImpl":expect.any(Function),"fetchImpl":expect.any(Function),"env":{"beispiel":"beispiel"},"resolveGve":expect.any(Function),"now":expect.any(Function),"allowSpawn":true,"killImpl":expect.any(Function),"setIntervalImpl":expect.any(Function),"pid":1});
  });
  it("lehnt ab: pidAlive mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":"__falsch__","setIntervalImpl":fn,"pid":1}).success).toBe(false);
  });
  it("nimmt an ohne setIntervalImpl (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"pid":1})).toEqual({"repoRoot":"beispiel","spawnImpl":expect.any(Function),"fetchImpl":expect.any(Function),"env":{"beispiel":"beispiel"},"resolveGve":expect.any(Function),"now":expect.any(Function),"allowSpawn":true,"killImpl":expect.any(Function),"pidAlive":expect.any(Function),"pid":1});
  });
  it("lehnt ab: setIntervalImpl mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":"__falsch__","pid":1}).success).toBe(false);
  });
  it("nimmt an ohne pid (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn})).toEqual({"repoRoot":"beispiel","spawnImpl":expect.any(Function),"fetchImpl":expect.any(Function),"env":{"beispiel":"beispiel"},"resolveGve":expect.any(Function),"now":expect.any(Function),"allowSpawn":true,"killImpl":expect.any(Function),"pidAlive":expect.any(Function),"setIntervalImpl":expect.any(Function)});
  });
  it("lehnt ab: pid mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","spawnImpl":fn,"fetchImpl":fn,"env":{"beispiel":"beispiel"},"resolveGve":fn,"now":fn,"allowSpawn":true,"killImpl":fn,"pidAlive":fn,"setIntervalImpl":fn,"pid":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
