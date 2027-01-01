// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-auto-export-anfrage → src/projections/auto-export.ts#AutoExportAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { AutoExportAnfrageSchema as S } from '../../src/projections/auto-export.js';

const INHALT_HASH = 'a8a1f990f90c642c806121da3c4350f7da2b3f2c4279bab97e1966c731c45291';

const fn = (): number => 1;

describe('Vertrag SCHEMA-auto-export-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}})).toEqual({"harness":{"initialize":expect.any(Function),"close":expect.any(Function),"loadGraph":expect.any(Function),"getGraph":expect.any(Function),"getStore":expect.any(Function),"getHooks":expect.any(Function),"getRepoRoot":expect.any(Function),"getStoreDir":expect.any(Function),"getScope":expect.any(Function),"getGraphcodeConfig":expect.any(Function),"getMetricPolicy":expect.any(Function),"getLoadedRuleIds":expect.any(Function),"getFocusThreshold":expect.any(Function),"impact":expect.any(Function),"subgraph":expect.any(Function),"listElements":expect.any(Function),"testImpact":expect.any(Function),"mutate":expect.any(Function),"mutateWithStates":expect.any(Function),"probeMany":expect.any(Function),"evaluateRules":expect.any(Function),"importGraph":expect.any(Function),"seedFromJson":expect.any(Function),"reseed":expect.any(Function)},"graphExport":{"handler":expect.any(Function)},"opts":{"debounceMs":0,"onError":expect.any(Function)}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne harness", () => {
    expect(S.safeParse({"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("lehnt ab: harness mit falschem Typ", () => {
    expect(S.safeParse({"harness":"__falsch__","graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne initialize", () => {
    expect(S.safeParse({"harness":{"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: initialize mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":"__falsch__","close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne close", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: close mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":"__falsch__","loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne loadGraph", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: loadGraph mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":"__falsch__","getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getGraph", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: getGraph mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":"__falsch__","getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getStore", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: getStore mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":"__falsch__","getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getHooks", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: getHooks mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":"__falsch__","getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getRepoRoot", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: getRepoRoot mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":"__falsch__","getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getStoreDir", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: getStoreDir mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":"__falsch__","getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getScope", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: getScope mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":"__falsch__","getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getGraphcodeConfig", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: getGraphcodeConfig mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":"__falsch__","getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getMetricPolicy", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: getMetricPolicy mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":"__falsch__","getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getLoadedRuleIds", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: getLoadedRuleIds mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":"__falsch__","getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getFocusThreshold", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: getFocusThreshold mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":"__falsch__","impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne impact", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: impact mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":"__falsch__","subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne subgraph", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: subgraph mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":"__falsch__","listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne listElements", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: listElements mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":"__falsch__","testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne testImpact", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: testImpact mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":"__falsch__","mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne mutate", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: mutate mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":"__falsch__","mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne mutateWithStates", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: mutateWithStates mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":"__falsch__","probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne probeMany", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: probeMany mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":"__falsch__","evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne evaluateRules", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: evaluateRules mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":"__falsch__","importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne importGraph", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: importGraph mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":"__falsch__","seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne seedFromJson", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: seedFromJson mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":"__falsch__","reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab ohne reseed", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("harness: lehnt ab: reseed mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":"__falsch__"},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("lehnt ab ohne graphExport", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("lehnt ab: graphExport mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":"__falsch__","opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("graphExport: lehnt ab ohne handler", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("graphExport: lehnt ab: handler mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":"__falsch__"},"opts":{"debounceMs":0,"onError":fn}}).success).toBe(false);
  });
  it("nimmt an ohne opts (optional)", () => {
    expect(S.parse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn}})).toEqual({"harness":{"initialize":expect.any(Function),"close":expect.any(Function),"loadGraph":expect.any(Function),"getGraph":expect.any(Function),"getStore":expect.any(Function),"getHooks":expect.any(Function),"getRepoRoot":expect.any(Function),"getStoreDir":expect.any(Function),"getScope":expect.any(Function),"getGraphcodeConfig":expect.any(Function),"getMetricPolicy":expect.any(Function),"getLoadedRuleIds":expect.any(Function),"getFocusThreshold":expect.any(Function),"impact":expect.any(Function),"subgraph":expect.any(Function),"listElements":expect.any(Function),"testImpact":expect.any(Function),"mutate":expect.any(Function),"mutateWithStates":expect.any(Function),"probeMany":expect.any(Function),"evaluateRules":expect.any(Function),"importGraph":expect.any(Function),"seedFromJson":expect.any(Function),"reseed":expect.any(Function)},"graphExport":{"handler":expect.any(Function)}});
  });
  it("lehnt ab: opts mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":"__falsch__"}).success).toBe(false);
  });
  it("opts: nimmt an ohne debounceMs (optional)", () => {
    expect(S.parse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"onError":fn}})).toEqual({"harness":{"initialize":expect.any(Function),"close":expect.any(Function),"loadGraph":expect.any(Function),"getGraph":expect.any(Function),"getStore":expect.any(Function),"getHooks":expect.any(Function),"getRepoRoot":expect.any(Function),"getStoreDir":expect.any(Function),"getScope":expect.any(Function),"getGraphcodeConfig":expect.any(Function),"getMetricPolicy":expect.any(Function),"getLoadedRuleIds":expect.any(Function),"getFocusThreshold":expect.any(Function),"impact":expect.any(Function),"subgraph":expect.any(Function),"listElements":expect.any(Function),"testImpact":expect.any(Function),"mutate":expect.any(Function),"mutateWithStates":expect.any(Function),"probeMany":expect.any(Function),"evaluateRules":expect.any(Function),"importGraph":expect.any(Function),"seedFromJson":expect.any(Function),"reseed":expect.any(Function)},"graphExport":{"handler":expect.any(Function)},"opts":{"onError":expect.any(Function)}});
  });
  it("opts: lehnt ab: debounceMs mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":"__falsch__","onError":fn}}).success).toBe(false);
  });
  it("opts.debounceMs: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":-1,"onError":fn}}).success).toBe(false);
  });
  it("opts.debounceMs: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":fn}})).toEqual({"harness":{"initialize":expect.any(Function),"close":expect.any(Function),"loadGraph":expect.any(Function),"getGraph":expect.any(Function),"getStore":expect.any(Function),"getHooks":expect.any(Function),"getRepoRoot":expect.any(Function),"getStoreDir":expect.any(Function),"getScope":expect.any(Function),"getGraphcodeConfig":expect.any(Function),"getMetricPolicy":expect.any(Function),"getLoadedRuleIds":expect.any(Function),"getFocusThreshold":expect.any(Function),"impact":expect.any(Function),"subgraph":expect.any(Function),"listElements":expect.any(Function),"testImpact":expect.any(Function),"mutate":expect.any(Function),"mutateWithStates":expect.any(Function),"probeMany":expect.any(Function),"evaluateRules":expect.any(Function),"importGraph":expect.any(Function),"seedFromJson":expect.any(Function),"reseed":expect.any(Function)},"graphExport":{"handler":expect.any(Function)},"opts":{"debounceMs":0,"onError":expect.any(Function)}});
  });
  it("opts.debounceMs: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0.5,"onError":fn}}).success).toBe(false);
  });
  it("opts: nimmt an ohne onError (optional)", () => {
    expect(S.parse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0}})).toEqual({"harness":{"initialize":expect.any(Function),"close":expect.any(Function),"loadGraph":expect.any(Function),"getGraph":expect.any(Function),"getStore":expect.any(Function),"getHooks":expect.any(Function),"getRepoRoot":expect.any(Function),"getStoreDir":expect.any(Function),"getScope":expect.any(Function),"getGraphcodeConfig":expect.any(Function),"getMetricPolicy":expect.any(Function),"getLoadedRuleIds":expect.any(Function),"getFocusThreshold":expect.any(Function),"impact":expect.any(Function),"subgraph":expect.any(Function),"listElements":expect.any(Function),"testImpact":expect.any(Function),"mutate":expect.any(Function),"mutateWithStates":expect.any(Function),"probeMany":expect.any(Function),"evaluateRules":expect.any(Function),"importGraph":expect.any(Function),"seedFromJson":expect.any(Function),"reseed":expect.any(Function)},"graphExport":{"handler":expect.any(Function)},"opts":{"debounceMs":0}});
  });
  it("opts: lehnt ab: onError mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"graphExport":{"handler":fn},"opts":{"debounceMs":0,"onError":"__falsch__"}}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
