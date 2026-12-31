// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-audit-trail-antwort → src/surface/audit.ts#AuditTrailAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { AuditTrailAntwortSchema as S } from '../../src/surface/audit.js';

const INHALT_HASH = '98448b7f153bda9a9cf024be80b78254d3f8923e5e8874835bc7159ebcbcec44';

describe('Vertrag SCHEMA-audit-trail-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse([{"beispiel":"beliebig"}])).toEqual([{"beispiel":"beliebig"}]);
  });
  it("lehnt einen Wert ab, der keine Liste ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("[]: lehnt einen Wert ab, der kein Record ist", () => {
    expect(S.safeParse(["__falsch__"]).success).toBe(false);
  });
  it("[]: nimmt einen leeren Record an", () => {
    expect(S.parse([{}])).toEqual([{}]);
  });
  it("nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([])).toEqual([]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
