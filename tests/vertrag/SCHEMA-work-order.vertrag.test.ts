// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-work-order → src/kernel/measure/work-order.ts#WorkOrder. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { WorkOrder as S } from '../../src/kernel/measure/work-order.js';

const INHALT_HASH = '91d8cadc7263e126b27a42d4b3a324f4281e57dcfa34a657a11087be262c5ab4';

describe('Vertrag SCHEMA-work-order', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]})).toEqual({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne moves", () => {
    expect(S.safeParse({"blind":[{"funcId":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: moves mit falschem Typ", () => {
    expect(S.safeParse({"moves":"__falsch__","blind":[{"funcId":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("moves[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"moves":["__falsch__"],"blind":[{"funcId":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("moves[]: lehnt ab ohne file", () => {
    expect(S.safeParse({"moves":[{"funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("moves[]: lehnt ab: file mit falschem Typ", () => {
    expect(S.safeParse({"moves":[{"file":12345,"funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("moves[].file: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"moves":[{"file":"","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]})).toEqual({"moves":[{"file":"","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]});
  });
  it("moves[]: lehnt ab ohne funcId", () => {
    expect(S.safeParse({"moves":[{"file":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("moves[]: lehnt ab: funcId mit falschem Typ", () => {
    expect(S.safeParse({"moves":[{"file":"beispiel","funcId":12345,"fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("moves[].funcId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"moves":[{"file":"beispiel","funcId":"","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]})).toEqual({"moves":[{"file":"beispiel","funcId":"","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]});
  });
  it("moves[]: lehnt ab ohne fromMod", () => {
    expect(S.safeParse({"moves":[{"file":"beispiel","funcId":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("moves[]: lehnt ab: fromMod mit falschem Typ", () => {
    expect(S.safeParse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":12345,"toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("moves[].fromMod: nimmt null an", () => {
    expect(S.parse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":null,"toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]})).toEqual({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":null,"toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]});
  });
  it("moves[].fromMod: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]})).toEqual({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]});
  });
  it("moves[]: lehnt ab ohne toMod", () => {
    expect(S.safeParse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("moves[]: lehnt ab: toMod mit falschem Typ", () => {
    expect(S.safeParse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":12345}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]}).success).toBe(false);
  });
  it("moves[].toMod: nimmt null an", () => {
    expect(S.parse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":null}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]})).toEqual({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":null}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]});
  });
  it("moves[].toMod: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":""}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]})).toEqual({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":""}],"blind":[{"funcId":"beispiel","reason":"beispiel"}]});
  });
  it("moves: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"moves":[],"blind":[{"funcId":"beispiel","reason":"beispiel"}]})).toEqual({"moves":[],"blind":[{"funcId":"beispiel","reason":"beispiel"}]});
  });
  it("lehnt ab ohne blind", () => {
    expect(S.safeParse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: blind mit falschem Typ", () => {
    expect(S.safeParse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":"__falsch__"}).success).toBe(false);
  });
  it("blind[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":["__falsch__"]}).success).toBe(false);
  });
  it("blind[]: lehnt ab ohne funcId", () => {
    expect(S.safeParse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"reason":"beispiel"}]}).success).toBe(false);
  });
  it("blind[]: lehnt ab: funcId mit falschem Typ", () => {
    expect(S.safeParse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":12345,"reason":"beispiel"}]}).success).toBe(false);
  });
  it("blind[].funcId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"","reason":"beispiel"}]})).toEqual({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"","reason":"beispiel"}]});
  });
  it("blind[]: lehnt ab ohne reason", () => {
    expect(S.safeParse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel"}]}).success).toBe(false);
  });
  it("blind[]: lehnt ab: reason mit falschem Typ", () => {
    expect(S.safeParse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":12345}]}).success).toBe(false);
  });
  it("blind[].reason: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":""}]})).toEqual({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[{"funcId":"beispiel","reason":""}]});
  });
  it("blind: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[]})).toEqual({"moves":[{"file":"beispiel","funcId":"beispiel","fromMod":"beispiel","toMod":"beispiel"}],"blind":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
