/**
 * TEST-deny-hand-test-selection — CR-GC-1136: in einem Repo mit `verify:code` kommt die Testmenge
 * einer Aenderung aus der Spur, nicht vom Agenten. Gemessen ueber 367 Sitzungsprotokolle: 2147
 * vitest-Laeufe mit von Hand gewaehlten Dateien gegen 324 Laeufe der Spur.
 *
 * Laeuft das echte PreToolUse-Shell-Hook in einem echten Wegwerf-Repo: eine committete und eine
 * geaenderte Testdatei, eine neue Testdatei, `package.json` mit oder ohne `verify:code`.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mergedSettingsContent, shippedHookFiles, type SettingsShape } from '../src/surface/scaffold-templates.js';

const HOOK_FILE = 'deny-hand-test-selection.sh';
const HOOK = join(__dirname, '..', '.claude', 'hooks', HOOK_FILE);

/** Die Umgebung ohne die git-Variablen eines umgebenden Hooks: das Wegwerf-Repo ist das einzige Repo. */
function sauber(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env };
  for (const k of Object.keys(env)) if (k.startsWith('GIT_')) delete env[k];
  return env;
}

function wegwerfRepo(scripts: Record<string, string>): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'gc-handwahl-')));
  const git = (...a: string[]) => execFileSync('git', ['-C', dir, ...a], { env: sauber() });
  execFileSync('git', ['init', '-q', dir], { env: sauber() });
  mkdirSync(join(dir, 'tests'));
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'x', scripts }));
  writeFileSync(join(dir, 'tests', 'alt.test.ts'), '// alt\n');
  writeFileSync(join(dir, 'tests', 'bearbeitet.test.ts'), '// v1\n');
  git('add', '-A');
  git('-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-q', '-m', 'init');
  writeFileSync(join(dir, 'tests', 'bearbeitet.test.ts'), '// v2\n');
  writeFileSync(join(dir, 'tests', 'neu.test.ts'), '// neu\n');
  return dir;
}

function runHook(cwd: string, command: string) {
  const payload = JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'Bash', cwd, tool_input: { command } });
  return spawnSync('bash', [HOOK], { input: payload, encoding: 'utf8', env: { ...sauber(), CLAUDE_PROJECT_DIR: cwd } });
}

describe('TEST-deny-hand-test-selection: CR-GC-1136 Testmenge aus der Spur', () => {
  let mitSpur = '';
  let ohneSpur = '';
  beforeAll(() => {
    mitSpur = wegwerfRepo({ 'verify:code': 'node scripts/verify-code.mjs', test: 'vitest run' });
    ohneSpur = wegwerfRepo({ test: 'vitest run' });
  });
  afterAll(() => {
    for (const d of [mitSpur, ohneSpur]) rmSync(d, { recursive: true, force: true });
  });

  it.each([
    ['unveraenderte Testdatei von Hand', 'npx vitest run tests/alt.test.ts'],
    ['geaenderte und unveraenderte Datei gemischt', 'npx vitest run tests/bearbeitet.test.ts tests/alt.test.ts'],
    ['volle Suite ueber vitest', 'npx vitest run'],
    ['volle Suite ueber npm test', 'npm test'],
    ['volle Suite hinter einem anderen Befehl', 'npm run build && npm test 2>&1 | tail -5'],
    ['volle Suite mit Namensfilter', 'npx vitest run -t "ein Fall"'],
    ['unveraendertes Testverzeichnis', 'timeout 300 npx vitest run tests/'],
  ])('%s: BLOCKIERT, exit 2, lenkt auf die Spur', (_name, command) => {
    const r = runHook(mitSpur, command);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('CR-GC-1136');
    expect(r.stderr).toContain('npm run verify:code');
  });

  it('nennt die unveraenderte Datei beim Namen, nicht die geaenderte', () => {
    const r = runHook(mitSpur, 'npx vitest run tests/bearbeitet.test.ts tests/alt.test.ts');
    expect(r.stderr).toContain('tests/alt.test.ts');
    expect(r.stderr).not.toMatch(/touch: .*bearbeitet/);
  });

  it.each([
    ['die Code-Spur', 'npm run verify:code'],
    ['die Modell-Spur', 'npm run verify:model'],
    ['die volle Suite mit Rueckmeldung', 'npm run test:melden'],
    ['geaenderte Testdatei', 'npx vitest run tests/bearbeitet.test.ts'],
    ['neue Testdatei', 'npx vitest run tests/neu.test.ts 2>&1 | tail -20'],
    ['Nachstellen eines roten CI-Tests', 'GRAPHCODE_HAND_TESTS=1 npx vitest run tests/alt.test.ts'],
    ['Versionsabfrage', 'npx vitest --version'],
    ['Suche nach dem Wort vitest', 'grep -rn "vitest run" scripts | head'],
    ['Befehl ohne Testlauf', 'npm run build'],
  ])('%s: erlaubt, exit 0, keine Ausgabe', (_name, command) => {
    const r = runHook(mitSpur, command);
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
  });

  it('wechselt der Befehl per cd in ein Repo ohne verify:code, gilt dessen package.json', () => {
    expect(runHook(mitSpur, `cd ${ohneSpur} && npx vitest run tests/alt.test.ts`).status).toBe(0);
    expect(runHook(ohneSpur, `cd ${mitSpur} && npx vitest run tests/alt.test.ts`).status).toBe(2);
  });

  it.each(['npx vitest run tests/alt.test.ts', 'npm test', 'npx vitest run'])(
    'Repo ohne verify:code (%s): ohne Wirkung, exit 0', (command) => {
      const r = runHook(ohneSpur, command);
      expect(r.stderr).toBe('');
      expect(r.status).toBe(0);
    });

  it('ist fuer Bash registriert und geht mit dem Scaffold zum Consumer', () => {
    expect(shippedHookFiles()).toContain(HOOK_FILE);
    const merged = JSON.parse(mergedSettingsContent(null)) as SettingsShape;
    const entry = (merged.hooks?.PreToolUse ?? []).find((e) =>
      (e.hooks ?? []).some((h) => h.command.includes(HOOK_FILE)));
    expect(entry, 'kein PreToolUse-Eintrag fuer das Hook').toBeDefined();
    expect(entry!.matcher).toBe('Bash');
  });
});
