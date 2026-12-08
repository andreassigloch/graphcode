/**
 * TEST-rtm-ebene (CR-GC-921) — verifies REQ-rtm-ebene-aus-compose: die RTM zeigt jede REQ in genau
 * einem Abschnitt; die Ebene kommt nur aus compose, die Spalte „erfüllt von“ nennt den Erfüller,
 * die Kopftabelle zählt je Ebene REQ, mit TEST und bestanden, REQ ohne Herkunft stehen im eigenen
 * Abschnitt mit Zahl.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Graph, GraphNode, GraphEdge } from '@sigloch/graph-api-core';
import { renderRtm } from '../src/projections/rtm.js';
import { REQ_EBENEN, ebeneLabel } from '../src/projections/aspice.js';
import { DEFAULT_CONFIG } from '../src/kernel/config.js';

const node = (uid: string, type: string, attributes: Record<string, unknown> = {}): GraphNode => ({
  uid, type, name: uid, description: `${uid} beschreibt etwas.`, attributes,
});
const edge = (sourceId: string, edgeType: string, targetId: string): GraphEdge => ({
  sourceId, targetId, edgeType, attributes: {},
});

interface Parsed {
  head: Map<string, string[]>; // Zeilenlabel -> Zellen der Kopftabelle
  sections: Map<string, string[][]>; // Abschnittslabel -> Zeilen (Zellen)
  headings: Map<string, number>; // Abschnittslabel -> Zahl in der Überschrift
}

const cells = (line: string): string[] => line.split('|').slice(1, -1).map((c) => c.trim());

function parse(md: string): Parsed {
  const head = new Map<string, string[]>();
  const sections = new Map<string, string[][]>();
  const headings = new Map<string, number>();
  let current: string | undefined;
  let inHead = false;
  for (const line of md.split('\n')) {
    if (line.startsWith('| Anforderungsebene')) { inHead = true; continue; }
    const h = /^### (.+) — (\d+) REQ$/.exec(line);
    if (h) { current = h[1]; inHead = false; sections.set(current, []); headings.set(current, Number(h[2])); continue; }
    if (!line.startsWith('|')) { if (line.trim() === '') inHead = false; continue; }
    if (line.startsWith('|---')) continue;
    const c = cells(line);
    if (inHead) head.set(c[0].replace(/\*/g, ''), c);
    else if (current && c[0].startsWith('`REQ-')) sections.get(current)!.push(c);
  }
  return { head, sections, headings };
}

const OHNE = 'ohne Herkunft';
const SUMME = 'Summe';

describe('TEST-rtm-ebene (CR-GC-921): Ebene nur aus compose', () => {
  it('stellt jede REQ der Fixture in genau den erwarteten Abschnitt', () => {
    const g: Graph = {
      nodes: [
        node('SYS-x', 'SYS'), node('UC-x', 'UC'), node('UC-y', 'UC'), node('MS-x', 'MS'),
        node('REQ-unter-sys', 'REQ'), node('REQ-unter-uc', 'REQ'), node('REQ-unter-beiden', 'REQ'),
        node('REQ-kette-ok', 'REQ'), node('REQ-kette-ohne', 'REQ'), node('REQ-kette-ohne-top', 'REQ'),
        node('REQ-nur-ms', 'REQ'), node('REQ-ohne-compose', 'REQ'),
        node('FUNC-a', 'FUNC'), node('FUNC-b', 'FUNC'), node('MOD-a', 'MOD'),
        node('TEST-ok', 'TEST', { testRefs: [{ file: 'tests/x.test.ts', tool: 'vitest', result: 'passed' }] }),
        node('TEST-rot', 'TEST', { testRefs: [{ file: 'tests/y.test.ts', tool: 'vitest', result: 'failed' }] }),
      ],
      edges: [
        edge('SYS-x', 'compose', 'REQ-unter-sys'), edge('UC-x', 'compose', 'REQ-unter-uc'),
        edge('SYS-x', 'compose', 'REQ-unter-beiden'), edge('UC-y', 'compose', 'REQ-unter-beiden'),
        edge('SYS-x', 'compose', 'UC-x'),
        edge('REQ-unter-uc', 'compose', 'REQ-kette-ok'),
        edge('REQ-kette-ohne-top', 'compose', 'REQ-kette-ohne'),
        edge('MS-x', 'compose', 'REQ-nur-ms'),
        // satisfy bestimmt die Ebene nicht: REQ-ohne-compose bleibt ohne Herkunft
        edge('FUNC-a', 'satisfy', 'REQ-ohne-compose'), edge('FUNC-a', 'compose', 'FUNC-b'),
        edge('FUNC-b', 'satisfy', 'REQ-unter-sys'), edge('MOD-a', 'satisfy', 'REQ-unter-uc'),
        edge('TEST-ok', 'verify', 'REQ-unter-sys'), edge('TEST-ok', 'verify', 'REQ-unter-uc'),
        edge('TEST-rot', 'verify', 'REQ-kette-ok'), edge('TEST-ok', 'verify', 'REQ-kette-ok'),
      ],
    };
    const md = renderRtm(g, 'x', DEFAULT_CONFIG);
    const p = parse(md);
    const uids = (label: string): string[] => (p.sections.get(label) ?? []).map((c) => c[0].replace(/`/g, ''));

    expect(uids(ebeneLabel('stakeholder', 'de'))).toEqual(['REQ-unter-beiden', 'REQ-unter-sys']);
    expect(uids(ebeneLabel('system', 'de'))).toEqual(['REQ-unter-uc']);
    expect(uids(ebeneLabel('software', 'de'))).toEqual(['REQ-kette-ok']);
    expect(uids(OHNE)).toEqual(['REQ-kette-ohne', 'REQ-kette-ohne-top', 'REQ-nur-ms', 'REQ-ohne-compose']);
    expect(p.sections.has(ebeneLabel('hardware', 'de'))).toBe(false);

    // Kopftabelle: HWE.1 steht da, mit 0; alle Zeilen in fester Reihenfolge
    const hw = p.head.get(ebeneLabel('hardware', 'de'))!;
    expect(hw[3]).toBe('0');
    expect(hw[1]).toBe(REQ_EBENEN.hardware.traeger.de);
    expect([...p.head.keys()]).toEqual([
      ...(Object.keys(REQ_EBENEN) as (keyof typeof REQ_EBENEN)[]).map((e) => ebeneLabel(e, 'de')), OHNE, SUMME,
    ]);
    // [Label, Träger, UC, REQ, mit TEST, bestanden, Prüfung]
    expect(p.head.get(ebeneLabel('stakeholder', 'de'))!.slice(2, 6)).toEqual(['1', '2', '1', '1']);
    expect(p.head.get(ebeneLabel('software', 'de'))!.slice(3, 6)).toEqual(['1', '1', '0']); // ein roter TEST
    expect(p.head.get(SUMME)![3]).toBe('8');

    // Erfüller als Spalte mit Lage im Baum
    const row = p.sections.get(ebeneLabel('stakeholder', 'de'))!.find((c) => c[0] === '`REQ-unter-sys`')!;
    expect(row[1]).toBe('`FUNC-b` (Funktionsbaum Ebene 2)');
    expect(p.sections.get(ebeneLabel('system', 'de'))![0][1]).toBe('`MOD-a` (Modulbaum Ebene 1)');
    expect(p.sections.get(OHNE)!.find((c) => c[0] === '`REQ-ohne-compose`')![1]).toBe('`FUNC-a` (Funktionsbaum Ebene 1)');
    expect(p.sections.get(OHNE)!.find((c) => c[0] === '`REQ-nur-ms`')![1]).toBe('—');
  });

  it('der echte Snapshot: jede REQ in genau einem Abschnitt, Kopftabelle = Abschnitte', () => {
    const raw = JSON.parse(readFileSync(join(__dirname, '..', 'docs/graph/graphcode.graph.json'), 'utf8')) as {
      elements: Array<Record<string, unknown>>;
      traces: Array<Record<string, string>>;
    };
    const graph: Graph = {
      nodes: raw.elements.map((e) => node(e.id as string, e.type as string, (e.attributes as Record<string, unknown>) ?? {})),
      edges: raw.traces.map((tr) => edge(tr.source, tr.type, tr.target)),
    };
    const reqUids = graph.nodes.filter((n) => n.type === 'REQ').map((n) => n.uid);
    expect(reqUids.length).toBeGreaterThan(0);

    const md = renderRtm(graph, 'graphcode', DEFAULT_CONFIG);
    const p = parse(md);

    const all = [...p.sections.values()].flat().map((c) => c[0].replace(/`/g, ''));
    expect(all.length).toBe(reqUids.length);
    expect(new Set(all).size).toBe(reqUids.length);
    expect([...all].sort()).toEqual([...reqUids].sort());

    let summeReq = 0;
    for (const [label, cs] of p.head) {
      if (label === SUMME) continue;
      const rows = p.sections.get(label) ?? [];
      expect(Number(cs[3]), `REQ ${label}`).toBe(rows.length);
      expect(p.headings.get(label) ?? 0, `Überschrift ${label}`).toBe(rows.length);
      expect(Number(cs[4]), `mit TEST ${label}`).toBe(rows.filter((r) => !r[2].includes('⚠ R-01')).length);
      expect(Number(cs[5])).toBeLessThanOrEqual(Number(cs[4]));
      summeReq += Number(cs[3]);
    }
    expect(Number(p.head.get(SUMME)![3])).toBe(reqUids.length);
    expect(summeReq).toBe(reqUids.length);
    expect(p.head.get(ebeneLabel('hardware', 'de'))![3]).toBe('0');
  });
});
