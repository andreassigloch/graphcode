// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-init-anfrage → src/surface/init-verb.ts#InitAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { InitAnfrageSchema as S } from '../../src/surface/init-verb.js';

const INHALT_HASH = 'c04a90438c37613202341b9fdb3476e6a0172f84a38f12e5d2d9c73ef0ac1ddd';

const fn = (): number => 1;

describe('Vertrag SCHEMA-init-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel","run":fn,"onPath":fn})).toEqual({"repoRoot":"beispiel","run":expect.any(Function),"onPath":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"run":fn,"onPath":fn}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345,"run":fn,"onPath":fn}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"","run":fn,"onPath":fn})).toEqual({"repoRoot":"","run":expect.any(Function),"onPath":expect.any(Function)});
  });
  it("nimmt an ohne run (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","onPath":fn})).toEqual({"repoRoot":"beispiel","onPath":expect.any(Function)});
  });
  it("lehnt ab: run mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","run":"__falsch__","onPath":fn}).success).toBe(false);
  });
  it("nimmt an ohne onPath (optional)", () => {
    expect(S.parse({"repoRoot":"beispiel","run":fn})).toEqual({"repoRoot":"beispiel","run":expect.any(Function)});
  });
  it("lehnt ab: onPath mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":"beispiel","run":fn,"onPath":"__falsch__"}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","run":fn,"onPath":fn,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
