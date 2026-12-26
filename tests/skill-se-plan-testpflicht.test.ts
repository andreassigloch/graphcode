/**
 * CR-GC-1191 — se-plan nennt die Testpflicht je CR: rot gesehen, prueft Verhalten, existiert vor der Bindung.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const plan = readFileSync(join(__dirname, '..', '.claude', 'commands', 'se-plan.md'), 'utf8');
const pflicht = plan.match(/\*\*Test duty:\*\*[^\n]*/)?.[0] ?? '';

describe('TEST-skill-se-plan-testpflicht (CR-GC-1191)', () => {
  it('der Skill hat einen Satz Testpflicht', () => {
    expect(pflicht).not.toBe('');
  });

  it('jede neue Testdatei wurde rot gesehen und prueft Verhalten', () => {
    expect(pflicht).toMatch(/every new test file of a CR was seen red, checks behaviour/);
  });

  it('die Testdatei existiert vor ihrer Bindung, das Gate lehnt sonst ab', () => {
    expect(pflicht).toMatch(/exists before the TEST binds it/);
    expect(pflicht).toMatch(/gate rejects/);
  });

  it('verweist auf die Skills fuer Test und Bau statt die Methode zu wiederholen', () => {
    expect(pflicht).toMatch(/`se-test`/);
    expect(pflicht).toMatch(/the build is `se-(bau)` point 6/);
  });
});
