// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-session-lifecycle → src/surface/session-lifecycle.ts#SessionLifecycleHandle. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SessionLifecycleHandle as S } from '../../src/surface/session-lifecycle.js';

const INHALT_HASH = '1692c4a291d3f06ba16c331b5456c7615629cce3020fff0b5c7bf486b0c9bdb9';

const fn = (): number => 1;

describe('Vertrag SCHEMA-session-lifecycle', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"add":fn,"isClosing":true,"shutdown":fn,"end":fn,"installTriggers":fn})).toEqual({"add":expect.any(Function),"isClosing":true,"shutdown":expect.any(Function),"end":expect.any(Function),"installTriggers":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne add", () => {
    expect(S.safeParse({"isClosing":true,"shutdown":fn,"end":fn,"installTriggers":fn}).success).toBe(false);
  });
  it("lehnt ab: add mit falschem Typ", () => {
    expect(S.safeParse({"add":"__falsch__","isClosing":true,"shutdown":fn,"end":fn,"installTriggers":fn}).success).toBe(false);
  });
  it("lehnt ab ohne isClosing", () => {
    expect(S.safeParse({"add":fn,"shutdown":fn,"end":fn,"installTriggers":fn}).success).toBe(false);
  });
  it("lehnt ab: isClosing mit falschem Typ", () => {
    expect(S.safeParse({"add":fn,"isClosing":"__falsch__","shutdown":fn,"end":fn,"installTriggers":fn}).success).toBe(false);
  });
  it("lehnt ab ohne shutdown", () => {
    expect(S.safeParse({"add":fn,"isClosing":true,"end":fn,"installTriggers":fn}).success).toBe(false);
  });
  it("lehnt ab: shutdown mit falschem Typ", () => {
    expect(S.safeParse({"add":fn,"isClosing":true,"shutdown":"__falsch__","end":fn,"installTriggers":fn}).success).toBe(false);
  });
  it("lehnt ab ohne end", () => {
    expect(S.safeParse({"add":fn,"isClosing":true,"shutdown":fn,"installTriggers":fn}).success).toBe(false);
  });
  it("lehnt ab: end mit falschem Typ", () => {
    expect(S.safeParse({"add":fn,"isClosing":true,"shutdown":fn,"end":"__falsch__","installTriggers":fn}).success).toBe(false);
  });
  it("lehnt ab ohne installTriggers", () => {
    expect(S.safeParse({"add":fn,"isClosing":true,"shutdown":fn,"end":fn}).success).toBe(false);
  });
  it("lehnt ab: installTriggers mit falschem Typ", () => {
    expect(S.safeParse({"add":fn,"isClosing":true,"shutdown":fn,"end":fn,"installTriggers":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
