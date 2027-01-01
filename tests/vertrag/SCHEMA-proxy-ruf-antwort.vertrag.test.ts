// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-proxy-ruf-antwort → src/surface/host-shim.ts#ProxyRufAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ProxyRufAntwortSchema as S } from '../../src/surface/host-shim.js';

const INHALT_HASH = '042593f8c06f3af13910448e80b07865b66db137c16a125291699564732eac88';

describe('Vertrag SCHEMA-proxy-ruf-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("beliebig")).toEqual("beliebig");
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
