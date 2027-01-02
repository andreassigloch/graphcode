/**
 * Ein abgelehnter Rueckruf nennt seinen Grund als RewindError (REQ-rewind-abweisung-meldung).
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { executeRewind, RewindError } from '../src/surface/rewind.js';

describe('abgelehnter Rueckruf', () => {
  let repo = '';
  afterEach(() => rmSync(repo, { recursive: true, force: true }));

  it('meldet einen unbekannten Git-Stand als RewindError mit Grund', async () => {
    repo = mkdtempSync(join(tmpdir(), 'gc-rewind-error-'));
    const fehler = await executeRewind({ repoRoot: repo, ref: 'gibt-es-nicht' }).then(
      () => null,
      (err: unknown) => err,
    );
    expect(fehler).toBeInstanceOf(RewindError);
    expect((fehler as RewindError).message).toBe('unknown git ref "gibt-es-nicht" — nothing was changed.');
  });
});
