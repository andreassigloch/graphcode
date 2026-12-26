/**
 * TEST-lockfile-sync (CR-GC-399) — `package.json` und `package-lock.json` driften
 * nicht auseinander.
 *
 * WARUM DIESER TEST EXISTIERT. Die CI-Historie zeigt drei Fehlerklassen; zwei davon
 * fängt die lokale Suite bereits (`tests/distribution.test.ts` installiert real aus
 * der Registry und sah sowohl die unpublizierte Version als auch die Self-Dependency),
 * eine nicht:
 *
 *   npm error `npm ci` can only install packages when your package.json and
 *   package-lock.json ... are in sync.
 *   npm error Invalid: lock file's @sigloch/graph-api-core@4.0.0 does not satisfy
 *   @sigloch/graph-api-core@5.0.0
 *
 * Lokal ist das unsichtbar: `npm install` hat den Zustand längst aufgelöst, und
 * `npm test` benutzt den vorhandenen `node_modules`-Baum. Nur der CLEAN-MACHINE-Lauf
 * (`npm ci` auf frischem Checkout) sieht es — nach dem Push, per Mail.
 *
 * WAS GEPRÜFT WIRD. Die Invariante, die `npm ci` als ERSTE prüft: der
 * Dependency-Spiegel in `packages[""]` des Locks ist zeichengleich mit den
 * Dependencies der `package.json`. `npm install` schreibt ihn aus der `package.json`;
 * wer die `package.json` von Hand ändert (Version anheben, Dependency ergänzen) ohne
 * neu zu installieren, hinterlässt genau diese Differenz.
 *
 * Die Regel steht EINMAL, in `scripts/lock-pruefung.mjs` (CR-GC-1197); dieser Test ruft sie von dort. Die aufgelöste
 * Version gegen die Range prüft nur der pre-commit-Hook (er fragt dafür das Register); dieser Test bleibt offline,
 * weil ein Floor vor dem Publish des Produzenten ihn bis dahin rot ließe (FAQ peer-floor-wann).
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lockDifferenz } from '../scripts/lock-pruefung.mjs';

const REPO_ROOT = join(__dirname, '..');
const read = (f: string): any => JSON.parse(readFileSync(join(REPO_ROOT, f), 'utf8'));

const pkg = read('package.json');
const lock = read('package-lock.json');
const lockRoot = lock.packages?.[''] ?? {};

describe('TEST-lockfile-sync: der Clean-Machine-Lauf scheitert nicht am Lock (CR-GC-399)', () => {
  it('das Lock beschreibt dieses Paket', () => {
    expect(lock.lockfileVersion).toBeGreaterThanOrEqual(2);
    expect(lockRoot.name).toBe(pkg.name);
    expect(lockRoot.version).toBe(pkg.version);
  });

  it('der Spiegel der Abhaengigkeiten im Lock ist zeichengleich mit package.json (Regel: scripts/lock-pruefung.mjs)', () => {
    const drift = lockDifferenz(pkg, lock);
    expect(
      drift,
      `package.json und package-lock.json sind auseinander — \`npm ci\` bricht auf einer ` +
        `frischen Maschine mit EUSAGE ab, lokal merkt man nichts. Fix: \`npm install\` ` +
        `laufen lassen und das Lock mitcommitten.\n  ${drift.join('\n  ')}`,
    ).toEqual([]);
  });

  it('jede deklarierte Dependency ist im Lock auch wirklich aufgelöst', () => {
    const declared = Object.keys({ ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) });
    const unresolved = declared.filter((name) => !lock.packages?.[`node_modules/${name}`]);
    expect(
      unresolved,
      `Diese Dependencies stehen in package.json, aber das Lock kennt keinen aufgelösten ` +
        `Eintrag dafür:\n  ${unresolved.join('\n  ')}`,
    ).toEqual([]);
  });
});
