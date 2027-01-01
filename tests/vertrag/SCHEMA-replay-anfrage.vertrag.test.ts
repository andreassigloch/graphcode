// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-replay-anfrage → src/kernel/merge.ts#ReplayAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ReplayAnfrageSchema as S } from '../../src/kernel/merge.js';

const INHALT_HASH = 'a901c7acfa12d2027a1f5ef3f47789df04b7637becc55d216cde505a7e1098d2';

const fn = (): number => 1;

describe('Vertrag SCHEMA-replay-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"log":"beispiel","sinceVersion":0},"dryRun":true,"onBatchResult":fn})).toEqual({"harness":{"getGraph":expect.any(Function),"mutateWithStates":expect.any(Function)},"zweig":{"log":"beispiel","sinceVersion":0},"dryRun":true,"onBatchResult":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne harness", () => {
    expect(S.safeParse({"zweig":{"log":"beispiel","sinceVersion":0},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("lehnt ab: harness mit falschem Typ", () => {
    expect(S.safeParse({"harness":"__falsch__","zweig":{"log":"beispiel","sinceVersion":0},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getGraph", () => {
    expect(S.safeParse({"harness":{"mutateWithStates":fn},"zweig":{"log":"beispiel","sinceVersion":0},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("harness: lehnt ab: getGraph mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"getGraph":"__falsch__","mutateWithStates":fn},"zweig":{"log":"beispiel","sinceVersion":0},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("harness: lehnt ab ohne mutateWithStates", () => {
    expect(S.safeParse({"harness":{"getGraph":fn},"zweig":{"log":"beispiel","sinceVersion":0},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("harness: lehnt ab: mutateWithStates mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"getGraph":fn,"mutateWithStates":"__falsch__"},"zweig":{"log":"beispiel","sinceVersion":0},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("lehnt ab ohne zweig", () => {
    expect(S.safeParse({"harness":{"getGraph":fn,"mutateWithStates":fn},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("lehnt ab: zweig mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":"__falsch__","dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("zweig: lehnt ab ohne log", () => {
    expect(S.safeParse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"sinceVersion":0},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("zweig: lehnt ab: log mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"log":12345,"sinceVersion":0},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("zweig.log: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"log":"","sinceVersion":0},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("zweig.log: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"log":"x","sinceVersion":0},"dryRun":true,"onBatchResult":fn})).toEqual({"harness":{"getGraph":expect.any(Function),"mutateWithStates":expect.any(Function)},"zweig":{"log":"x","sinceVersion":0},"dryRun":true,"onBatchResult":expect.any(Function)});
  });
  it("zweig: lehnt ab ohne sinceVersion", () => {
    expect(S.safeParse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"log":"beispiel"},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("zweig: lehnt ab: sinceVersion mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"log":"beispiel","sinceVersion":"__falsch__"},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("zweig.sinceVersion: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"log":"beispiel","sinceVersion":-1},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("zweig.sinceVersion: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"log":"beispiel","sinceVersion":0},"dryRun":true,"onBatchResult":fn})).toEqual({"harness":{"getGraph":expect.any(Function),"mutateWithStates":expect.any(Function)},"zweig":{"log":"beispiel","sinceVersion":0},"dryRun":true,"onBatchResult":expect.any(Function)});
  });
  it("zweig.sinceVersion: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"log":"beispiel","sinceVersion":0.5},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("zweig: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"log":"beispiel","sinceVersion":0,"__zusatz__":1},"dryRun":true,"onBatchResult":fn}).success).toBe(false);
  });
  it("lehnt ab ohne dryRun", () => {
    expect(S.safeParse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"log":"beispiel","sinceVersion":0},"onBatchResult":fn}).success).toBe(false);
  });
  it("lehnt ab: dryRun mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"log":"beispiel","sinceVersion":0},"dryRun":"__falsch__","onBatchResult":fn}).success).toBe(false);
  });
  it("nimmt an ohne onBatchResult (optional)", () => {
    expect(S.parse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"log":"beispiel","sinceVersion":0},"dryRun":true})).toEqual({"harness":{"getGraph":expect.any(Function),"mutateWithStates":expect.any(Function)},"zweig":{"log":"beispiel","sinceVersion":0},"dryRun":true});
  });
  it("lehnt ab: onBatchResult mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"getGraph":fn,"mutateWithStates":fn},"zweig":{"log":"beispiel","sinceVersion":0},"dryRun":true,"onBatchResult":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
