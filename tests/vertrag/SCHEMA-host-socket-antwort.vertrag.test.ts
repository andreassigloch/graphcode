// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-host-socket-antwort → src/surface/host-shim.ts#HostSocketAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { HostSocketAntwortSchema as S } from '../../src/surface/host-shim.js';

const INHALT_HASH = '3846102b7bea0a924f4ef25844bfcbb1574196d1dd583e9ee3bf23dce5e7db0c';

const fn = (): number => 1;

describe('Vertrag SCHEMA-host-socket-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"socketPath":"beispiel","beantworte":fn,"close":fn})).toEqual({"socketPath":"beispiel","beantworte":expect.any(Function),"close":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne socketPath", () => {
    expect(S.safeParse({"beantworte":fn,"close":fn}).success).toBe(false);
  });
  it("lehnt ab: socketPath mit falschem Typ", () => {
    expect(S.safeParse({"socketPath":12345,"beantworte":fn,"close":fn}).success).toBe(false);
  });
  it("socketPath: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"socketPath":"","beantworte":fn,"close":fn})).toEqual({"socketPath":"","beantworte":expect.any(Function),"close":expect.any(Function)});
  });
  it("lehnt ab ohne beantworte", () => {
    expect(S.safeParse({"socketPath":"beispiel","close":fn}).success).toBe(false);
  });
  it("lehnt ab: beantworte mit falschem Typ", () => {
    expect(S.safeParse({"socketPath":"beispiel","beantworte":"__falsch__","close":fn}).success).toBe(false);
  });
  it("lehnt ab ohne close", () => {
    expect(S.safeParse({"socketPath":"beispiel","beantworte":fn}).success).toBe(false);
  });
  it("lehnt ab: close mit falschem Typ", () => {
    expect(S.safeParse({"socketPath":"beispiel","beantworte":fn,"close":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
