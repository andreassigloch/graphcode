// TEST-vertragstest-paket-export — dasselbe Symbol in mehreren Exports eines Pakets (CR-GC-1223).
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { erzeugeVertragstests } from '../src/projections/vertragstest.js';

describe('erzeugeVertragstests: dasselbe Symbol in mehreren Exports (CR-GC-1223)', () => {
  let repo: string;
  // Echte Module im installierten Paket: `teile` haelt das geteilte Objekt, `eigen` je Export ein eigenes.
  const zod = pathToFileURL(createRequire(import.meta.url).resolve('zod')).href;
  const schema = `import { z } from '${zod}';\nexport const Gemeinsam = z.strictObject({ name: z.string() });\n`;
  const lauf = (art: 'geteilt' | 'eigen') => {
    const dist = join(repo, 'node_modules/@sigloch', art, 'dist');
    mkdirSync(dist, { recursive: true });
    // Haupt- und Browser-Export liegen unter demselben Verzeichnis dist/ (wie bei graph-api-core).
    writeFileSync(join(dist, '..', 'package.json'), JSON.stringify({ name: `@sigloch/${art}`, version: '1.0.0', type: 'module', exports: { './browser': './dist/browser.js', '.': './dist/index.js' } }));
    writeFileSync(join(dist, 'schema.js'), schema);
    for (const datei of ['index.js', 'browser.js']) writeFileSync(join(dist, datei), art === 'geteilt' ? "export { Gemeinsam } from './schema.js';\n" : schema);
    return erzeugeVertragstests({
      satz: [{ id: 'SCHEMA-x', file: 'packages/demo/src/b.ts', symbol: 'Gemeinsam', paket: `@sigloch/${art}` }],
      root: repo,
      zielDir: join(repo, 'out'),
    });
  };

  beforeAll(() => {
    repo = mkdtempSync(join(tmpdir(), 'gc-vertragstest-export-'));
    // Wie jedes Zielrepo hat es ein Zod: der Erzeuger rechnet den Hash damit (CR-GC-1273).
    mkdirSync(join(repo, 'node_modules'));
    symlinkSync(resolve('node_modules/zod'), join(repo, 'node_modules/zod'));
  });
  afterAll(() => rmSync(repo, { recursive: true, force: true }));

  it('wählt bei demselben Objekt in zwei Exports den Hauptexport', async () => {
    const [b] = await lauf('geteilt');
    expect(b).toMatchObject({ schema: 'SCHEMA-x', datei: 'out/SCHEMA-x.vertrag.test.ts' });
    const text = readFileSync(join(repo, 'out/SCHEMA-x.vertrag.test.ts'), 'utf8');
    expect(text).toContain("from '@sigloch/geteilt';");
    expect(text).not.toContain('/browser');
  });

  it('nennt bei verschiedenen Objekten in zwei Exports beide (in der Reihenfolge der exports) und wählt keinen', async () => {
    const [b] = await lauf('eigen');
    expect(b).toEqual({ schema: 'SCHEMA-x', fehler: 'Symbol Gemeinsam steht in mehreren Exports von @sigloch/eigen: @sigloch/eigen/browser, @sigloch/eigen' });
  });
});
