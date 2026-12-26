/**
 * TEST-warn-context-size — CR-GC-1139: liegt der Kontext der Sitzung ueber der Grenze, erfahren
 * Nutzer und Agent es bei jedem Prompt. Gemessen ueber 367 Sitzungsprotokolle: 33 von 69
 * Hauptsitzungen liefen ueber 200 k Kontext. Seit CR-GC-1192 gilt eine Grenze (contextLimitTokens, 200 k),
 * und die Meldung sagt: CR schliessen, Laufzettel nachtragen, weiterarbeiten.
 *
 * Laeuft das echte UserPromptSubmit-Shell-Hook mit einem Protokoll aus Zeilen im Format von
 * Claude Code. Der Hook blockiert nie: jeder Fall endet mit Exit 0.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mergedSettingsContent, shippedHookFiles } from '../src/surface/scaffold-templates.js';

const HOOK_FILE = 'warn-context-size.sh';
const HOOK = join(__dirname, '..', '.claude', 'hooks', HOOK_FILE);

type Zeile = { input: number; read: number; write: number; sidechain?: boolean };
const antwort = (z: Zeile) => JSON.stringify({
  type: 'assistant',
  isSidechain: z.sidechain === true,
  message: { id: 'msg', role: 'assistant', usage: { input_tokens: z.input, cache_read_input_tokens: z.read, cache_creation_input_tokens: z.write, output_tokens: 500 } },
});
const nutzer = JSON.stringify({ type: 'user', message: { role: 'user', content: 'weiter' } });

describe('TEST-warn-context-size: CR-GC-1139 Meldung ueber der Kontextgrenze', () => {
  let dir = '';
  beforeAll(() => { dir = mkdtempSync(join(tmpdir(), 'gc-kontext-')); });
  afterAll(() => { rmSync(dir, { recursive: true, force: true }); });

  function runHook(zeilen: string[] | null, limit: string | undefined) {
    const transcript = join(dir, `t-${Math.random().toString(36).slice(2)}.jsonl`);
    if (zeilen) writeFileSync(transcript, zeilen.join('\n') + '\n');
    const payload = JSON.stringify({ hook_event_name: 'UserPromptSubmit', prompt: 'weiter', transcript_path: transcript });
    const r = spawnSync('bash', limit === undefined ? [HOOK] : [HOOK, limit], { input: payload, encoding: 'utf8' });
    return { status: r.status, stdout: r.stdout, json: r.stdout.trim() ? JSON.parse(r.stdout) : null };
  }

  it('ueber der Grenze: Meldung an Nutzer und Agent mit Kontext und Grenze, exit 0', () => {
    const r = runHook([nutzer, antwort({ input: 12, read: 200_000, write: 12_000 })], '150000');
    expect(r.status).toBe(0);
    expect(r.json.systemMessage).toContain('212 k');
    expect(r.json.systemMessage).toContain('150 k');
    expect(r.json.systemMessage).toContain('CR-GC-1139');
    expect(r.json.systemMessage).toMatch(/Close the current CR/);
    expect(r.json.systemMessage).toMatch(/run sheet/);
    expect(r.json.systemMessage).toMatch(/keep working/);
    expect(r.json.systemMessage).toMatch(/compact/);
    expect(r.json.systemMessage).not.toMatch(/new session/i);
    expect(r.json.hookSpecificOutput.hookEventName).toBe('UserPromptSubmit');
    expect(r.json.hookSpecificOutput.additionalContext).toBe(r.json.systemMessage);
  });

  it('die Grenze kommt aus dem Argument: derselbe Kontext unter einer hoeheren Grenze bleibt still', () => {
    const r = runHook([antwort({ input: 12, read: 200_000, write: 12_000 })], '250000');
    expect(r.status).toBe(0);
    expect(r.stdout).toBe('');
  });

  it('genau auf der Grenze und darunter: keine Ausgabe', () => {
    expect(runHook([antwort({ input: 0, read: 150_000, write: 0 })], '150000').stdout).toBe('');
    expect(runHook([antwort({ input: 10, read: 60_000, write: 1_000 })], '150000').stdout).toBe('');
  });

  it('es zaehlt die letzte Antwort: eine fruehere groessere loest nach dem Verdichten nichts aus', () => {
    const r = runHook([antwort({ input: 0, read: 400_000, write: 0 }), nutzer, antwort({ input: 0, read: 70_000, write: 5_000 })], '150000');
    expect(r.stdout).toBe('');
  });

  it('die Antwort eines Subagenten zaehlt nicht', () => {
    const r = runHook([antwort({ input: 0, read: 80_000, write: 0 }), antwort({ input: 0, read: 300_000, write: 0, sidechain: true })], '150000');
    expect(r.stdout).toBe('');
  });

  it('eine abgerissene letzte Zeile stoert nicht', () => {
    const r = runHook([antwort({ input: 0, read: 180_000, write: 0 }), '{"type":"assistant","message":{"usage":{"input_to'], '150000');
    expect(r.status).toBe(0);
    expect(r.json.systemMessage).toContain('180 k');
  });

  it('ohne Protokoll und ohne Antwort im Protokoll: keine Ausgabe, exit 0', () => {
    expect(runHook(null, '150000')).toMatchObject({ status: 0, stdout: '' });
    expect(runHook([nutzer], '150000')).toMatchObject({ status: 0, stdout: '' });
  });

  it.each([undefined, '', 'viel', '0'])('ohne gueltige Grenze (%s): ein Satz, kein Standardwert, exit 0', (limit) => {
    const r = runHook([antwort({ input: 0, read: 900_000, write: 0 })], limit);
    expect(r.status).toBe(0);
    expect(r.json.systemMessage).toMatch(/no limit/);
    expect(r.json.hookSpecificOutput).toBeUndefined();
  });

  it('ist fuer UserPromptSubmit mit der Grenze als Argument registriert und geht zum Consumer', () => {
    expect(shippedHookFiles()).toContain(HOOK_FILE);
    const merged = JSON.parse(mergedSettingsContent(null)) as {
      hooks: Record<string, Array<{ hooks?: Array<{ command?: string }> }>>;
    };
    const commands = (merged.hooks.UserPromptSubmit ?? []).flatMap((e) => (e.hooks ?? []).map((h) => h.command ?? ''));
    const command = commands.find((c) => c.includes(HOOK_FILE));
    expect(command, 'kein UserPromptSubmit-Eintrag fuer das Hook').toBeDefined();
    expect(command).toMatch(/warn-context-size\.sh" [1-9][0-9]*$/);
  });
});
