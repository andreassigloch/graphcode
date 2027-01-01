/**
 * TEST-boot-stempel-prozess (CR-GC-1041) — der Boot-Stempel im Lock gehoert zum Prozessstart.
 *
 * Fehlerbild: ein Proxy startet um t0 mit Code A, wird spaeter zum Host befoerdert und legt den
 * Lock an. Der Stempel trug den Plattenstand der Befoerderung (Build B) und `startedAt` die Zeit
 * der Befoerderung — `status` meldete `Version OK` ueber einem Prozess mit Code A.
 *
 * Echter Prozess, echtes Modulladen: store-lock.ts samt relativen Importen wird in ein
 * Wegwerf-Paket uebersetzt, ein Kindprozess laedt es (t0), baut danach eine neue Datei in
 * `dist` (der Build) und uebernimmt erst dann den Lock.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import ts from 'typescript';

const REPO = resolve(__dirname, '..');

/** Uebersetzt `entry` und alle relativen Importe nach `outRoot` (src/x.ts → dist/x.js). */
function uebersetze(entry: string, outRoot: string, gesehen = new Set<string>()): void {
  if (gesehen.has(entry)) return;
  gesehen.add(entry);
  const quelle = readFileSync(entry, 'utf8');
  const js = ts.transpileModule(quelle, { compilerOptions: { module: ts.ModuleKind.ES2020, target: ts.ScriptTarget.ES2020 } });
  const ziel = join(outRoot, entry.slice(join(REPO, 'src').length + 1).replace(/\.ts$/, '.js'));
  mkdirSync(dirname(ziel), { recursive: true });
  writeFileSync(ziel, js.outputText);
  for (const m of quelle.matchAll(/from '(\.[^']+)\.js'/g)) uebersetze(resolve(dirname(entry), `${m[1]}.ts`), outRoot, gesehen);
}

describe('TEST-boot-stempel-prozess (CR-GC-1041): Stempel = Prozessstart, nicht Lock-Uebernahme', () => {
  let paket: string;
  beforeAll(() => {
    paket = mkdtempSync(join(tmpdir(), 'graphcode-bootstempel-'));
    writeFileSync(join(paket, 'package.json'), JSON.stringify({ name: 'bootstempel', version: '0.0.1', type: 'module' }));
    symlinkSync(join(REPO, 'node_modules'), join(paket, 'node_modules'));
    uebersetze(join(REPO, 'src/kernel/store-lock.ts'), join(paket, 'dist'));
    writeFileSync(
      join(paket, 'lauf.mjs'),
      `
import { writeFileSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const { StoreLock } = await import(process.argv[2] + '/dist/kernel/store-lock.js');
const geladen = Date.now();
await new Promise((r) => setTimeout(r, 1200));
const build = join(process.argv[2], 'dist', 'neu-gebaut.js');
writeFileSync(build, '// build nach dem Start');
const lock = new StoreLock({ lockPath: join(process.argv[2], 'owner.lock') });
lock.acquire();
writeFileSync(join(process.argv[2], 'kopie.json'), readFileSync(join(process.argv[2], 'owner.lock'), 'utf8'));
console.log(JSON.stringify({ geladen, buildMtimeMs: statSync(build).mtimeMs }));
lock.release();
`,
    );
  });
  afterAll(() => rmSync(paket, { recursive: true, force: true }));

  it('ein Build nach dem Prozessstart und vor der Lock-Uebernahme verschiebt den Stempel nicht', () => {
    const lauf = join(paket, 'lauf.mjs');
    const ausgabe = JSON.parse(execFileSync(process.execPath, [lauf, paket], { encoding: 'utf8' })) as { geladen: number; buildMtimeMs: number };
    const lock = JSON.parse(readFileSync(join(paket, 'kopie.json'), 'utf8')) as { startedAt: string; boot: { codeMtimeMs: number } };

    // Der Stempel ist aelter als der Build, der erst nach dem Laden entstand.
    expect(lock.boot.codeMtimeMs).toBeLessThan(ausgabe.buildMtimeMs);
    // startedAt ist der Prozessstart, nicht die Uebernahme 1,2 s spaeter.
    expect(Date.parse(lock.startedAt)).toBeLessThanOrEqual(ausgabe.geladen);
  });
});
