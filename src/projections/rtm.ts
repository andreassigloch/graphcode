/**
 * views/rtm.ts — Requirements Traceability Matrix (CR-GC-921, moved out of incose.ts).
 *
 * Jede REQ steht in genau einem Abschnitt. Die Ebene kommt nur aus `compose` (`reqEbene`), der
 * Erfueller aus `satisfy` steht als Spalte. Die Kopftabelle zaehlt je Ebene REQ, mit TEST und
 * bestanden; die Bezeichnungen kommen aus aspice.ts. Zeilen sortiert nach uid.
 *
 * @author andreas@siglochconsulting
 */
import type { Graph, GraphNode } from '@sigloch/graph-api-core';
import type { GraphcodeConfig } from '../kernel/config.js';
import { frameTexts, type FrameTexts } from './frame-texts.js';
import { generatedHeader } from './exporter.js';
import { REQ_EBENEN, ebeneLabel, type ReqEbene } from './aspice.js';
import { nodesOfType, nodeIndex, adjacency, reqEbene, testResult, ref, refList } from './helpers.js';

type Gruppe = ReqEbene | 'ohne-herkunft';
const EBENEN = Object.keys(REQ_EBENEN) as ReqEbene[];

/** Lage im Baum: 1 + Zahl der compose-Vorfahren desselben Typs (Wurzel = 1). */
function baumEbene(uid: string, type: string, idx: Map<string, GraphNode>, compose: { rev: Map<string, string[]> }): number {
  const vorfahren = new Set<string>();
  const stack = [uid];
  while (stack.length > 0) {
    for (const p of compose.rev.get(stack.pop()!) ?? []) {
      if (idx.get(p)?.type !== type || vorfahren.has(p) || p === uid) continue;
      vorfahren.add(p);
      stack.push(p);
    }
  }
  return 1 + vorfahren.size;
}

function erfuellerCell(
  idx: Map<string, GraphNode>,
  compose: { rev: Map<string, string[]> },
  satisfiers: string[],
  t: FrameTexts,
): string {
  if (satisfiers.length === 0) return '—';
  return satisfiers
    .map((s) => {
      const type = idx.get(s)?.type;
      if (type === 'FUNC' || type === 'MOD') return `${ref(s)} (${t.rtmLage(type, baumEbene(s, type, idx, compose))})`;
      if (type === 'FCHAIN' || type === 'SYS') return `${ref(s)} (${t.rtmLage(type, 1)})`;
      return ref(s);
    })
    .join(' · ');
}

export function renderRtm(graph: Graph, name: string, config: GraphcodeConfig): string {
  const t = frameTexts(config.frameTextLanguage);
  const lang = config.frameTextLanguage;
  const reqs = nodesOfType(graph, 'REQ');
  const idx = nodeIndex(graph);
  const verify = adjacency(graph, 'verify');
  const satisfy = adjacency(graph, 'satisfy');
  const allocate = adjacency(graph, 'allocate');
  const compose = adjacency(graph, 'compose');

  const groups = new Map<Gruppe, GraphNode[]>();
  for (const e of EBENEN) groups.set(e, []);
  groups.set('ohne-herkunft', []);
  for (const r of reqs) groups.get(reqEbene(r.uid, idx, compose))!.push(r);

  const mitTest = (r: GraphNode): boolean => (verify.rev.get(r.uid) ?? []).length > 0;
  const bestanden = (r: GraphNode): boolean => {
    const tests = verify.rev.get(r.uid) ?? [];
    return tests.length > 0 && tests.every((u) => { const n = idx.get(u); return n !== undefined && testResult(n) === 'passed'; });
  };
  const ucUnterSys = nodesOfType(graph, 'UC').filter((uc) => (compose.rev.get(uc.uid) ?? []).some((p) => idx.get(p)?.type === 'SYS')).length;

  const lines: string[] = [generatedHeader(name, 'Requirements Traceability Matrix (RTM)', t.rtmSubtitle(reqs.length))];
  lines.push(t.rtmHeadCols, '|---|---|---|---|---|---|---|');
  const row = (label: string, traeger: string, uc: string, rows: GraphNode[], pruefung: string): string =>
    `| ${label} | ${traeger} | ${uc} | ${rows.length} | ${rows.filter(mitTest).length} | ${rows.filter(bestanden).length} | ${pruefung} |`;
  for (const e of EBENEN) {
    lines.push(row(ebeneLabel(e, lang), REQ_EBENEN[e].traeger[lang], e === 'stakeholder' ? String(ucUnterSys) : '—', groups.get(e)!, REQ_EBENEN[e].pruefung));
  }
  lines.push(row(t.rtmUnassigned, t.rtmHeadNoOrigin, '—', groups.get('ohne-herkunft')!, '—'));
  lines.push(row(`**${t.rtmHeadSum}**`, '—', String(ucUnterSys), reqs, '—'), '', t.rtmHeadNote(ebeneLabel('stakeholder', lang)));

  let gaps = 0;
  const renderGroup = (heading: string, rows: GraphNode[]): void => {
    if (rows.length === 0) return;
    lines.push('', `### ${heading} — ${rows.length} REQ`, '', t.rtmCols, '|---|---|---|---|');
    for (const r of rows) {
      const tests = verify.rev.get(r.uid) ?? [];
      const satisfiers = satisfy.rev.get(r.uid) ?? [];
      const mods = new Set<string>();
      for (const s of satisfiers) for (const m of allocate.fwd.get(s) ?? []) mods.add(m);
      if (tests.length === 0) gaps += 1;
      lines.push(
        `| ${ref(r.uid)} | ${erfuellerCell(idx, compose, satisfiers, t)} | ${tests.length ? refList(tests) : '⚠ R-01 no verify'} | ${refList([...mods].sort((a, b) => a.localeCompare(b)))} |`,
      );
    }
  };
  for (const e of EBENEN) renderGroup(ebeneLabel(e, lang), groups.get(e)!);
  renderGroup(t.rtmUnassigned, groups.get('ohne-herkunft')!);

  lines.push('', t.rtmFooter(gaps), '');
  return lines.join('\n');
}
