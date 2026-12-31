// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-audit-trail-anfrage → src/surface/audit.ts#AuditTrailAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { AuditTrailAnfrageSchema as S } from '../../src/surface/audit.js';

const INHALT_HASH = '3f4f992d66ce2f5277863903116f203135fd015a5cf78cd0739ca59a24dcd533';

describe('Vertrag SCHEMA-audit-trail-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne entries", () => {
    expect(S.safeParse({"includeCommands":true,"includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("lehnt ab: entries mit falschem Typ", () => {
    expect(S.safeParse({"entries":"__falsch__","includeCommands":true,"includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("entries[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"entries":["__falsch__"],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("entries[]: nimmt an ohne commands (optional)", () => {
    expect(S.parse({"entries":[{"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: lehnt ab: commands mit falschem Typ", () => {
    expect(S.safeParse({"entries":[{"commands":"__falsch__","violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("entries[].commands: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"entries":[{"commands":[],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":[],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: nimmt an ohne violations (optional)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: lehnt ab: violations mit falschem Typ", () => {
    expect(S.safeParse({"entries":[{"commands":["beliebig"],"violations":"__falsch__","rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("entries[].violations[]: lehnt einen Wert ab, der kein Record ist", () => {
    expect(S.safeParse({"entries":[{"commands":["beliebig"],"violations":["__falsch__"],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("entries[].violations[]: nimmt einen leeren Record an", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[].violations: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: nimmt an ohne rulesetVersion (optional)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: lehnt ab: rulesetVersion mit falschem Typ", () => {
    expect(S.safeParse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":12345,"rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("entries[].rulesetVersion: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: nimmt an ohne rulesPassed (optional)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: lehnt ab: rulesPassed mit falschem Typ", () => {
    expect(S.safeParse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":"__falsch__","sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("entries[].rulesPassed[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":[12345],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("entries[].rulesPassed[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":[""],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":[""],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[].rulesPassed: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":[],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":[],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: nimmt an ohne sessionId (optional)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: lehnt ab: sessionId mit falschem Typ", () => {
    expect(S.safeParse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":12345,"model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("entries[].sessionId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: nimmt an ohne model (optional)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: lehnt ab: model mit falschem Typ", () => {
    expect(S.safeParse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":12345,"skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("entries[].model: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: nimmt an ohne skill (optional)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: lehnt ab: skill mit falschem Typ", () => {
    expect(S.safeParse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":12345,"intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("entries[].skill: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: nimmt an ohne intent (optional)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: lehnt ab: intent mit falschem Typ", () => {
    expect(S.safeParse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":12345,"intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("entries[].intent: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: nimmt an ohne intentTruncated (optional)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel"}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel"}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries[]: lehnt ab: intentTruncated mit falschem Typ", () => {
    expect(S.safeParse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":"__falsch__"}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("entries[]: nimmt an: unbekanntes Zusatzfeld (offenes Objekt)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true,"__zusatz__":1}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true,"__zusatz__":1}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("entries: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"entries":[],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[],"includeCommands":true,"includeRulesPassed":true,"includeIntent":true});
  });
  it("nimmt an ohne includeCommands (optional)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeRulesPassed":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeRulesPassed":true,"includeIntent":true});
  });
  it("lehnt ab: includeCommands mit falschem Typ", () => {
    expect(S.safeParse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":"__falsch__","includeRulesPassed":true,"includeIntent":true}).success).toBe(false);
  });
  it("nimmt an ohne includeRulesPassed (optional)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeIntent":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeIntent":true});
  });
  it("lehnt ab: includeRulesPassed mit falschem Typ", () => {
    expect(S.safeParse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":"__falsch__","includeIntent":true}).success).toBe(false);
  });
  it("nimmt an ohne includeIntent (optional)", () => {
    expect(S.parse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true})).toEqual({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true});
  });
  it("lehnt ab: includeIntent mit falschem Typ", () => {
    expect(S.safeParse({"entries":[{"commands":["beliebig"],"violations":[{"beispiel":"beliebig"}],"rulesetVersion":"beispiel","rulesPassed":["beispiel"],"sessionId":"beispiel","model":"beispiel","skill":"beispiel","intent":"beispiel","intentTruncated":true}],"includeCommands":true,"includeRulesPassed":true,"includeIntent":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
