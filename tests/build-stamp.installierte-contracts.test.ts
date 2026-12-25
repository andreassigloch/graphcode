/**
 * CR-GC-1179 — `installierteContracts(paketWurzel)`: die Version von `@sigloch/contracts`, die ein Boot
 * JETZT von der Platte lädt — aus `node_modules` neben der Paketwurzel gelesen, nicht per Import.
 *
 * Echte Paketbäume im Wegwerf-Verzeichnis, je Fall eine eigene Wurzel mit eigener Version.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { installierteContracts, InstallierteContractsAntwortSchema } from '../src/kernel/build-stamp.js';
import { packageRootDir } from '../src/kernel/package-version.js';

describe('installierteContracts', () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'graphcode-contracts-'));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  /** Legt unter `wurzel` ein installiertes contracts-Paket mit dem gegebenen Inhalt der package.json an. */
  function installiere(wurzel: string, packageJson: string): void {
    const ziel = join(wurzel, 'node_modules', '@sigloch', 'contracts');
    mkdirSync(ziel, { recursive: true });
    writeFileSync(join(ziel, 'package.json'), packageJson);
  }

  it('nennt die Version der installierten Datei — je Wurzel ihre eigene', () => {
    const a = join(dir, 'a');
    const b = join(dir, 'b');
    installiere(a, JSON.stringify({ name: '@sigloch/contracts', version: '9.8.7' }));
    installiere(b, JSON.stringify({ name: '@sigloch/contracts', version: '10.0.1' }));
    expect(installierteContracts(a)).toBe('9.8.7');
    expect(installierteContracts(b)).toBe('10.0.1');
    expect(InstallierteContractsAntwortSchema.safeParse(installierteContracts(a)).success).toBe(true);
  });

  it('nennt keine Version, wenn contracts nicht installiert ist', () => {
    expect(installierteContracts(join(dir, 'leer'))).toBeUndefined();
  });

  it('nennt keine Version für eine kaputte package.json oder eine ohne brauchbare Nummer', () => {
    const kaputt = join(dir, 'kaputt');
    installiere(kaputt, '{ das ist kein json');
    expect(installierteContracts(kaputt)).toBeUndefined();

    const ohne = join(dir, 'ohne');
    installiere(ohne, JSON.stringify({ name: '@sigloch/contracts' }));
    expect(installierteContracts(ohne)).toBeUndefined();

    const zahl = join(dir, 'zahl');
    installiere(zahl, JSON.stringify({ version: 9 }));
    expect(installierteContracts(zahl)).toBeUndefined();

    const leer = join(dir, 'leerer-text');
    installiere(leer, JSON.stringify({ version: '' }));
    expect(installierteContracts(leer)).toBeUndefined();
  });

  it('liest ohne Angabe neben der Paketwurzel des laufenden Prozesses (Abgleich mit der Platte)', () => {
    const pfad = join(packageRootDir(), 'node_modules', '@sigloch', 'contracts', 'package.json');
    const auf = (JSON.parse(readFileSync(pfad, 'utf8')) as { version: string }).version;
    expect(installierteContracts()).toBe(auf);
  });
});
