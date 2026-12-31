// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-precommit-anfrage → src/kernel/hooks.ts#PreCommitAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { PreCommitAnfrageSchema as S } from '../../src/kernel/hooks.js';

const INHALT_HASH = '376855acdfa1cdcaee73dc5ee356b1cb995416693f58fe6bdc196770de2bfe88';

const fn = (): number => 1;

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-precommit-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne hooks", () => {
    expect(S.safeParse({"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("lehnt ab: hooks mit falschem Typ", () => {
    expect(S.safeParse({"hooks":"__falsch__","commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("hooks: lehnt ab ohne registerHook", () => {
    expect(S.safeParse({"hooks":{"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("hooks: lehnt ab: registerHook mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":"__falsch__","preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("hooks: lehnt ab ohne preCommit", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("hooks: lehnt ab: preCommit mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":"__falsch__","runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("hooks: lehnt ab ohne runPostApplyHooks", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("hooks: lehnt ab: runPostApplyHooks mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":"__falsch__","runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("hooks: lehnt ab ohne runPostResetHooks", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("hooks: lehnt ab: runPostResetHooks mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":"__falsch__","setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("hooks: lehnt ab ohne setVersionSource", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("hooks: lehnt ab: setVersionSource mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":"__falsch__","currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("hooks: lehnt ab ohne currentVersion", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("hooks: lehnt ab: currentVersion mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":"__falsch__","scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("hooks: lehnt ab ohne scheduleNightlyBatch", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("hooks: lehnt ab: scheduleNightlyBatch mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":"__falsch__"},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("lehnt ab ohne commands", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}}).success).toBe(false);
  });
  it("lehnt ab: commands mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":"__falsch__"}).success).toBe(false);
  });
  it("commands[] (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 1): lehnt ab ohne op", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 1): lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":12345,"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 1): lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"__ausserhalb__","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 1).op: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","commands"],["element"],["options",0],["shape","op"]])._zod.def.values as Record<string, unknown>)).toEqual(["add-node"]);
  });
  it("commands[] (Variante 1): lehnt ab ohne node", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node"}]}).success).toBe(false);
  });
  it("commands[] (Variante 1): lehnt ab: node mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":"__falsch__"}]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node: lehnt ab ohne uid", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node: lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":12345,"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node.uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-node","node":{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 1).node: lehnt ab ohne type", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":12345,"name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node.type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 1).node: lehnt ab ohne name", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":12345,"description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node.name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 1).node: nimmt an ohne description (optional)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 1).node: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":12345,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node.description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 1).node: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{}}}]});
  });
  it("commands[] (Variante 1).node: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":"__falsch__"}}]}).success).toBe(false);
  });
  it("commands[] (Variante 1).node.attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{}}}]});
  });
  it("commands[] (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 2): lehnt ab ohne op", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 2): lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":12345,"node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 2): lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"__ausserhalb__","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 2).op: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","commands"],["element"],["options",1],["shape","op"]])._zod.def.values as Record<string, unknown>)).toEqual(["update-node"]);
  });
  it("commands[] (Variante 2): lehnt ab ohne node", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node"}]}).success).toBe(false);
  });
  it("commands[] (Variante 2): lehnt ab: node mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":"__falsch__"}]}).success).toBe(false);
  });
  it("commands[] (Variante 2).node: lehnt ab ohne uid", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 2).node: lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":12345,"type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 2).node.uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-node","node":{"uid":"","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 2).node: nimmt an ohne type (optional)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-node","node":{"uid":"beispiel","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 2).node: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":12345,"name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 2).node.type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"","name":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 2).node: nimmt an ohne name (optional)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 2).node: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":12345,"description":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 2).node.name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"","description":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 2).node: nimmt an ohne description (optional)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 2).node: lehnt ab: description mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":12345,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 2).node.description: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 2).node: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel"}}]});
  });
  it("commands[] (Variante 2).node: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":"__falsch__"}}]}).success).toBe(false);
  });
  it("commands[] (Variante 2).node.attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-node","node":{"uid":"beispiel","type":"beispiel","name":"beispiel","description":"beispiel","attributes":{}}}]});
  });
  it("commands[] (Variante 3): nimmt das Beispiel an", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-node","uid":"beispiel"}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"delete-node","uid":"beispiel"}]});
  });
  it("commands[] (Variante 3): lehnt ab ohne op", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"uid":"beispiel"}]}).success).toBe(false);
  });
  it("commands[] (Variante 3): lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":12345,"uid":"beispiel"}]}).success).toBe(false);
  });
  it("commands[] (Variante 3): lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"__ausserhalb__","uid":"beispiel"}]}).success).toBe(false);
  });
  it("commands[] (Variante 3).op: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","commands"],["element"],["options",2],["shape","op"]])._zod.def.values as Record<string, unknown>)).toEqual(["delete-node"]);
  });
  it("commands[] (Variante 3): lehnt ab ohne uid", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-node"}]}).success).toBe(false);
  });
  it("commands[] (Variante 3): lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-node","uid":12345}]}).success).toBe(false);
  });
  it("commands[] (Variante 3).uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-node","uid":""}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"delete-node","uid":""}]});
  });
  it("commands[] (Variante 4): nimmt das Beispiel an", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 4): lehnt ab ohne op", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 4): lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":12345,"edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 4): lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"__ausserhalb__","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 4).op: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","commands"],["element"],["options",3],["shape","op"]])._zod.def.values as Record<string, unknown>)).toEqual(["add-edge"]);
  });
  it("commands[] (Variante 4): lehnt ab ohne edge", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge"}]}).success).toBe(false);
  });
  it("commands[] (Variante 4): lehnt ab: edge mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge","edge":"__falsch__"}]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge: lehnt ab ohne sourceId", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge","edge":{"targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge: lehnt ab: sourceId mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge","edge":{"sourceId":12345,"targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge.sourceId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge","edge":{"sourceId":"","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-edge","edge":{"sourceId":"","targetId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 4).edge: lehnt ab ohne targetId", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge: lehnt ab: targetId mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":12345,"edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge.targetId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"","edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 4).edge: lehnt ab ohne edgeType", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":12345,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge.edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 4).edge: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}}]});
  });
  it("commands[] (Variante 4).edge: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":"__falsch__"}}]}).success).toBe(false);
  });
  it("commands[] (Variante 4).edge.attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"add-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel","attributes":{}}}]});
  });
  it("commands[] (Variante 5): nimmt das Beispiel an", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}}]});
  });
  it("commands[] (Variante 5): lehnt ab ohne op", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}}]}).success).toBe(false);
  });
  it("commands[] (Variante 5): lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":12345,"edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}}]}).success).toBe(false);
  });
  it("commands[] (Variante 5): lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"__ausserhalb__","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}}]}).success).toBe(false);
  });
  it("commands[] (Variante 5).op: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","commands"],["element"],["options",4],["shape","op"]])._zod.def.values as Record<string, unknown>)).toEqual(["delete-edge"]);
  });
  it("commands[] (Variante 5): lehnt ab ohne edge", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-edge"}]}).success).toBe(false);
  });
  it("commands[] (Variante 5): lehnt ab: edge mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-edge","edge":"__falsch__"}]}).success).toBe(false);
  });
  it("commands[] (Variante 5).edge: lehnt ab ohne sourceId", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-edge","edge":{"targetId":"beispiel","edgeType":"beispiel"}}]}).success).toBe(false);
  });
  it("commands[] (Variante 5).edge: lehnt ab: sourceId mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-edge","edge":{"sourceId":12345,"targetId":"beispiel","edgeType":"beispiel"}}]}).success).toBe(false);
  });
  it("commands[] (Variante 5).edge.sourceId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-edge","edge":{"sourceId":"","targetId":"beispiel","edgeType":"beispiel"}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"delete-edge","edge":{"sourceId":"","targetId":"beispiel","edgeType":"beispiel"}}]});
  });
  it("commands[] (Variante 5).edge: lehnt ab ohne targetId", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","edgeType":"beispiel"}}]}).success).toBe(false);
  });
  it("commands[] (Variante 5).edge: lehnt ab: targetId mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":12345,"edgeType":"beispiel"}}]}).success).toBe(false);
  });
  it("commands[] (Variante 5).edge.targetId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"","edgeType":"beispiel"}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"","edgeType":"beispiel"}}]});
  });
  it("commands[] (Variante 5).edge: lehnt ab ohne edgeType", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"beispiel"}}]}).success).toBe(false);
  });
  it("commands[] (Variante 5).edge: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":12345}}]}).success).toBe(false);
  });
  it("commands[] (Variante 5).edge.edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":""}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"delete-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":""}}]});
  });
  it("commands[] (Variante 6): nimmt das Beispiel an", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 6): lehnt ab ohne op", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6): lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":12345,"edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6): lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"__ausserhalb__","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6).op: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","commands"],["element"],["options",5],["shape","op"]])._zod.def.values as Record<string, unknown>)).toEqual(["update-edge"]);
  });
  it("commands[] (Variante 6): lehnt ab ohne edge", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6): lehnt ab: edge mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":"__falsch__","set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6).edge: lehnt ab ohne sourceId", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6).edge: lehnt ab: sourceId mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":12345,"targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6).edge.sourceId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-edge","edge":{"sourceId":"","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 6).edge: lehnt ab ohne targetId", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6).edge: lehnt ab: targetId mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":12345,"edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6).edge.targetId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 6).edge: lehnt ab ohne edgeType", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6).edge: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":12345},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6).edge.edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":""},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":""},"set":{"edgeType":"beispiel","flip":true,"attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 6): lehnt ab ohne set", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6): lehnt ab: set mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":"__falsch__"}]}).success).toBe(false);
  });
  it("commands[] (Variante 6).set: nimmt an ohne edgeType (optional)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"flip":true,"attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"flip":true,"attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 6).set: lehnt ab: edgeType mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":12345,"flip":true,"attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6).set.edgeType: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"","flip":true,"attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"","flip":true,"attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 6).set: nimmt an ohne flip (optional)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 6).set: lehnt ab: flip mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":"__falsch__","attributes":{"beispiel":"beliebig"}}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6).set: nimmt an ohne attributes (optional)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true}}]});
  });
  it("commands[] (Variante 6).set: lehnt ab: attributes mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":"__falsch__"}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6).set.attributes: nimmt einen leeren Record an", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel","flip":true,"attributes":{}}}]});
  });
  it("commands[] (Variante 6).set: lehnt ab: keines von edgeType, flip, attributes gesetzt", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{}}]}).success).toBe(false);
  });
  it("commands[] (Variante 6).set: nimmt an: nur edgeType gesetzt (mindestens eines von edgeType, flip, attributes)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel"}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"edgeType":"beispiel"}}]});
  });
  it("commands[] (Variante 6).set: nimmt an: nur flip gesetzt (mindestens eines von edgeType, flip, attributes)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"flip":true}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"flip":true}}]});
  });
  it("commands[] (Variante 6).set: nimmt an: nur attributes gesetzt (mindestens eines von edgeType, flip, attributes)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"attributes":{"beispiel":"beliebig"}}}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"update-edge","edge":{"sourceId":"beispiel","targetId":"beispiel","edgeType":"beispiel"},"set":{"attributes":{"beispiel":"beliebig"}}}]});
  });
  it("commands[] (Variante 7): nimmt das Beispiel an", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"merge-nodes","sourceUid":"beispiel","targetUid":"beispiel"}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"merge-nodes","sourceUid":"beispiel","targetUid":"beispiel"}]});
  });
  it("commands[] (Variante 7): lehnt ab ohne op", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"sourceUid":"beispiel","targetUid":"beispiel"}]}).success).toBe(false);
  });
  it("commands[] (Variante 7): lehnt ab: op mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":12345,"sourceUid":"beispiel","targetUid":"beispiel"}]}).success).toBe(false);
  });
  it("commands[] (Variante 7): lehnt ab: op außerhalb des Enums", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"__ausserhalb__","sourceUid":"beispiel","targetUid":"beispiel"}]}).success).toBe(false);
  });
  it("commands[] (Variante 7).op: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","commands"],["element"],["options",6],["shape","op"]])._zod.def.values as Record<string, unknown>)).toEqual(["merge-nodes"]);
  });
  it("commands[] (Variante 7): lehnt ab ohne sourceUid", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"merge-nodes","targetUid":"beispiel"}]}).success).toBe(false);
  });
  it("commands[] (Variante 7): lehnt ab: sourceUid mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"merge-nodes","sourceUid":12345,"targetUid":"beispiel"}]}).success).toBe(false);
  });
  it("commands[] (Variante 7).sourceUid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"merge-nodes","sourceUid":"","targetUid":"beispiel"}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"merge-nodes","sourceUid":"","targetUid":"beispiel"}]});
  });
  it("commands[] (Variante 7): lehnt ab ohne targetUid", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"merge-nodes","sourceUid":"beispiel"}]}).success).toBe(false);
  });
  it("commands[] (Variante 7): lehnt ab: targetUid mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"merge-nodes","sourceUid":"beispiel","targetUid":12345}]}).success).toBe(false);
  });
  it("commands[] (Variante 7).targetUid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[{"op":"merge-nodes","sourceUid":"beispiel","targetUid":""}]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[{"op":"merge-nodes","sourceUid":"beispiel","targetUid":""}]});
  });
  it("commands: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"hooks":{"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn},"commands":[]})).toEqual({"hooks":{"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)},"commands":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
