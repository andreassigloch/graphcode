/**
 * TEST-aspice-zuordnung (CR-GC-920) — verifies REQ-aspice-zuordnung: eine Tabelle im Code ordnet je
 * Anforderungsebene nach Automotive SPICE den Traeger und die gepaarte Teststufe zu; RTM und
 * Testuebersicht lesen jede Prozessbezeichnung nur aus ihr.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { Graph, GraphNode, GraphEdge } from '@sigloch/graph-api-core';
import { renderTestConcept } from '../src/projections/incose.js';
import { renderRtm } from '../src/projections/rtm.js';
import { DEFAULT_CONFIG } from '../src/kernel/config.js';
import { REQ_EBENEN, VERIFIKATIONSSTUFEN, stufeLabel } from '../src/projections/aspice.js';

const SRC = join(__dirname, '..', 'src');
const PROZESS = /\b(?:SYS|SWE|HWE|VAL)\.\d/g;

function tsFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? tsFiles(join(dir, e.name)) : e.name.endsWith('.ts') ? [join(dir, e.name)] : [],
  );
}

const node = (uid: string, type: string, attributes: Record<string, unknown> = {}): GraphNode => ({
  uid, type, name: uid, description: `${uid} beschreibt etwas.`, attributes,
});
const edge = (sourceId: string, edgeType: string, targetId: string): GraphEdge => ({
  sourceId, targetId, edgeType, attributes: {},
});

/** Eine Fixture mit jeder Teststufe und jeder RTM-Gruppe. */
function fixture(): Graph {
  const t = (uid: string): GraphNode => node(uid, 'TEST', { testRefs: [{ file: 'tests/x.test.ts', tool: 'vitest', result: 'passed' }] });
  return {
    nodes: [
      node('SYS-x', 'SYS'), node('UC-x', 'UC'), node('REQ-sys', 'REQ'), node('REQ-uc', 'REQ'),
      node('REQ-chain', 'REQ'), node('REQ-func', 'REQ'), node('REQ-mod', 'REQ'),
      node('MOD-x', 'MOD'), node('FUNC-a', 'FUNC'), node('FUNC-b', 'FUNC'), node('FLOW-x', 'FLOW'),
      node('SCHEMA-x', 'SCHEMA'), node('FCHAIN-chain', 'FCHAIN'),
      t('TEST-sys'), t('TEST-uc'), t('TEST-int'), t('TEST-mod'), t('TEST-func'), t('TEST-schema'),
    ],
    edges: [
      edge('SYS-x', 'compose', 'REQ-sys'), edge('UC-x', 'compose', 'REQ-uc'),
      edge('FUNC-a', 'io', 'FLOW-x'), edge('FLOW-x', 'io', 'FUNC-b'),
      edge('FCHAIN-chain', 'compose', 'FUNC-a'), edge('FCHAIN-chain', 'compose', 'FUNC-b'),
      edge('FCHAIN-chain', 'satisfy', 'REQ-chain'), edge('FUNC-a', 'satisfy', 'REQ-func'),
      edge('MOD-x', 'satisfy', 'REQ-mod'),
      edge('TEST-sys', 'verify', 'REQ-sys'), edge('TEST-uc', 'verify', 'REQ-uc'),
      edge('TEST-int', 'verify', 'REQ-chain'), edge('TEST-mod', 'verify', 'REQ-mod'),
      edge('TEST-func', 'verify', 'REQ-func'), edge('TEST-schema', 'verify', 'SCHEMA-x'),
    ],
  };
}

describe('TEST-aspice-zuordnung (CR-GC-920): eine Zuordnungstabelle', () => {
  it('nur aspice.ts nennt eine Prozess-Id', () => {
    const treffer = tsFiles(SRC)
      .filter((f) => (readFileSync(f, 'utf8').match(PROZESS) ?? []).length > 0)
      .map((f) => relative(SRC, f));
    expect(treffer).toEqual(['projections/aspice.ts']);
  });

  const tabelle = new Set<string>();
  for (const e of Object.values(REQ_EBENEN)) {
    tabelle.add(e.prozess);
    tabelle.add(e.pruefung);
  }
  for (const s of Object.values(VERIFIKATIONSSTUFEN)) for (const p of s.prozesse) tabelle.add(p);

  const prozessIds = (md: string): string[] => md.match(PROZESS) ?? [];

  it('jede Prozess-Id der Testuebersicht steht in der Tabelle, und jede Stufe erscheint', () => {
    for (const language of ['de', 'en'] as const) {
      const md = renderTestConcept(fixture(), 'x', { ...DEFAULT_CONFIG, frameTextLanguage: language });
      const ids = prozessIds(md);
      expect(ids.length).toBeGreaterThan(0);
      for (const id of ids) expect(tabelle.has(id)).toBe(true);
      for (const key of Object.keys(VERIFIKATIONSSTUFEN) as (keyof typeof VERIFIKATIONSSTUFEN)[]) {
        expect(md).toContain(stufeLabel(key));
      }
    }
  });

  it('jede Prozess-Id der RTM steht in der Tabelle', () => {
    for (const language of ['de', 'en'] as const) {
      const md = renderRtm(fixture(), 'x', { ...DEFAULT_CONFIG, frameTextLanguage: language });
      const ids = prozessIds(md);
      expect(ids.length).toBeGreaterThan(0);
      for (const id of ids) expect(tabelle.has(id)).toBe(true);
    }
  });

  it('die Tabelle ordnet jeder Anforderungsebene ihre Pruefung zu', () => {
    expect(Object.keys(REQ_EBENEN)).toEqual(['stakeholder', 'system', 'software', 'hardware']);
    expect(Object.values(REQ_EBENEN).map((e) => [e.prozess, e.pruefung])).toEqual([
      ['SYS.1', 'VAL.1'], ['SYS.2', 'SYS.5'], ['SWE.1', 'SWE.6'], ['HWE.1', 'HWE.4'],
    ]);
  });
});
