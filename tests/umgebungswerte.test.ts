/**
 * CR-GC-1256 — Umgebungswerte, die sonst kein Test setzt.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openMeasured } from '../src/surface/measured.js';

const vorher = process.env.TMPDIR;
let ablage: string | undefined;
afterEach(() => {
  if (vorher === undefined) delete process.env.TMPDIR;
  else process.env.TMPDIR = vorher;
  if (ablage) rmSync(ablage, { recursive: true, force: true });
});

describe('TMPDIR', () => {
  it('das Wegwerf-Verzeichnis des Messaufbaus liegt darunter und ist nach close weg', async () => {
    ablage = mkdtempSync(join(tmpdir(), 'gc-ablage-'));
    process.env.TMPDIR = ablage;
    const m = await openMeasured({ systemId: 'gc-umgebung' });
    expect(readdirSync(ablage).filter((n) => n.startsWith('measured-'))).toHaveLength(1);
    await m.close();
    expect(readdirSync(ablage).filter((n) => n.startsWith('measured-'))).toHaveLength(0);
  });
});
