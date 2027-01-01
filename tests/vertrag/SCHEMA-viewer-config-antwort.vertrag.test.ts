// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-viewer-config-antwort → src/surface/viewer-config-contract.ts#ViewerKonfigurationSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ViewerKonfigurationSchema as S } from '../../src/surface/viewer-config-contract.js';

const INHALT_HASH = 'c65ae4c97f2343d705c3953245bd3ebc2c4fcf381b9f820d4d9e84737d343dcc';

describe('Vertrag SCHEMA-viewer-config-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beliebig"})).toEqual({"repoRoot":"beliebig"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("nimmt an ohne repoRoot (optional)", () => {
    expect(S.parse({})).toEqual({});
  });
  it("nimmt an: unbekanntes Zusatzfeld (offenes Objekt)", () => {
    expect(S.parse({"repoRoot":"beliebig","__zusatz__":1})).toEqual({"repoRoot":"beliebig","__zusatz__":1});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
