/** CR-GC-1259 — der Boot-Stempel ist der Stand des Prozessstarts. */
import { describe, it, expect } from 'vitest';
import { fileURLToPath } from 'node:url';
import { bootStempel } from '../src/kernel/build-stamp.js';

describe('TEST-boot-stempel: bootStempel (CR-GC-1259)', () => {
  it('nennt bei jeder Nachfrage denselben, beim Laden genommenen Stand', () => {
    const erster = bootStempel();
    expect(bootStempel()).toBe(erster);
    expect(erster.codeRoot).toBe(fileURLToPath(new URL('../src', import.meta.url)));
    expect(erster.codeMtimeMs).toBeGreaterThan(0);
    expect(erster.codeMtimeMs).toBeLessThanOrEqual(Date.now());
  });
});
