/**
 * CR-GC-1184 — AppliedDelta und HookData sind reine Daten (Zod); die Typabfrage der gelöschten Knoten
 * ist die Funktion `typeOfDeleted`. Reale Disk-Kuzu, echtes Gate, kein Mock.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import type { HarnessConfig, MutateCommand } from '@sigloch/contracts/harness';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { AppliedDeltaSchema, HookDataSchema, type HookData } from '../src/kernel/hooks.js';
import { typeOfDeleted } from '../src/surface/emit.js';

const leeresDelta = { upsertNodes: [], deleteNodes: [], upsertEdges: [], deleteEdges: [] };
const ergebnis = { success: true, appliedCommands: 1, mutations: 1, violations: [] };

describe('AppliedDeltaSchema / HookDataSchema', () => {
  it('AppliedDelta: Delta samt Typen der gelöschten Knoten ist ein Wert, kein Funktionsträger', () => {
    expect(AppliedDeltaSchema.safeParse({ delta: leeresDelta, deletedTypes: { 'REQ-a': 'REQ' } }).success).toBe(true);
    expect(AppliedDeltaSchema.safeParse({ delta: leeresDelta }).success).toBe(false);
    expect(AppliedDeltaSchema.safeParse({ delta: leeresDelta, deletedTypes: { 'REQ-a': 7 } }).success).toBe(false);
    expect(AppliedDeltaSchema.safeParse({ delta: { deleteNodes: [] }, deletedTypes: {} }).success).toBe(false);
  });

  it('HookData: je Phase die eigene Form', () => {
    expect(HookDataSchema.safeParse({ phase: 'pre-commit', commands: [] }).success).toBe(true);
    expect(HookDataSchema.safeParse({ phase: 'post-apply', result: ergebnis, version: 3 }).success).toBe(true);
    expect(HookDataSchema.safeParse({ phase: 'post-reset', version: 3 }).success).toBe(true);
    expect(HookDataSchema.safeParse({ phase: 'post-apply' }).success).toBe(false);
    expect(HookDataSchema.safeParse({ phase: 'nachts' }).success).toBe(false);
    expect(HookDataSchema.safeParse({ phase: 'post-reset', version: -1 }).success).toBe(false);
  });
});

describe('typeOfDeleted', () => {
  it('nennt den Typ eines gelöschten Knotens, sonst keinen — auch nicht aus der Prototypkette', () => {
    expect(typeOfDeleted({ deletedTypes: { 'REQ-a': 'REQ' }, uid: 'REQ-a' })).toBe('REQ');
    expect(typeOfDeleted({ deletedTypes: { 'REQ-a': 'REQ' }, uid: 'REQ-b' })).toBeUndefined();
    expect(typeOfDeleted({ deletedTypes: {}, uid: 'constructor' })).toBeUndefined();
  });
});

describe('Gate gibt post-apply-Hooks AppliedDelta als Daten', () => {
  let tmp: string;
  let harness: GraphCodeHarness;

  beforeEach(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-applied-delta-'));
    const config: HarnessConfig = {
      repoRoot: tmp, scope: { workspaceId: 'ws', systemId: 'graphcode' }, consumerType: 'system', preCommitTimeout: 5000,
    };
    harness = new GraphCodeHarness({ config, storage: new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') }) });
    await harness.initialize();
  });

  afterEach(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  it('deletedTypes trägt genau die gelöschten Knoten mit ihrem Typ vor dem Batch', async () => {
    const hooks: HookData[] = [];
    harness.getHooks().registerHook('post-apply', (d) => { hooks.push(d); });
    const node = (uid: string, type: string) => ({ op: 'add-node', node: { uid, type, name: uid, description: '', attributes: {} } }) as MutateCommand;
    expect((await harness.mutate({ commands: [node('FUNC-d-1', 'FUNC'), node('FUNC-d-2', 'FUNC')] })).success).toBe(true);
    expect((await harness.mutate({ commands: [{ op: 'delete-node', uid: 'FUNC-d-1' } as MutateCommand] })).success).toBe(true);

    const letzter = hooks[hooks.length - 1];
    expect(HookDataSchema.safeParse(letzter).success).toBe(true);
    if (letzter.phase !== 'post-apply') throw new Error('post-apply erwartet');
    expect(letzter.applied?.delta.deleteNodes).toEqual(['FUNC-d-1']);
    expect(letzter.applied?.deletedTypes).toEqual({ 'FUNC-d-1': 'FUNC' });
  });
});
