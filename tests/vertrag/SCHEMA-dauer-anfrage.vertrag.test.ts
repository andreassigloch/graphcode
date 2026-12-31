// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-dauer-anfrage → src/projections/test-schlupf.ts#DauerAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { DauerAnfrageSchema as S } from '../../src/projections/test-schlupf.js';

const INHALT_HASH = '643d7c05bf98e27cef23dc5f62bb3772af8894e8e22ec8f0ed132d0caa913b7f';

const fn = (): number => 1;

describe('Vertrag SCHEMA-dauer-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"bericht":"beispiel","auswahl":["beispiel"],"relativ":fn})).toEqual({"bericht":"beispiel","auswahl":["beispiel"],"relativ":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne bericht", () => {
    expect(S.safeParse({"auswahl":["beispiel"],"relativ":fn}).success).toBe(false);
  });
  it("lehnt ab: bericht mit falschem Typ", () => {
    expect(S.safeParse({"bericht":12345,"auswahl":["beispiel"],"relativ":fn}).success).toBe(false);
  });
  it("bericht: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"bericht":"","auswahl":["beispiel"],"relativ":fn})).toEqual({"bericht":"","auswahl":["beispiel"],"relativ":expect.any(Function)});
  });
  it("lehnt ab ohne auswahl", () => {
    expect(S.safeParse({"bericht":"beispiel","relativ":fn}).success).toBe(false);
  });
  it("lehnt ab: auswahl mit falschem Typ", () => {
    expect(S.safeParse({"bericht":"beispiel","auswahl":"__falsch__","relativ":fn}).success).toBe(false);
  });
  it("auswahl[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"bericht":"beispiel","auswahl":[12345],"relativ":fn}).success).toBe(false);
  });
  it("auswahl[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"bericht":"beispiel","auswahl":[""],"relativ":fn})).toEqual({"bericht":"beispiel","auswahl":[""],"relativ":expect.any(Function)});
  });
  it("auswahl: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"bericht":"beispiel","auswahl":[],"relativ":fn})).toEqual({"bericht":"beispiel","auswahl":[],"relativ":expect.any(Function)});
  });
  it("lehnt ab ohne relativ", () => {
    expect(S.safeParse({"bericht":"beispiel","auswahl":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: relativ mit falschem Typ", () => {
    expect(S.safeParse({"bericht":"beispiel","auswahl":["beispiel"],"relativ":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
