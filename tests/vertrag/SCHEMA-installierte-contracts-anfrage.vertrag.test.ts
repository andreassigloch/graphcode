// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-installierte-contracts-anfrage → src/kernel/build-stamp.ts#InstallierteContractsAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { InstallierteContractsAnfrageSchema as S } from '../../src/kernel/build-stamp.js';

const INHALT_HASH = '612c3c87bf6797405b741d516ad1866d9395ec1d20276a5baf58fc676aabff2f';

describe('Vertrag SCHEMA-installierte-contracts-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("beispiel")).toEqual("beispiel");
  });
  it("lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse(12345).success).toBe(false);
  });
  it("nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse("")).toEqual("");
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
