/**
 * CR-GC-1256 — die Zaehlung der Aussenzugriffe: sie findet die bekannten Stellen und meldet eine neue.
 *
 * @author andreas@siglochconsulting
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { quelldateien, zaehleAussenzugriffe } from '../scripts/aussenzugriffe.mjs';

interface Fund { datei: string; funktion: string[]; klasse: string; mittel: string; ziel: string }
const wurzel = join(import.meta.dirname, '..');
const zaehle = (quelle: string, datei = 'x.ts'): Fund[] => zaehleAussenzugriffe(quelle, datei).funde;
const bestand = (): Fund[] =>
  (quelldateien(wurzel) as string[]).flatMap((d) => zaehle(readFileSync(join(wurzel, d), 'utf8'), d));
const stellen = (funde: Fund[], klasse: string): string[] =>
  [...new Set(funde.filter((f) => f.klasse === klasse).map((f) => `${f.datei}:${f.funktion.join('>')}`))].sort();

describe('Zaehlung der Aussenzugriffe', () => {
  it('nennt im Bestand jeden Prozessstart und jede Netzstelle je Funktion', () => {
    const funde = bestand();
    expect(stellen(funde, 'prozessstart')).toEqual([
      'src/projections/git.ts:rufeGit',
      'src/surface/gve.ts:spawnViewer',
      'src/surface/init-verb.ts:defaultRun',
      'src/surface/render-verb.ts:rufeWandler',
      'src/surface/tool-context.ts:resolveOwnerPid>frage',
      'src/surface/upgrade.ts:defaultRun',
      'src/surface/vertragstest-verb.ts:executeVertragstest',
    ]);
    expect(stellen(funde, 'netz')).toEqual([
      'src/surface/gve.ts:probeViewer',
      'src/surface/host-shim.ts:startHostSocket',
      'src/surface/host.ts:HostBridge>start',
      'src/surface/status.ts:readDashboardStatus',
    ]);
  });

  it('nennt jeden Umgebungswert mit Namen', () => {
    const namen = bestand()
      .filter((f) => f.klasse === 'umgebung' && (f.mittel === 'process.env' || /^os\.(homedir|tmpdir)$/.test(f.mittel)))
      .map((f) => (f.mittel === 'process.env' ? f.ziel : f.mittel));
    expect([...new Set(namen)].sort()).toEqual(
      ['*', 'CI', 'GRAPHCODE_GVE_BIN', 'GRAPHCODE_HOST_PORT', 'GRAPHCODE_NO_GVE', 'PATH', 'VITEST', 'os.homedir', 'os.tmpdir'],
    );
  });

  it('meldet eine in eine Quelldatei eingebaute neue Stelle', () => {
    const datei = 'src/projections/git.ts';
    const vorher = readFileSync(join(wurzel, datei), 'utf8');
    const nachher = `${vorher}\nimport { execSync } from 'node:child_process';\nexport function neu() { return execSync('svn info', { env: { T: process.env.TOKEN } }); }\n`;
    const neu = zaehle(nachher, datei).filter((f) => f.funktion.includes('neu'));
    expect(neu.map((f) => [f.klasse, f.ziel])).toEqual([
      ['prozessstart', 'svn info'],
      ['umgebung', 'TOKEN'],
    ]);
  });

  it.each([
    ['umbenannter Import', "import { execFileSync as los } from 'node:child_process'; export function f() { los('git'); }"],
    ['Namensraum', "import * as cp from 'child_process'; export function f() { cp.spawnSync('git'); }"],
    ['weitergereichter Verweis', "import { execFileSync } from 'node:child_process'; export function f() { const run = execFileSync; run('git'); }"],
    ['Standardwert', "import { spawnSync } from 'node:child_process'; export function f(run = spawnSync) { run('git'); }"],
    ['dynamischer Import', "export async function f() { const { spawn } = await import('node:child_process'); spawn('git'); }"],
    ['require', "const { execSync } = require('child_process'); export function f() { execSync('git'); }"],
  ])('sieht den Prozessstart: %s', (_fall, quelle) => {
    expect(zaehle(quelle).some((f) => f.klasse === 'prozessstart' && f.funktion.includes('f'))).toBe(true);
  });

  it.each([
    ["export const f = () => globalThis.fetch('u');", 'netz'],
    ['export const f = (env = process.env) => env.HOME;', 'umgebung'],
    ['export const f = () => Date.now();', 'uhr'],
    ['export const f = () => Math.random();', 'zufall'],
    ['export const f = () => process.kill(1, 0);', 'signal'],
    ["import { readFileSync } from 'node:fs'; export const f = () => readFileSync('a');", 'datei'],
    ['export const f = (p: string) => import(p);', 'unklar'],
  ])('ordnet %s der Klasse %s zu', (quelle, klasse) => {
    expect(zaehle(quelle).map((f) => f.klasse)).toContain(klasse);
  });

  it('zaehlt weder Typen noch gleichnamige Eigenschaften', () => {
    expect(zaehle("import type { ChildProcess } from 'node:child_process'; export const f = (a: { fetch: number }) => a.fetch;")).toEqual([]);
  });
});
