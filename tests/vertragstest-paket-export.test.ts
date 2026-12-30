// TEST-vertragstest-paket-export — dasselbe Symbol in mehreren Exports eines Pakets (CR-GC-1223).
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { z } from 'zod';
import { erzeugeVertragstests } from '../src/projections/vertragstest.js';

describe('erzeugeVertragstests: dasselbe Symbol in mehreren Exports (CR-GC-1223)', () => {
  let repo: string;
  const geteilt = z.strictObject({ name: z.string() });
  const satz = [{ id: 'SCHEMA-x', file: 'packages/demo/src/b.ts', symbol: 'Gemeinsam', paket: '@sigloch/demo' }] as Parameters<typeof erzeugeVertragstests>[0];
  const lauf = (module: Record<string, Record<string, unknown>>) =>
    erzeugeVertragstests(satz, repo, join(repo, 'out'), async (ziel) => module[ziel] ?? {});

  beforeAll(() => {
    repo = mkdtempSync(join(tmpdir(), 'gc-vertragstest-export-'));
    const dir = join(repo, 'node_modules/@sigloch/demo');
    mkdirSync(dir, { recursive: true });
    // Haupt- und Browser-Export liegen unter demselben Verzeichnis dist/ (wie bei graph-api-core).
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: '@sigloch/demo', version: '1.0.0', exports: { './browser': './dist/browser.js', '.': './dist/index.js' } }));
  });
  afterAll(() => rmSync(repo, { recursive: true, force: true }));

  it('wählt bei demselben Objekt in zwei Exports den Hauptexport', async () => {
    const [b] = await lauf({ '@sigloch/demo': { Gemeinsam: geteilt }, '@sigloch/demo/browser': { Gemeinsam: geteilt } });
    expect(b).toMatchObject({ schema: 'SCHEMA-x', datei: 'out/SCHEMA-x.vertrag.test.ts' });
    const text = readFileSync(join(repo, 'out/SCHEMA-x.vertrag.test.ts'), 'utf8');
    expect(text).toContain("from '@sigloch/demo';");
    expect(text).not.toContain('/browser');
  });

  it('nennt bei verschiedenen Objekten in zwei Exports beide (in der Reihenfolge der exports) und wählt keinen', async () => {
    const [b] = await lauf({
      '@sigloch/demo': { Gemeinsam: z.strictObject({ name: z.string() }) },
      '@sigloch/demo/browser': { Gemeinsam: z.strictObject({ name: z.string() }) },
    });
    expect(b).toEqual({ schema: 'SCHEMA-x', fehler: 'Symbol Gemeinsam steht in mehreren Exports von @sigloch/demo: @sigloch/demo/browser, @sigloch/demo' });
  });
});
