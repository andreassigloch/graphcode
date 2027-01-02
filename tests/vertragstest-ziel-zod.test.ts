// TEST-vertragstest-ziel-zod — der Hash im erzeugten Vertragstest stammt vom Zod des Zielrepos (CR-GC-1273).
import { describe, it, expect, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { executeVertragstest } from '../src/surface/vertragstest-verb.js';

const repos: string[] = [];
afterAll(() => repos.forEach((r) => rmSync(r, { recursive: true, force: true })));

const ECHT = pathToFileURL(resolve('node_modules/zod/index.js')).href;

/** Ein Zod, dessen JSON-Schema sich von dem von graphcode unterscheidet, wie zwischen zwei Versionen. */
const ANDERES = [
  `import { z as echt } from '${ECHT}';`,
  `export * from '${ECHT}';`,
  `export const toJSONSchema = (s, o) => ({ ...echt.toJSONSchema(s, o), 'x-zod': '9.9.9' });`,
  `export const z = { ...echt, toJSONSchema };`,
].join('\n');

/**
 * Ein Wegwerf-Repo mit einem SCHEMA. `installiert` ist der Quelltext des Zod in seinem node_modules
 * (eine Nachbildung: eine echte zweite Version haengt nicht an graphcode), `schemaAus` das Modul, aus
 * dem das Schema `z` laedt.
 */
function zielRepo(installiert: string | undefined, schemaAus: string): string {
  const repo = mkdtempSync(join(tmpdir(), 'gc-ziel-zod-'));
  repos.push(repo);
  mkdirSync(join(repo, 'node_modules'));
  symlinkSync(resolve('node_modules/vitest'), join(repo, 'node_modules/vitest'));
  if (installiert !== undefined) {
    const paket = join(repo, 'node_modules/zod');
    mkdirSync(paket);
    const exports = { '.': { import: './index.js' }, './package.json': './package.json' };
    writeFileSync(join(paket, 'package.json'), JSON.stringify({ name: 'zod', version: '9.9.9', type: 'module', exports }));
    writeFileSync(join(paket, 'index.js'), installiert);
  }
  mkdirSync(join(repo, 'src'));
  mkdirSync(join(repo, 'docs/graph'), { recursive: true });
  writeFileSync(join(repo, 'src/vertrag.ts'), `import { z } from '${schemaAus}';\nexport const PruefSchema = z.strictObject({ name: z.string() });\n`);
  writeFileSync(
    join(repo, 'docs/graph', `${repo.split('/').pop()}.graph.json`),
    JSON.stringify({ elements: [{ id: 'SCHEMA-pruef', type: 'SCHEMA', realRef: { file: 'src/vertrag.ts', symbol: 'PruefSchema' } }], traces: [] }),
  );
  return repo;
}

const DATEI = 'tests/vertrag/SCHEMA-pruef.vertrag.test.ts';

describe('vertragstest: Hash mit dem Zod des Zielrepos (CR-GC-1273)', () => {
  it('der frisch erzeugte Test ist in einem Zielrepo mit anderem Zod sofort gruen', () => {
    const repo = zielRepo(ANDERES, 'zod');
    expect(executeVertragstest({ repoRoot: repo })).toEqual([expect.objectContaining({ schema: 'SCHEMA-pruef', datei: DATEI })]);
    const lauf = spawnSync(process.execPath, [resolve('node_modules/vitest/vitest.mjs'), 'run', '--root', repo, '--reporter=json', DATEI], { encoding: 'utf8' });
    const json = JSON.parse(lauf.stdout.slice(lauf.stdout.indexOf('{'))) as { testResults: Array<{ assertionResults: Array<{ title: string; status: string }> }> };
    const faelle = json.testResults.flatMap((t) => t.assertionResults);
    expect(faelle.map((a) => a.title)).toContain('Inhalt unverändert');
    expect(faelle.filter((a) => a.status !== 'passed')).toEqual([]);
  }, 60_000);

  it('ohne Zod im Zielrepo bricht der Aufruf mit Meldung ab und schreibt nichts', () => {
    const repo = zielRepo(undefined, ECHT);
    expect(() => executeVertragstest({ repoRoot: repo })).toThrow(/kein Zod im Zielrepo/);
    expect(existsSync(join(repo, DATEI))).toBe(false);
  });

  it('ein Zod ohne toJSONSchema (Zod 3) im Zielrepo bricht ebenso ab', () => {
    const repo = zielRepo('export const z = {};', ECHT);
    expect(() => executeVertragstest({ repoRoot: repo })).toThrow(/Zod 9\.9\.9 .*toJSONSchema/);
    expect(existsSync(join(repo, DATEI))).toBe(false);
  });
});
