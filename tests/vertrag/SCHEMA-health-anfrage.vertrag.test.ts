// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-health-anfrage → src/surface/host.ts#HealthAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { HealthAnfrageSchema as S } from '../../src/surface/host.js';

const INHALT_HASH = '0d61c290520f79a6a662254f94847094c48bf5e7d1c450fd0f1fb89be47811fb';

const fn = (): number => 1;

describe('Vertrag SCHEMA-health-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0})).toEqual({"harness":{"initialize":expect.any(Function),"close":expect.any(Function),"loadGraph":expect.any(Function),"getGraph":expect.any(Function),"getStore":expect.any(Function),"getHooks":expect.any(Function),"getRepoRoot":expect.any(Function),"getStoreDir":expect.any(Function),"getScope":expect.any(Function),"getGraphcodeConfig":expect.any(Function),"getMetricPolicy":expect.any(Function),"getLoadedRuleIds":expect.any(Function),"getFocusThreshold":expect.any(Function),"impact":expect.any(Function),"subgraph":expect.any(Function),"listElements":expect.any(Function),"testImpact":expect.any(Function),"mutate":expect.any(Function),"mutateWithStates":expect.any(Function),"probeMany":expect.any(Function),"evaluateRules":expect.any(Function),"importGraph":expect.any(Function),"seedFromJson":expect.any(Function),"reseed":expect.any(Function)},"sseClients":0});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne harness", () => {
    expect(S.safeParse({"sseClients":0}).success).toBe(false);
  });
  it("lehnt ab: harness mit falschem Typ", () => {
    expect(S.safeParse({"harness":"__falsch__","sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne initialize", () => {
    expect(S.safeParse({"harness":{"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: initialize mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":"__falsch__","close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne close", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: close mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":"__falsch__","loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne loadGraph", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: loadGraph mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":"__falsch__","getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getGraph", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: getGraph mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":"__falsch__","getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getStore", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: getStore mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":"__falsch__","getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getHooks", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: getHooks mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":"__falsch__","getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getRepoRoot", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: getRepoRoot mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":"__falsch__","getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getStoreDir", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: getStoreDir mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":"__falsch__","getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getScope", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: getScope mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":"__falsch__","getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getGraphcodeConfig", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: getGraphcodeConfig mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":"__falsch__","getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getMetricPolicy", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: getMetricPolicy mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":"__falsch__","getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getLoadedRuleIds", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: getLoadedRuleIds mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":"__falsch__","getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne getFocusThreshold", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: getFocusThreshold mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":"__falsch__","impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne impact", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: impact mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":"__falsch__","subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne subgraph", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: subgraph mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":"__falsch__","listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne listElements", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: listElements mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":"__falsch__","testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne testImpact", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: testImpact mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":"__falsch__","mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne mutate", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: mutate mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":"__falsch__","mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne mutateWithStates", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: mutateWithStates mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":"__falsch__","probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne probeMany", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: probeMany mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":"__falsch__","evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne evaluateRules", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: evaluateRules mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":"__falsch__","importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne importGraph", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: importGraph mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":"__falsch__","seedFromJson":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne seedFromJson", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: seedFromJson mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":"__falsch__","reseed":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab ohne reseed", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn},"sseClients":0}).success).toBe(false);
  });
  it("harness: lehnt ab: reseed mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":"__falsch__"},"sseClients":0}).success).toBe(false);
  });
  it("lehnt ab ohne sseClients", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn}}).success).toBe(false);
  });
  it("lehnt ab: sseClients mit falschem Typ", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":"__falsch__"}).success).toBe(false);
  });
  it("sseClients: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":-1}).success).toBe(false);
  });
  it("sseClients: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0})).toEqual({"harness":{"initialize":expect.any(Function),"close":expect.any(Function),"loadGraph":expect.any(Function),"getGraph":expect.any(Function),"getStore":expect.any(Function),"getHooks":expect.any(Function),"getRepoRoot":expect.any(Function),"getStoreDir":expect.any(Function),"getScope":expect.any(Function),"getGraphcodeConfig":expect.any(Function),"getMetricPolicy":expect.any(Function),"getLoadedRuleIds":expect.any(Function),"getFocusThreshold":expect.any(Function),"impact":expect.any(Function),"subgraph":expect.any(Function),"listElements":expect.any(Function),"testImpact":expect.any(Function),"mutate":expect.any(Function),"mutateWithStates":expect.any(Function),"probeMany":expect.any(Function),"evaluateRules":expect.any(Function),"importGraph":expect.any(Function),"seedFromJson":expect.any(Function),"reseed":expect.any(Function)},"sseClients":0});
  });
  it("sseClients: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"harness":{"initialize":fn,"close":fn,"loadGraph":fn,"getGraph":fn,"getStore":fn,"getHooks":fn,"getRepoRoot":fn,"getStoreDir":fn,"getScope":fn,"getGraphcodeConfig":fn,"getMetricPolicy":fn,"getLoadedRuleIds":fn,"getFocusThreshold":fn,"impact":fn,"subgraph":fn,"listElements":fn,"testImpact":fn,"mutate":fn,"mutateWithStates":fn,"probeMany":fn,"evaluateRules":fn,"importGraph":fn,"seedFromJson":fn,"reseed":fn},"sseClients":0.5}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
