// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-emit-trajectory-anfrage → src/projections/trajectory.ts#EmitTrajectoryAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { EmitTrajectoryAnfrageSchema as S } from '../../src/projections/trajectory.js';

const INHALT_HASH = '8ce9549011914c03b21bb58c918307c447c4a7740e86def790de376eafcdefe6';

const fn = (): number => 1;

describe('Vertrag SCHEMA-emit-trajectory-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"log":{"query":fn},"outDir":"beispiel"})).toEqual({"log":{"query":expect.any(Function)},"outDir":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne log", () => {
    expect(S.safeParse({"outDir":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: log mit falschem Typ", () => {
    expect(S.safeParse({"log":"__falsch__","outDir":"beispiel"}).success).toBe(false);
  });
  it("log: lehnt ab ohne query", () => {
    expect(S.safeParse({"log":{},"outDir":"beispiel"}).success).toBe(false);
  });
  it("log: lehnt ab: query mit falschem Typ", () => {
    expect(S.safeParse({"log":{"query":"__falsch__"},"outDir":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab ohne outDir", () => {
    expect(S.safeParse({"log":{"query":fn}}).success).toBe(false);
  });
  it("lehnt ab: outDir mit falschem Typ", () => {
    expect(S.safeParse({"log":{"query":fn},"outDir":12345}).success).toBe(false);
  });
  it("outDir: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"log":{"query":fn},"outDir":""})).toEqual({"log":{"query":expect.any(Function)},"outDir":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
