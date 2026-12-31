// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-session-lifecycle-anfrage → src/surface/session-lifecycle.ts#SessionLifecycleAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SessionLifecycleAnfrageSchema as S } from '../../src/surface/session-lifecycle.js';

const INHALT_HASH = 'b550adca2cdb986c0910a0fbef718aec7c2ca82fc59c1134f6051ff4ad470e76';

const fn = (): number => 1;

describe('Vertrag SCHEMA-session-lifecycle-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"onSignal":fn,"onStdinEnd":fn,"exit":fn,"write":fn,"setTimeoutImpl":fn})).toEqual({"onSignal":expect.any(Function),"onStdinEnd":expect.any(Function),"exit":expect.any(Function),"write":expect.any(Function),"setTimeoutImpl":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("nimmt an ohne onSignal (optional)", () => {
    expect(S.parse({"onStdinEnd":fn,"exit":fn,"write":fn,"setTimeoutImpl":fn})).toEqual({"onStdinEnd":expect.any(Function),"exit":expect.any(Function),"write":expect.any(Function),"setTimeoutImpl":expect.any(Function)});
  });
  it("lehnt ab: onSignal mit falschem Typ", () => {
    expect(S.safeParse({"onSignal":"__falsch__","onStdinEnd":fn,"exit":fn,"write":fn,"setTimeoutImpl":fn}).success).toBe(false);
  });
  it("nimmt an ohne onStdinEnd (optional)", () => {
    expect(S.parse({"onSignal":fn,"exit":fn,"write":fn,"setTimeoutImpl":fn})).toEqual({"onSignal":expect.any(Function),"exit":expect.any(Function),"write":expect.any(Function),"setTimeoutImpl":expect.any(Function)});
  });
  it("lehnt ab: onStdinEnd mit falschem Typ", () => {
    expect(S.safeParse({"onSignal":fn,"onStdinEnd":"__falsch__","exit":fn,"write":fn,"setTimeoutImpl":fn}).success).toBe(false);
  });
  it("nimmt an ohne exit (optional)", () => {
    expect(S.parse({"onSignal":fn,"onStdinEnd":fn,"write":fn,"setTimeoutImpl":fn})).toEqual({"onSignal":expect.any(Function),"onStdinEnd":expect.any(Function),"write":expect.any(Function),"setTimeoutImpl":expect.any(Function)});
  });
  it("lehnt ab: exit mit falschem Typ", () => {
    expect(S.safeParse({"onSignal":fn,"onStdinEnd":fn,"exit":"__falsch__","write":fn,"setTimeoutImpl":fn}).success).toBe(false);
  });
  it("nimmt an ohne write (optional)", () => {
    expect(S.parse({"onSignal":fn,"onStdinEnd":fn,"exit":fn,"setTimeoutImpl":fn})).toEqual({"onSignal":expect.any(Function),"onStdinEnd":expect.any(Function),"exit":expect.any(Function),"setTimeoutImpl":expect.any(Function)});
  });
  it("lehnt ab: write mit falschem Typ", () => {
    expect(S.safeParse({"onSignal":fn,"onStdinEnd":fn,"exit":fn,"write":"__falsch__","setTimeoutImpl":fn}).success).toBe(false);
  });
  it("nimmt an ohne setTimeoutImpl (optional)", () => {
    expect(S.parse({"onSignal":fn,"onStdinEnd":fn,"exit":fn,"write":fn})).toEqual({"onSignal":expect.any(Function),"onStdinEnd":expect.any(Function),"exit":expect.any(Function),"write":expect.any(Function)});
  });
  it("lehnt ab: setTimeoutImpl mit falschem Typ", () => {
    expect(S.safeParse({"onSignal":fn,"onStdinEnd":fn,"exit":fn,"write":fn,"setTimeoutImpl":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
