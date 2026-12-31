// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-seed-from-json-anfrage → src/kernel/harness-import.ts#SeedFromJsonAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SeedFromJsonAnfrageSchema as S } from '../../src/kernel/harness-import.js';

const INHALT_HASH = 'f14a636626e0395676fcb054082880458dec93bdf7b3e876c8140bf74ec5e4dc';

const fn = (): number => 1;

describe('Vertrag SCHEMA-seed-from-json-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne target", () => {
    expect(S.safeParse({"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("lehnt ab: target mit falschem Typ", () => {
    expect(S.safeParse({"target":"__falsch__","relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target: lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"target":{"systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target: lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":12345,"systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target.repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"target":{"repoRoot":"","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target.repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"x","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"x","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("target: lehnt ab ohne systemId", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target: lehnt ab: systemId mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":12345,"replace":fn,"clear":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target.systemId: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"","replace":fn,"clear":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target.systemId: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"x","replace":fn,"clear":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"x","replace":expect.any(Function),"clear":expect.any(Function)},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("target: lehnt ab ohne replace", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","clear":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target: lehnt ab: replace mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":"__falsch__","clear":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target: lehnt ab ohne clear", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target: lehnt ab: clear mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":"__falsch__"},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("target: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn,"__zusatz__":1},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("nimmt an ohne relPath (optional)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("lehnt ab: relPath mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"relPath":12345,"opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("relPath: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"","opts":{"rejectUnverifiedReqs":true,"leeren":true}}).success).toBe(false);
  });
  it("relPath: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"x","opts":{"rejectUnverifiedReqs":true,"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"relPath":"x","opts":{"rejectUnverifiedReqs":true,"leeren":true}});
  });
  it("nimmt an ohne opts (optional)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel"})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"relPath":"beispiel"});
  });
  it("lehnt ab: opts mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel","opts":"__falsch__"}).success).toBe(false);
  });
  it("opts: nimmt an ohne rejectUnverifiedReqs (optional)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel","opts":{"leeren":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"relPath":"beispiel","opts":{"leeren":true}});
  });
  it("opts: lehnt ab: rejectUnverifiedReqs mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":"__falsch__","leeren":true}}).success).toBe(false);
  });
  it("opts: nimmt an ohne leeren (optional)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true}})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true}});
  });
  it("opts: lehnt ab: leeren mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel","opts":{"rejectUnverifiedReqs":true,"leeren":"__falsch__"}}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
