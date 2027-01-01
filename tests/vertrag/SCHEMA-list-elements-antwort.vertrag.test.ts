// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-list-elements-antwort → src/kernel/element-slice.ts#ListElementsAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ListElementsAntwortSchema as S } from '../../src/kernel/element-slice.js';

const INHALT_HASH = 'df88779632ce9d4699b992fc644588ba5e8d3083e36be03fbc1bdc036ca10443';

describe('Vertrag SCHEMA-list-elements-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}])).toEqual([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]);
  });
  it("lehnt einen Wert ab, der keine Liste ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse(["__falsch__"]).success).toBe(false);
  });
  it("[]: lehnt ab ohne uid", () => {
    expect(S.safeParse([{"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]).success).toBe(false);
  });
  it("[]: lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse([{"uid":12345,"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]).success).toBe(false);
  });
  it("[].uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}])).toEqual([{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]);
  });
  it("[]: lehnt ab ohne type", () => {
    expect(S.safeParse([{"uid":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]).success).toBe(false);
  });
  it("[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse([{"uid":"beispiel","type":12345,"name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]).success).toBe(false);
  });
  it("[].type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}])).toEqual([{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]);
  });
  it("[]: lehnt ab ohne name", () => {
    expect(S.safeParse([{"uid":"beispiel","type":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]).success).toBe(false);
  });
  it("[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse([{"uid":"beispiel","type":"beispiel","name":12345,"description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]).success).toBe(false);
  });
  it("[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}])).toEqual([{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]);
  });
  it("[]: nimmt an ohne description (optional)", () => {
    expect(S.parse([{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}])).toEqual([{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]);
  });
  it("[]: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":12345,"attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]).success).toBe(false);
  });
  it("[].description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}])).toEqual([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":"beispiel"}]);
  });
  it("[]: nimmt an ohne attributes (optional)", () => {
    expect(S.parse([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","createdAt":"beispiel","updatedAt":"beispiel"}])).toEqual([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}]);
  });
  it("[]: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":"__falsch__","createdAt":"beispiel","updatedAt":"beispiel"}]).success).toBe(false);
  });
  it("[].attributes: nimmt einen leeren Record an", () => {
    expect(S.parse([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}])).toEqual([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{},"createdAt":"beispiel","updatedAt":"beispiel"}]);
  });
  it("[]: nimmt an ohne createdAt (optional)", () => {
    expect(S.parse([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"updatedAt":"beispiel"}])).toEqual([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"updatedAt":"beispiel"}]);
  });
  it("[]: lehnt ab: createdAt mit falschem Typ", () => {
    expect(S.safeParse([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":12345,"updatedAt":"beispiel"}]).success).toBe(false);
  });
  it("[].createdAt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"","updatedAt":"beispiel"}])).toEqual([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"","updatedAt":"beispiel"}]);
  });
  it("[]: nimmt an ohne updatedAt (optional)", () => {
    expect(S.parse([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel"}])).toEqual([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel"}]);
  });
  it("[]: lehnt ab: updatedAt mit falschem Typ", () => {
    expect(S.safeParse([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":12345}]).success).toBe(false);
  });
  it("[].updatedAt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":""}])).toEqual([{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"},"createdAt":"beispiel","updatedAt":""}]);
  });
  it("nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([])).toEqual([]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
