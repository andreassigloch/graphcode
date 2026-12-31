// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-serve-stdio-anfrage → src/surface/mcp-server.ts#ServeStdioAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ServeStdioAnfrageSchema as S } from '../../src/surface/mcp-server.js';

const INHALT_HASH = '6716c01cbb402f60c57deb878098b2abb50dc272998cf56cc61b577908a98612';

describe('Vertrag SCHEMA-serve-stdio-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","scope":{"workspaceId":"beispiel","systemId":"beispiel"}})).toEqual({"repoRoot":"beispiel","scope":{"workspaceId":"beispiel","systemId":"beispiel"}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("nimmt an ohne repoRoot (optional)", () => {
    expect(S.parse({"scope":{"workspaceId":"beispiel","systemId":"beispiel"}})).toEqual({"scope":{"workspaceId":"beispiel","systemId":"beispiel"}});
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"scope":{"workspaceId":"beispiel","systemId":"beispiel"}}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"","scope":{"workspaceId":"beispiel","systemId":"beispiel"}})).toEqual({"repoRoot":"","scope":{"workspaceId":"beispiel","systemId":"beispiel"}});
  });
  it("nimmt an ohne scope (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel"})).toEqual({"repoRoot":"beispiel"});
  });
  it("lehnt ab: scope mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","scope":"__falsch__"}).success).toBe(false);
  });
  it("scope: lehnt ab ohne workspaceId", () => {
    expect(S.safeParse({"repoRoot":"beispiel","scope":{"systemId":"beispiel"}}).success).toBe(false);
  });
  it("scope: lehnt ab: workspaceId mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","scope":{"workspaceId":12345,"systemId":"beispiel"}}).success).toBe(false);
  });
  it("scope.workspaceId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","scope":{"workspaceId":"","systemId":"beispiel"}})).toEqual({"repoRoot":"beispiel","scope":{"workspaceId":"","systemId":"beispiel"}});
  });
  it("scope: lehnt ab ohne systemId", () => {
    expect(S.safeParse({"repoRoot":"beispiel","scope":{"workspaceId":"beispiel"}}).success).toBe(false);
  });
  it("scope: lehnt ab: systemId mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","scope":{"workspaceId":"beispiel","systemId":12345}}).success).toBe(false);
  });
  it("scope.systemId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"beispiel","scope":{"workspaceId":"beispiel","systemId":""}})).toEqual({"repoRoot":"beispiel","scope":{"workspaceId":"beispiel","systemId":""}});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","scope":{"workspaceId":"beispiel","systemId":"beispiel"},"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
