/**
 * TEST-deny-snapshot-read — CR-GC-1135: der Modell-Snapshot des eigenen Repos wird nicht an den
 * Graph-Werkzeugen vorbei gelesen. Die Regel stand in CLAUDE.md und GRAPHCODE.md; gemessen ueber
 * 367 Sitzungsprotokolle lasen 2162 Shell-Aufrufe den Snapshot trotzdem.
 *
 * Laeuft das echte PreToolUse-Shell-Hook mit dem stdin-JSON, das Claude Code uebergibt. Dazu: das
 * Hook ist registriert UND wird mit dem Scaffold ausgeliefert.
 */
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { mergedSettingsContent, shippedHookFiles, type SettingsShape } from '../src/surface/scaffold-templates.js';
import { guardrailsContent } from '../src/surface/scaffold-docs.js';

const HOOK_FILE = 'deny-snapshot-read.sh';
const HOOK = join(__dirname, '..', '.claude', 'hooks', HOOK_FILE);
const ROOT = '/repo/eigen';
const SNAP = 'docs/graph/eigen.graph.json';

function runHook(tool_name: string, tool_input: Record<string, unknown>) {
  const payload = JSON.stringify({ hook_event_name: 'PreToolUse', tool_name, tool_input });
  return spawnSync('bash', [HOOK], { input: payload, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: ROOT } });
}
const bash = (command: string) => runHook('Bash', { command });

describe('TEST-deny-snapshot-read: CR-GC-1135 Snapshot nur ueber die Graph-Werkzeuge', () => {
  it.each([
    ['node -e mit require', `node -e 'const g=require("./${SNAP}");console.log(g.elements.length)'`],
    ['node -e mit readFileSync nach einem Semikolon', `node -e 'const fs=require("fs"); const g=JSON.parse(fs.readFileSync("${SNAP}","utf8"))'`],
    ['python3 -c', `python3 -c "import json;print(len(json.load(open('${SNAP}'))['elements']))"`],
    ['python3 mit Heredoc', `python3 - <<'EOF'\nimport json\nd=json.load(open('${SNAP}'))\nEOF`],
    ['grep', `grep -n "FUNC-x" ${SNAP}`],
    ['cat in einer Pipe', `cat ${SNAP} | head -c 400`],
    ['sed nach cd ins eigene Repo', `cd ${ROOT} && sed -n 1,40p ${SNAP}`],
    ['jq', `jq '.elements[0]' ${SNAP}`],
    ['absoluter Pfad ins eigene Repo', `grep -c uid ${ROOT}/${SNAP}`],
    ['Leser hinter einem erlaubten Befehl', `git status --short; grep -c REQ ${SNAP}`],
  ])('Shell, %s: BLOCKIERT, exit 2, nennt die Graph-Werkzeuge', (_name, command) => {
    const r = bash(command);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('CR-GC-1135');
    expect(r.stderr).toContain('graph_context');
    expect(r.stderr).toContain('graph_elements');
  });

  it.each(['Read', 'Grep'])('%s auf den Snapshot des eigenen Repos: BLOCKIERT', (tool) => {
    const r = runHook(tool, tool === 'Read' ? { file_path: `${ROOT}/${SNAP}` } : { pattern: 'FUNC', path: `${ROOT}/${SNAP}` });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('graph_context');
  });

  it.each([
    ['git diff mit Leser dahinter', `git diff --stat ${SNAP} | head -5`],
    ['git add und commit', `git add ${SNAP} && git commit -m "docs: Modell"`],
    ['Skript des Repos', `node scripts/export-graph.mjs ${SNAP}`],
    ['Stand aus der Historie', `git show HEAD~3:${SNAP} | node -e 'process.stdin.resume()'`],
    ['anderes Repo per cd', `cd /repo/fremd && python3 -c "import json;json.load(open('${SNAP}'))"`],
    ['anderes Repo per absolutem Pfad', `grep -c uid /repo/fremd/${SNAP}`],
    ['Fixture ausserhalb von docs/graph', `cat tests/fixtures/klein.graph.json`],
    ['Groesse und Liste', `ls -la docs/graph && wc -c ${SNAP}`],
    ['Befehl ohne Snapshot', `grep -rn "graph.json" src | head`],
    ['Interpreter auf einer anderen Datei, git add des Snapshots dahinter', `python3 - "docs/cr/open/CR-x.md" <<'EOF'\nopen('x').read()\nEOF\ngit add ${SNAP} && git commit -m x`],
  ])('Shell, %s: erlaubt, exit 0, keine Ausgabe', (_name, command) => {
    const r = bash(command);
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
  });

  it('Read auf eine andere Datei und auf den Snapshot eines anderen Repos: erlaubt', () => {
    expect(runHook('Read', { file_path: `${ROOT}/src/index.ts` }).status).toBe(0);
    expect(runHook('Read', { file_path: `/repo/fremd/${SNAP}` }).status).toBe(0);
  });

  it('ist fuer Bash, Read und Grep registriert und geht mit dem Scaffold zum Consumer', () => {
    expect(shippedHookFiles()).toContain(HOOK_FILE);
    const merged = JSON.parse(mergedSettingsContent(null)) as SettingsShape;
    const entry = (merged.hooks?.PreToolUse ?? []).find((e) =>
      (e.hooks ?? []).some((h) => h.command.includes(HOOK_FILE)));
    expect(entry, 'kein PreToolUse-Eintrag fuer das Hook').toBeDefined();
    expect(entry!.matcher).toBe('Bash|Read|Grep');
  });

  it('GRAPHCODE.md nennt bei der Regel das Hook, das sie durchsetzt', () => {
    expect(guardrailsContent()).toContain('deny-snapshot-read');
  });
});
