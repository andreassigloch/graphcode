// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-write-snapshot-stamp-anfrage → src/kernel/snapshot-stamp.ts#WriteSnapshotStampAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { WriteSnapshotStampAnfrageSchema as S } from '../../src/kernel/snapshot-stamp.js';

const INHALT_HASH = '713eaf7639e9846bd64519276686cdd709154c93f990f75b0cae5b6e8e4d4b45';

describe('Vertrag SCHEMA-write-snapshot-stamp-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","snapshotRel":"beispiel"})).toEqual({"repoRoot":"beispiel","snapshotRel":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"snapshotRel":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"snapshotRel":"beispiel"}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"","snapshotRel":"beispiel"})).toEqual({"repoRoot":"","snapshotRel":"beispiel"});
  });
  it("lehnt ab ohne snapshotRel", () => {
    expect(S.safeParse({"repoRoot":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: snapshotRel mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","snapshotRel":12345}).success).toBe(false);
  });
  it("snapshotRel: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","snapshotRel":""})).toEqual({"repoRoot":"beispiel","snapshotRel":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
