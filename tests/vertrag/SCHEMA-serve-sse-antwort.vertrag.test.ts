// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-serve-sse-antwort → src/surface/host.ts#ServeSseAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ServeSseAntwortSchema as S } from '../../src/surface/host.js';

const INHALT_HASH = '1792f8d6090631a2b3386be46ac4b4477b9deee88d8aa3abd2a2331a25761f64';

const fn = (): number => 1;

describe('Vertrag SCHEMA-serve-sse-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"port":1,"stop":fn})).toEqual({"port":1,"stop":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne port", () => {
    expect(S.safeParse({"stop":fn}).success).toBe(false);
  });
  it("lehnt ab: port mit falschem Typ", () => {
    expect(S.safeParse({"port":"__falsch__","stop":fn}).success).toBe(false);
  });
  it("port: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse({"port":0,"stop":fn}).success).toBe(false);
  });
  it("port: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"port":1,"stop":fn})).toEqual({"port":1,"stop":expect.any(Function)});
  });
  it("port: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"port":1.5,"stop":fn}).success).toBe(false);
  });
  it("lehnt ab ohne stop", () => {
    expect(S.safeParse({"port":1}).success).toBe(false);
  });
  it("lehnt ab: stop mit falschem Typ", () => {
    expect(S.safeParse({"port":1,"stop":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
