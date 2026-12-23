/**
 * TEST CR-GC-249 — ontology schema-drift guard (auto-reseed).
 *
 * The persistent Kuzu store freezes its rel-table FROM/TO pairs at creation. When
 * the meta-model gains a pair, the frozen schema rejects the new edge. The guard
 * keys on a fingerprint of the generated DDL: on mismatch it deletes the store (so
 * init regenerates the schema) and reseeds from the committed SSOT.
 *
 * Real disk Kuzu (temp dir per test, never :memory:).
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, copyFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import type { OntologyDescriptor } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import {
  schemaFingerprint,
  readStoredFingerprint,
  writeStoredFingerprint,
  SCHEMA_FINGERPRINT_BASENAME,
} from '../src/kernel/schema-guard.js';
import type { HarnessConfig } from '@sigloch/contracts/harness';
import { formatStoreRebuildNotice, StoreRebuildNoticeSchema } from '../src/kernel/store-rebuild-notice.js';
import { MODELL_KOPIE } from './helpers/modell-kopie.js';

const SSOT = MODELL_KOPIE;

function makeConfig(repoRoot: string, systemId = 'graphcode'): HarnessConfig {
  return {
    repoRoot,
    scope: { workspaceId: 'test-ws', systemId },
    consumerType: 'system',
    preCommitTimeout: 5000,
  };
}

describe('schemaFingerprint / marker (CR-GC-249 unit)', () => {
  it('is deterministic for the same descriptor', () => {
    expect(schemaFingerprint(SE_DESCRIPTOR)).toBe(schemaFingerprint(SE_DESCRIPTOR));
  });

  it('changes when a trace pair is added (the schema-freeze trigger)', () => {
    const base = schemaFingerprint(SE_DESCRIPTOR);
    const withPair: OntologyDescriptor = {
      ...SE_DESCRIPTOR,
      edgeTypes: {
        ...SE_DESCRIPTOR.edgeTypes,
        // add a brand-new FROM/TO pair to an existing edge type → new DDL
        satisfy: {
          ...SE_DESCRIPTOR.edgeTypes.satisfy,
          validPairs: [...SE_DESCRIPTOR.edgeTypes.satisfy.validPairs, ['ACTOR', 'REQ']],
        },
      },
    };
    expect(schemaFingerprint(withPair)).not.toBe(base);
  });

  it('changes when a node type is added', () => {
    const base = schemaFingerprint(SE_DESCRIPTOR);
    const withType: OntologyDescriptor = {
      ...SE_DESCRIPTOR,
      nodeTypes: { ...SE_DESCRIPTOR.nodeTypes, XYZ: { label: 'XYZ', requiredAttrs: [] } },
    };
    expect(schemaFingerprint(withType)).not.toBe(base);
  });

  it('marker round-trips; absent marker reads null', () => {
    const dir = mkdtempSync(join(tmpdir(), 'gc-fp-'));
    try {
      expect(readStoredFingerprint(dir)).toBeNull();
      // Kein erfundener Wert: der Marker traegt die Form, die schemaFingerprint liefert
      // (SCHEMA-schema-fingerprint) — ein Platzhalter wuerde eine Form pinnen, die es nicht gibt.
      const fp = schemaFingerprint(SE_DESCRIPTOR);
      writeStoredFingerprint(dir, fp);
      expect(readStoredFingerprint(dir)).toBe(fp);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  // CR-GC-421 — formfremd zaehlt wie fehlend. Der Marker entscheidet, ob der Store
  // WEGGEWORFEN wird; ein halb geschriebener verglich sich bisher schlicht als
  // "anders", und ein kaputtes Byte wischte den Store. Ein fehlender tut das
  // ausdruecklich nicht, ein unlesbarer seit jeher auch nicht.
  it('ein formfremder Marker liest null — nicht "anderer Schemastand"', () => {
    const dir = mkdtempSync(join(tmpdir(), 'gc-fp-bad-'));
    try {
      for (const bad of ['abc123', 'stale-fingerprint', schemaFingerprint(SE_DESCRIPTOR).slice(0, 8)]) {
        writeFileSync(join(dir, SCHEMA_FINGERPRINT_BASENAME), `${bad}\n`);
        expect(readStoredFingerprint(dir), bad).toBeNull();
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('SCHEMA-store-rebuild-notice (CR-GC-831 Vertrag)', () => {
  it('nennt alten und neuen Fingerabdruck und die Quelle', () => {
    expect(formatStoreRebuildNotice({ cause: 'schema', from: '0123456789abcdef', to: 'fedcba9876543210', source: 'docs/graph/x.graph.json' }))
      .toBe('[graphcode] store: schema changed (0123456789abcdef -> fedcba9876543210) — store rebuilt from docs/graph/x.graph.json; changes not exported before are gone\n');
  });

  // CR-GC-796: der zweite Grund — die Store-Datei ist nicht lesbar; die Meldung traegt den Fehler.
  it('nennt bei einem unlesbaren Store den Fehler und die Quelle', () => {
    expect(formatStoreRebuildNotice({ cause: 'unreadable', error: 'not a valid Kuzu database file', source: 'docs/graph/x.graph.json' }))
      .toBe('[graphcode] store: unreadable (not a valid Kuzu database file) — store rebuilt from docs/graph/x.graph.json; changes not exported before are gone\n');
  });

  it('lehnt einen formfremden Fingerabdruck und eine leere Quelle ab', () => {
    expect(StoreRebuildNoticeSchema.safeParse({ cause: 'schema', from: 'kaputt', to: 'fedcba9876543210', source: 'a' }).success).toBe(false);
    expect(StoreRebuildNoticeSchema.safeParse({ cause: 'schema', from: '0123456789abcdef', to: 'fedcba9876543210', source: '' }).success).toBe(false);
    expect(StoreRebuildNoticeSchema.safeParse({ cause: 'unreadable', error: '', source: 'a' }).success).toBe(false);
    expect(StoreRebuildNoticeSchema.safeParse({ from: '0123456789abcdef', to: 'fedcba9876543210', source: 'a' }).success).toBe(false);
  });
});

describe('harness schema-drift guard (CR-GC-249 integration)', () => {
  let tmp: string;
  let kuzuPath: string;
  let markerDir: string;

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), 'gc-guard-'));
    kuzuPath = join(tmp, '.graphcode', 'kuzu');
    markerDir = dirname(kuzuPath);
    mkdirSync(join(tmp, 'docs', 'graph'), { recursive: true });
    mkdirSync(markerDir, { recursive: true });
    copyFileSync(SSOT, join(tmp, 'docs', 'graph', 'graphcode.graph.json'));
  });

  afterEach(() => {
    rmSync(tmp, { recursive: true, force: true });
  });

  /** Was ein Start auf stderr schreibt — die Ausgabe geht weiter durch, sie wird nur mitgelesen. */
  async function stderrOf(run: () => Promise<void>): Promise<string> {
    const lines: string[] = [];
    const write = process.stderr.write.bind(process.stderr);
    process.stderr.write = ((chunk: string | Uint8Array, ...rest: unknown[]) => {
      lines.push(String(chunk));
      return (write as (...a: unknown[]) => boolean)(chunk, ...rest);
    }) as typeof process.stderr.write;
    try {
      await run();
    } finally {
      process.stderr.write = write;
    }
    return lines.join('');
  }

  function newHarness(systemId?: string): GraphCodeHarness {
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: kuzuPath });
    return new GraphCodeHarness(makeConfig(tmp, systemId), storage, undefined, {
      lockDir: markerDir,
      storePath: kuzuPath,
    });
  }

  it('first run stamps the fingerprint and does not reseed (empty store)', async () => {
    const h = newHarness();
    await h.initialize();
    try {
      expect(h.getGraph().nodes.length).toBe(0); // no auto-seed on a fresh store
      expect(readStoredFingerprint(markerDir)).toBe(schemaFingerprint(SE_DESCRIPTOR));
    } finally {
      await h.close();
    }
  });

  it('a stale fingerprint triggers store wipe + reseed from the SSOT', async () => {
    const h1 = newHarness();
    await h1.initialize();
    await h1.close();
    // Simulate a meta-model bump since this store's schema was frozen. Der Wert hat die
    // ECHTE Fingerabdruck-Form (CR-GC-421) — "irgendein Text" waere ein kaputter Marker,
    // nicht ein aelterer Schemastand, und das sind zwei verschiedene Faelle.
    writeFileSync(join(markerDir, SCHEMA_FINGERPRINT_BASENAME), '0123456789abcdef\n');

    const h2 = newHarness();
    const err = await stderrOf(() => h2.initialize());
    try {
      // CR-GC-831: der Neuaufbau meldet sich — alter und neuer Fingerabdruck, Quelle.
      expect(err).toContain(`schema changed (0123456789abcdef -> ${schemaFingerprint(SE_DESCRIPTOR)})`);
      expect(err).toContain('store rebuilt from docs/graph/graphcode.graph.json');
      // Reseeded from the committed SSOT → the store is now the full graph.
      expect(h2.getGraph().nodes.length).toBeGreaterThan(0);
      // Marker rewritten to the current schema fingerprint.
      expect(readStoredFingerprint(markerDir)).toBe(schemaFingerprint(SE_DESCRIPTOR));
    } finally {
      await h2.close();
    }
  });

  it('CR-GC-374: the guard reseeds in a repo whose SSOT carries a FOREIGN name', async () => {
    // Red-first regression: the guard used the hardwired DEFAULT_GRAPH_JSON, so in
    // every repo not named "graphcode" `existsSync` was false, staleSchema stayed
    // false, and the auto-recovery built for exactly this case never ran.
    rmSync(join(tmp, 'docs', 'graph', 'graphcode.graph.json'));
    copyFileSync(SSOT, join(tmp, 'docs', 'graph', 'fremd-anlage.graph.json'));

    const h1 = newHarness('fremd-anlage');
    await h1.initialize();
    await h1.close();
    // Simulate a meta-model bump since this store's schema was frozen (real
    // fingerprint FORM, see CR-GC-421 above).
    writeFileSync(join(markerDir, SCHEMA_FINGERPRINT_BASENAME), '0123456789abcdef\n');

    const h2 = newHarness('fremd-anlage');
    await h2.initialize();
    try {
      // Reseeded from docs/graph/<systemId>.graph.json — the file the export writes.
      expect(h2.getGraph().nodes.length).toBeGreaterThan(0);
      expect(readStoredFingerprint(markerDir)).toBe(schemaFingerprint(SE_DESCRIPTOR));
    } finally {
      await h2.close();
    }
  });

  it('a matching fingerprint does NOT reseed (store left untouched)', async () => {
    const h1 = newHarness();
    await h1.initialize();
    await h1.close();
    // marker already == current from h1's first run.

    const h2 = newHarness();
    const err = await stderrOf(() => h2.initialize());
    try {
      expect(err).not.toContain('store rebuilt');
      // No drift → no reseed → the empty store from h1 stays empty.
      expect(h2.getGraph().nodes.length).toBe(0);
      expect(existsSync(join(markerDir, SCHEMA_FINGERPRINT_BASENAME))).toBe(true);
    } finally {
      await h2.close();
    }
  });
});
