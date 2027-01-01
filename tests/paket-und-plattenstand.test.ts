/** Paketstand, Plattenstand und vermerkter Viewer: je eine Auskunft (CR-GC-1236). */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { paketStand } from '../src/kernel/package-version.js';
import { judgeBootDrift } from '../src/surface/status.js';
import { rememberViewer, rememberedViewerPid } from '../src/surface/gve-sessions.js';

let dir: string;
beforeEach(() => {
  dir = realpathSync(mkdtempSync(join(tmpdir(), 'paketstand-')));
  mkdirSync(join(dir, 'dist', 'kernel'), { recursive: true });
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const paket = (inhalt: unknown): void => writeFileSync(join(dir, 'package.json'), JSON.stringify(inhalt));

describe('paketStand', () => {
  it('nennt Wurzel und Version der nächsten package.json oberhalb der Datei', () => {
    paket({ name: 'x', version: '3.4.5' });
    expect(paketStand(join(dir, 'dist', 'kernel', 'a.js'))).toEqual({ wurzel: dir, version: '3.4.5' });
  });

  it('bricht ab, wenn die package.json keine brauchbare Version trägt', () => {
    for (const version of [undefined, '', 7]) {
      paket({ name: 'x', version });
      expect(() => paketStand(join(dir, 'dist', 'a.js'))).toThrow(/no usable "version"/);
    }
  });
});

describe('judgeBootDrift liest die Platte selbst', () => {
  it('nennt einen Build und einen contracts-Tausch nach dem Boot', () => {
    const datei = join(dir, 'dist', 'kernel', 'a.js');
    writeFileSync(datei, '');
    utimesSync(datei, 2_000_000_000, 2_000_000_000);
    const contracts = join(dir, 'node_modules', '@sigloch', 'contracts');
    mkdirSync(contracts, { recursive: true });
    writeFileSync(join(contracts, 'package.json'), JSON.stringify({ version: '9.8.7' }));
    const boot = { codeRoot: join(dir, 'dist'), codeMtimeMs: 2_000_000_000_000, contracts: '9.8.7' };
    expect(judgeBootDrift({ boot })).toBeNull();
    expect(judgeBootDrift({ boot: { ...boot, codeMtimeMs: 1_000 } })).toMatch(/nach dem Boot/);
    expect(judgeBootDrift({ boot: { ...boot, contracts: '9.8.6' } })).toMatch(/9\.8\.6 beim Boot, 9\.8\.7/);
  });

  it('urteilt nicht über eine unlesbare Code-Wurzel', () => {
    const boot = { codeRoot: join(dir, 'fehlt', 'dist'), codeMtimeMs: 1_000, contracts: '9.8.7' };
    expect(judgeBootDrift({ boot })).toBeNull();
  });
});

describe('rememberedViewerPid', () => {
  it('gibt die vermerkte PID zurück und null bei fehlendem oder unbrauchbarem Vermerk', () => {
    expect(rememberedViewerPid(dir)).toBeNull();
    rememberViewer({ repoRoot: dir, pid: 4711 });
    expect(rememberedViewerPid(dir)).toBe(4711);
    rememberViewer({ repoRoot: dir, pid: 0 });
    expect(rememberedViewerPid(dir)).toBeNull();
  });
});
