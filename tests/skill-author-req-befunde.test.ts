/**
 * CR-GC-1200 — se:author-req liest vor dem Zug die Orte, an denen RD-07, RD-04 und VR-01 entstehen.
 * Der Test pinnt die drei Punkte und prüft die Regel-IDs gegen den Katalog (Positivkontrolle: eine erfundene ID fällt auf).
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ALL_RULE_DEFS } from '@sigloch/contracts/se';

const text = readFileSync(join(__dirname, '..', '.claude', 'commands', 'se', 'author-req.md'), 'utf8');
const abschnitt = text.slice(text.indexOf('**Read three places'), text.indexOf('For each new requirement, emit ONE'));
const ids = new Set(ALL_RULE_DEFS.map((r: { id: string }) => r.id));

describe('se:author-req: Befunde RD-07, RD-04, VR-01 (CR-GC-1200)', () => {
  it('der Abschnitt nennt die drei Regeln, und jede ist im Katalog', () => {
    expect(abschnitt.length).toBeGreaterThan(500);
    for (const id of ['RD-07', 'RD-04', 'VR-01']) {
      expect(abschnitt).toContain(id);
      expect(ids.has(id)).toBe(true);
    }
    expect(ids.has('RD-99')).toBe(false);
  });
  it('RD-07: Elternanforderung zuerst, Kind trägt das satisfy', () => {
    expect(abschnitt).toMatch(/REQ-<parent> -compose-> REQ-<child>/);
  });
  it('RD-04: der Zug macht die Ebene schmaler, keine Zahl im Skill', () => {
    expect(abschnitt).toMatch(/narrower, not wider/);
    expect(abschnitt).not.toMatch(/\b(?:9|nine|ten|10)\b/i);
  });
  it('VR-01: ein Ergebnis kommt nur aus einem Lauf über graph_test_ingest', () => {
    expect(abschnitt).toMatch(/graph_test_ingest/);
    expect(abschnitt).toMatch(/only from a run/);
  });
});
