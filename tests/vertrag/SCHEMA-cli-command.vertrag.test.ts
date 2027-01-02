// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-cli-command → src/surface/cli-args.ts#CliVerbSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { CliVerbSchema as S } from '../../src/surface/cli-args.js';

const INHALT_HASH = '4441f8ea3b353b6e2abab6e8c95ff068558bbc35cf9d783320d809a1a2b3e3c6';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-cli-command', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("mcp")).toEqual("mcp");
  });
  it("Werteliste unverändert", () => {
    expect(Object.values(bei([])._zod.def.entries as Record<string, unknown>)).toEqual(["mcp","host","status","init","remove","import-code","import-sysml","render","rewind","upgrade","skills","vertragstest","typbindung","rahmen","merge","reseed","audit-trail","audit-stats"]);
  });
  it("nimmt mcp an", () => {
    expect(S.parse("mcp")).toEqual("mcp");
  });
  it("nimmt host an", () => {
    expect(S.parse("host")).toEqual("host");
  });
  it("nimmt status an", () => {
    expect(S.parse("status")).toEqual("status");
  });
  it("nimmt init an", () => {
    expect(S.parse("init")).toEqual("init");
  });
  it("nimmt remove an", () => {
    expect(S.parse("remove")).toEqual("remove");
  });
  it("nimmt import-code an", () => {
    expect(S.parse("import-code")).toEqual("import-code");
  });
  it("nimmt import-sysml an", () => {
    expect(S.parse("import-sysml")).toEqual("import-sysml");
  });
  it("nimmt render an", () => {
    expect(S.parse("render")).toEqual("render");
  });
  it("nimmt rewind an", () => {
    expect(S.parse("rewind")).toEqual("rewind");
  });
  it("nimmt upgrade an", () => {
    expect(S.parse("upgrade")).toEqual("upgrade");
  });
  it("nimmt skills an", () => {
    expect(S.parse("skills")).toEqual("skills");
  });
  it("nimmt vertragstest an", () => {
    expect(S.parse("vertragstest")).toEqual("vertragstest");
  });
  it("nimmt typbindung an", () => {
    expect(S.parse("typbindung")).toEqual("typbindung");
  });
  it("nimmt rahmen an", () => {
    expect(S.parse("rahmen")).toEqual("rahmen");
  });
  it("nimmt merge an", () => {
    expect(S.parse("merge")).toEqual("merge");
  });
  it("nimmt reseed an", () => {
    expect(S.parse("reseed")).toEqual("reseed");
  });
  it("nimmt audit-trail an", () => {
    expect(S.parse("audit-trail")).toEqual("audit-trail");
  });
  it("nimmt audit-stats an", () => {
    expect(S.parse("audit-stats")).toEqual("audit-stats");
  });
  it("lehnt einen Wert außerhalb ab", () => {
    expect(S.safeParse("__ausserhalb__").success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
