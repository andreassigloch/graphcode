// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-mode-machine-of-antwort → src/kernel/mode-machines.ts#ModeMachineOfAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ModeMachineOfAntwortSchema as S } from '../../src/kernel/mode-machines.js';

const INHALT_HASH = '824607e405969dbf51638303f2b906763062660bb2cde3a568cbb1e3934d8bec';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-mode-machine-of-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne modes", () => {
    expect(S.safeParse({"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: modes mit falschem Typ", () => {
    expect(S.safeParse({"modes":"__falsch__","table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("modes[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"modes":[12345],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("modes[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":[""],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":[""],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("modes: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"modes":[],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":[],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("lehnt ab ohne table", () => {
    expect(S.safeParse({"modes":["beispiel"],"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: table mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":"__falsch__","findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table: lehnt ab ohne kind", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table: lehnt ab: kind mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":12345,"mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table: lehnt ab: kind außerhalb des Enums", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"__ausserhalb__","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.kind: Werteliste unverändert", () => {
    expect(Object.values(bei([["innerType"],["shape","table"],["shape","kind"]])._zod.def.values as Record<string, unknown>)).toEqual(["ModeTable"]);
  });
  it("table: lehnt ab ohne mode", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table: lehnt ab: mode mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":12345,"start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.mode: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.mode: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"x","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"x","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table: lehnt ab ohne start", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table: lehnt ab: start mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":12345,"safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.start: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.start: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"x","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"x","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table: nimmt an ohne safe (optional)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table: lehnt ab: safe mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":12345,"transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.safe: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.safe: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"x","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"x","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table: lehnt ab ohne transitions", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table: lehnt ab: transitions mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":"__falsch__","ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":["__falsch__"],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[]: lehnt ab ohne from", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[]: lehnt ab: from mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":12345,"event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].from: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].from: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"x","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"x","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[]: lehnt ab ohne event", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[]: lehnt ab: event mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":12345,"guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].event: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].event: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"x","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"x","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[]: nimmt an ohne guard (optional)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[]: lehnt ab: guard mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":"__falsch__","to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].guard[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":["__falsch__"],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].guard[]: lehnt ab ohne field", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].guard[]: lehnt ab: field mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":12345,"op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].guard[].field: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].guard[].field: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"x","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"x","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[].guard[]: lehnt ab ohne op", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].guard[]: lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":12345,"value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].guard[]: lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"__ausserhalb__","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].guard[].op: Werteliste unverändert", () => {
    expect(Object.values(bei([["innerType"],["shape","table"],["shape","transitions"],["element"],["shape","guard"],["innerType"],["element"],["shape","op"]])._zod.def.entries as Record<string, unknown>)).toEqual(["eq","ne","lt","le","gt","ge","in"]);
  });
  it("table.transitions[].guard[]: lehnt ab ohne value", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].guard[].value (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[].guard[].value (Variante 1) (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[].guard[].value (Variante 1) (Variante 1): nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":""}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":""}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[].guard[].value (Variante 1) (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":1}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":1}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[].guard[].value (Variante 1) (Variante 3): nimmt das Beispiel an", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":true}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":true}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[].guard[].value (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":["beispiel"]}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":["beispiel"]}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[].guard[].value (Variante 2)[] (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":["beispiel"]}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":["beispiel"]}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[].guard[].value (Variante 2)[] (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":[1]}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":[1]}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[].guard[].value (Variante 2)[] (Variante 3): nimmt das Beispiel an", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":[true]}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":[true]}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[].guard[].value (Variante 2): nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":[]}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":[]}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[].guard: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[]: lehnt ab ohne to", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}]}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[]: lehnt ab: to mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":12345}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].to: nimmt null an", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":null}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":null}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions[].to: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":""}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions[].to: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"x"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"x"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.transitions: lehnt ab: Liste mit 0 Elementen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.transitions: nimmt Liste mit 1 Elementen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table: nimmt an ohne ignored (optional)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table: lehnt ab: ignored mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":"__falsch__"},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.ignored[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":["__falsch__"]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.ignored[]: lehnt ab ohne mode", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.ignored[]: lehnt ab: mode mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":12345,"event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.ignored[].mode: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.ignored[].mode: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"x","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"x","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.ignored[]: lehnt ab ohne event", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.ignored[]: lehnt ab: event mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":12345}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.ignored[].event: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":""}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("table.ignored[].event: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"x"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"x"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("table.ignored: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("lehnt ab ohne findings", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab: findings mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":"__falsch__"}).success).toBe(false);
  });
  it("findings[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":["__falsch__"]}).success).toBe(false);
  });
  it("findings[]: lehnt ab ohne ruleId", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("findings[]: lehnt ab: ruleId mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":12345,"severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("findings[].ruleId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"","severity":"beispiel","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("findings[]: lehnt ab ohne severity", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("findings[]: lehnt ab: severity mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":12345,"message":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("findings[].severity: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"","message":"beispiel","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"","message":"beispiel","fixHint":"beispiel"}]});
  });
  it("findings[]: lehnt ab ohne message", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("findings[]: lehnt ab: message mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":12345,"fixHint":"beispiel"}]}).success).toBe(false);
  });
  it("findings[].message: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"","fixHint":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"","fixHint":"beispiel"}]});
  });
  it("findings[]: nimmt an ohne fixHint (optional)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]});
  });
  it("findings[]: lehnt ab: fixHint mit falschem Typ", () => {
    expect(S.safeParse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":12345}]}).success).toBe(false);
  });
  it("findings[].fixHint: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":""}]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel","fixHint":""}]});
  });
  it("findings: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[]})).toEqual({"modes":["beispiel"],"table":{"kind":"ModeTable","mode":"beispiel","start":"beispiel","safe":"beispiel","transitions":[{"from":"beispiel","event":"beispiel","guard":[{"field":"beispiel","op":"eq","value":"beispiel"}],"to":"beispiel"}],"ignored":[{"mode":"beispiel","event":"beispiel"}]},"findings":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
