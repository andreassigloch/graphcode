/**
 * TEST-testuebersicht-folgt-rtm (CR-GC-1114) — verifies REQ-testuebersicht-folgt-rtm: die Testuebersicht
 * ordnet den Test einer REQ nach derselben Anforderungsebene wie die RTM ein (REQ direkt unter SYS als
 * Validation, unter einem UC als System, unter einer REQ als abgeleitete Anforderung); die Zuordnung
 * steht nur in der Tabelle in aspice.ts.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Graph, GraphNode, GraphEdge } from '@sigloch/graph-api-core';
import { renderTestConcept } from '../src/projections/incose.js';
import { renderRtm } from '../src/projections/rtm.js';
import { REQ_EBENEN, VERIFIKATIONSSTUFEN, ebeneLabel } from '../src/projections/aspice.js';
import { DEFAULT_CONFIG } from '../src/kernel/config.js';

const node = (uid: string, type: string, attributes: Record<string, unknown> = {}): GraphNode => ({
  uid, type, name: uid, description: `${uid} beschreibt etwas.`, attributes,
});
const edge = (sourceId: string, edgeType: string, targetId: string): GraphEdge => ({
  sourceId, targetId, edgeType, attributes: {},
});
const cells = (line: string): string[] => line.split('|').slice(1, -1).map((c) => c.trim());

/** Zellen der Tabellenzeile, deren erste Zelle `level` heisst. */
function row(md: string, level: string): string[] {
  const line = md.split('\n').find((l) => l.startsWith(`| ${level} |`));
  if (!line) throw new Error(`Zeile ${level} fehlt`);
  return cells(line);
}
/** Die Zahl in „REQ (m)". */
function reqZahl(element: string): number {
  const m = /REQ \((\d+)\)/.exec(element);
  if (!m) throw new Error(`keine REQ-Zahl in: ${element}`);
  return Number(m[1]);
}

describe('TEST-testuebersicht-folgt-rtm (CR-GC-1114): Testuebersicht folgt der Zuordnung der RTM', () => {
  it('REQ unter SYS, unter UC, unter REQ, ohne Herkunft: je Test in der Zeile seiner Ebene', () => {
    const g: Graph = {
      nodes: [
        node('SYS-x', 'SYS'), node('UC-x', 'UC'),
        node('REQ-sys', 'REQ'), node('REQ-uc', 'REQ'), node('REQ-sub', 'REQ'), node('REQ-lose', 'REQ'),
        node('TEST-sys', 'TEST'), node('TEST-uc', 'TEST'), node('TEST-sub', 'TEST'), node('TEST-lose', 'TEST'),
      ],
      edges: [
        edge('SYS-x', 'compose', 'REQ-sys'), edge('SYS-x', 'compose', 'UC-x'), edge('UC-x', 'compose', 'REQ-uc'),
        edge('REQ-uc', 'compose', 'REQ-sub'),
        edge('TEST-sys', 'verify', 'REQ-sys'), edge('TEST-uc', 'verify', 'REQ-uc'),
        edge('TEST-sub', 'verify', 'REQ-sub'), edge('TEST-lose', 'verify', 'REQ-lose'),
      ],
    };
    const md = renderTestConcept(g, 'x', { ...DEFAULT_CONFIG, frameTextLanguage: 'en' });
    // [Level, Element, Verification, Tests, Coverage, Verdict]
    const val = row(md, 'Validation');
    expect(val[1]).toBe(`${REQ_EBENEN.stakeholder.prozess} · UC (1) · REQ (1)`);
    expect(val.slice(3)).toEqual(['1', '1 / 1 stakeholder requirements verified', '✓']);
    const sys = row(md, 'System');
    expect(sys[1]).toBe('REQ (1)');
    expect(sys.slice(3)).toEqual(['1', '1 / 1 system requirements · 1 / 1 use cases', '✓']);
    const abg = row(md, 'Derived requirement');
    expect(abg[1]).toBe('REQ (1)');
    expect(abg.slice(3)).toEqual(['1', '1 / 1 derived requirements', '✓']);
    // die REQ ohne Herkunft zaehlt in keiner der drei Zeilen; ihr Test hat keine Lage
    expect(row(md, '(no position)')[3]).toBe('1');
    expect(md).not.toContain('| Use-case |');
  });

  it('ein REQ ohne Test steht als Luecke in der Zeile seiner Ebene', () => {
    const g: Graph = {
      nodes: [node('SYS-x', 'SYS'), node('REQ-a', 'REQ'), node('REQ-b', 'REQ'), node('TEST-a', 'TEST')],
      edges: [edge('SYS-x', 'compose', 'REQ-a'), edge('SYS-x', 'compose', 'REQ-b'), edge('TEST-a', 'verify', 'REQ-a')],
    };
    const md = renderTestConcept(g, 'x', DEFAULT_CONFIG);
    expect(row(md, 'Validation').slice(3)).toEqual(['1', '1 / 2 stakeholder requirements verified', '⚠ 1 without a test']);
    expect(row(md, 'System').slice(3)[0]).toBe('0');
    expect(row(md, 'System')[5]).toBe('—');
  });

  it('der echte Snapshot: die REQ-Zahl je Zeile gleicht der REQ-Zahl der RTM', () => {
    const raw = JSON.parse(readFileSync(join(__dirname, '..', 'docs/graph/graphcode.graph.json'), 'utf8')) as {
      elements: Array<Record<string, unknown>>;
      traces: Array<Record<string, string>>;
    };
    const graph: Graph = {
      nodes: raw.elements.map((e) => node(e.id as string, e.type as string, (e.attributes as Record<string, unknown>) ?? {})),
      edges: raw.traces.map((tr) => edge(tr.source, tr.type, tr.target)),
    };
    const rtm = renderRtm(graph, 'graphcode', DEFAULT_CONFIG);
    // Kopftabelle der RTM: [Label, Traeger, UC, REQ, mit TEST, bestanden, Pruefung]
    const rtmReq = (ebene: keyof typeof REQ_EBENEN): number => {
      const line = rtm.split('\n').find((l) => l.startsWith('|') && l.replace(/\*/g, '').startsWith(`| ${ebeneLabel(ebene, 'de')} |`));
      if (!line) throw new Error(`RTM-Zeile ${ebene} fehlt`);
      return Number(cells(line)[3]);
    };
    const md = renderTestConcept(graph, 'graphcode', { ...DEFAULT_CONFIG, frameTextLanguage: 'de' });
    expect(reqZahl(row(md, 'Validation')[1])).toBe(rtmReq('stakeholder'));
    expect(reqZahl(row(md, 'System')[1])).toBe(rtmReq('system'));
    expect(reqZahl(row(md, 'Derived requirement')[1])).toBe(rtmReq('software') + rtmReq('hardware'));
    expect(rtmReq('stakeholder') + rtmReq('system') + rtmReq('software')).toBeGreaterThan(0);
  });

  it('jede Pruefung einer Anforderungsebene steht in den Prozessen ihrer Stufe', () => {
    for (const e of Object.values(REQ_EBENEN)) {
      expect(VERIFIKATIONSSTUFEN[e.stufe].prozesse as readonly string[]).toContain(e.pruefung);
    }
  });
});
