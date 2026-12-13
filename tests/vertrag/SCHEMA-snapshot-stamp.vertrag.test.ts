// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-snapshot-stamp → src/kernel/snapshot-stamp.ts#SnapshotStampSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SnapshotStampSchema as S } from '../../src/kernel/snapshot-stamp.js';

const INHALT_HASH = '5fb4cce1fbe14e758a80dc6d3464f5f0e348cb14b5f840ea62e066eee7bc9af2';

describe('Vertrag SCHEMA-snapshot-stamp', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("0000000000000000000000000000000000000000000000000000000000000000")).toEqual("0000000000000000000000000000000000000000000000000000000000000000");
  });
  it("lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse(12345).success).toBe(false);
  });
  it("lehnt ab: Text verletzt die Regel /^[0-9a-f]{64}$/", () => {
    expect(S.safeParse("!").success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
