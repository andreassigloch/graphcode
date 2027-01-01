// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-arbeitsbereich → src/kernel/workspace.ts#ArbeitsbereichSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ArbeitsbereichSchema as S } from '../../src/kernel/workspace.js';

const INHALT_HASH = '23e97aa4b7570332fab662dd6041f26f6743694175f27280388ea9a73911dce8';

describe('Vertrag SCHEMA-arbeitsbereich', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"beispiel","exportPending":"beispiel","config":"beispiel"})).toEqual({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"beispiel","exportPending":"beispiel","config":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne verzeichnis", () => {
    expect(S.safeParse({"kuzu":"beispiel","feed":"beispiel","exportPending":"beispiel","config":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: verzeichnis mit falschem Typ", () => {
    expect(S.safeParse({"verzeichnis":12345,"kuzu":"beispiel","feed":"beispiel","exportPending":"beispiel","config":"beispiel"}).success).toBe(false);
  });
  it("verzeichnis: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"verzeichnis":"","kuzu":"beispiel","feed":"beispiel","exportPending":"beispiel","config":"beispiel"}).success).toBe(false);
  });
  it("verzeichnis: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verzeichnis":"x","kuzu":"beispiel","feed":"beispiel","exportPending":"beispiel","config":"beispiel"})).toEqual({"verzeichnis":"x","kuzu":"beispiel","feed":"beispiel","exportPending":"beispiel","config":"beispiel"});
  });
  it("lehnt ab ohne kuzu", () => {
    expect(S.safeParse({"verzeichnis":"beispiel","feed":"beispiel","exportPending":"beispiel","config":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: kuzu mit falschem Typ", () => {
    expect(S.safeParse({"verzeichnis":"beispiel","kuzu":12345,"feed":"beispiel","exportPending":"beispiel","config":"beispiel"}).success).toBe(false);
  });
  it("kuzu: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"verzeichnis":"beispiel","kuzu":"","feed":"beispiel","exportPending":"beispiel","config":"beispiel"}).success).toBe(false);
  });
  it("kuzu: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verzeichnis":"beispiel","kuzu":"x","feed":"beispiel","exportPending":"beispiel","config":"beispiel"})).toEqual({"verzeichnis":"beispiel","kuzu":"x","feed":"beispiel","exportPending":"beispiel","config":"beispiel"});
  });
  it("lehnt ab ohne feed", () => {
    expect(S.safeParse({"verzeichnis":"beispiel","kuzu":"beispiel","exportPending":"beispiel","config":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: feed mit falschem Typ", () => {
    expect(S.safeParse({"verzeichnis":"beispiel","kuzu":"beispiel","feed":12345,"exportPending":"beispiel","config":"beispiel"}).success).toBe(false);
  });
  it("feed: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"","exportPending":"beispiel","config":"beispiel"}).success).toBe(false);
  });
  it("feed: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"x","exportPending":"beispiel","config":"beispiel"})).toEqual({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"x","exportPending":"beispiel","config":"beispiel"});
  });
  it("lehnt ab ohne exportPending", () => {
    expect(S.safeParse({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"beispiel","config":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: exportPending mit falschem Typ", () => {
    expect(S.safeParse({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"beispiel","exportPending":12345,"config":"beispiel"}).success).toBe(false);
  });
  it("exportPending: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"beispiel","exportPending":"","config":"beispiel"}).success).toBe(false);
  });
  it("exportPending: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"beispiel","exportPending":"x","config":"beispiel"})).toEqual({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"beispiel","exportPending":"x","config":"beispiel"});
  });
  it("lehnt ab ohne config", () => {
    expect(S.safeParse({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"beispiel","exportPending":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: config mit falschem Typ", () => {
    expect(S.safeParse({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"beispiel","exportPending":"beispiel","config":12345}).success).toBe(false);
  });
  it("config: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"beispiel","exportPending":"beispiel","config":""}).success).toBe(false);
  });
  it("config: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"beispiel","exportPending":"beispiel","config":"x"})).toEqual({"verzeichnis":"beispiel","kuzu":"beispiel","feed":"beispiel","exportPending":"beispiel","config":"x"});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
