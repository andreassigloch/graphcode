// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-apply-reseed-anfrage → src/kernel/harness-import.ts#ApplyReseedAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ApplyReseedAnfrageSchema as S } from '../../src/kernel/harness-import.js';

const INHALT_HASH = '564efeb55cf3e71fe5f67b4f7664194e90280050fcef604fc34d3d9c7f1aa92a';

const fn = (): number => 1;

describe('Vertrag SCHEMA-apply-reseed-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel"})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"relPath":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne target", () => {
    expect(S.safeParse({"relPath":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: target mit falschem Typ", () => {
    expect(S.safeParse({"target":"__falsch__","relPath":"beispiel"}).success).toBe(false);
  });
  it("target: lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({"target":{"systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel"}).success).toBe(false);
  });
  it("target: lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":12345,"systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel"}).success).toBe(false);
  });
  it("target.repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"target":{"repoRoot":"","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel"}).success).toBe(false);
  });
  it("target.repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"x","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel"})).toEqual({"target":{"repoRoot":"x","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"relPath":"beispiel"});
  });
  it("target: lehnt ab ohne systemId", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","replace":fn,"clear":fn},"relPath":"beispiel"}).success).toBe(false);
  });
  it("target: lehnt ab: systemId mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":12345,"replace":fn,"clear":fn},"relPath":"beispiel"}).success).toBe(false);
  });
  it("target.systemId: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"","replace":fn,"clear":fn},"relPath":"beispiel"}).success).toBe(false);
  });
  it("target.systemId: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"x","replace":fn,"clear":fn},"relPath":"beispiel"})).toEqual({"target":{"repoRoot":"beispiel","systemId":"x","replace":expect.any(Function),"clear":expect.any(Function)},"relPath":"beispiel"});
  });
  it("target: lehnt ab ohne replace", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","clear":fn},"relPath":"beispiel"}).success).toBe(false);
  });
  it("target: lehnt ab: replace mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":"__falsch__","clear":fn},"relPath":"beispiel"}).success).toBe(false);
  });
  it("target: lehnt ab ohne clear", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn},"relPath":"beispiel"}).success).toBe(false);
  });
  it("target: lehnt ab: clear mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":"__falsch__"},"relPath":"beispiel"}).success).toBe(false);
  });
  it("target: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn,"__zusatz__":1},"relPath":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab ohne relPath", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn}}).success).toBe(false);
  });
  it("lehnt ab: relPath mit falschem Typ", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"relPath":12345}).success).toBe(false);
  });
  it("relPath: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"relPath":""}).success).toBe(false);
  });
  it("relPath: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":fn,"clear":fn},"relPath":"x"})).toEqual({"target":{"repoRoot":"beispiel","systemId":"beispiel","replace":expect.any(Function),"clear":expect.any(Function)},"relPath":"x"});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
