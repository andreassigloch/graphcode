#!/usr/bin/env node
// test-selection-audit — misst, ob der Graph sagen kann, welche Tests laufen müssen
// (CR-GC-381, Instrument zu SPIKE-GC-selective-tests).
//
// Liest den COMMITTETEN Snapshot (`docs/graph/*.graph.json`), nie den Kuzu-Store: der
// MCP-Server besitzt das einzige Handle (REQ-single-kuzu-owner). Die Traversal-Semantik
// kommt aus derselben Funktion, die `graph_tests` benutzt — kein zweiter Pfad.
//
// Logik liegt in `src/projections/test-selection-audit.ts` (gebaut nach dist/, unit-getestet in
// `tests/test-selection.audit.test.ts`); dieser Runner ist dünn und setzt einen aktuellen
// Build voraus (`npm run build`).
//
// Usage: node scripts/test-selection-audit.mjs [--commits 60] [--json]
// @author andreas@siglochconsulting
import { execFileSync } from 'node:child_process';
import { pruefeTestauswahl, renderAudit } from '../dist/projections/test-selection-audit.js';

const repoRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const commitFlag = process.argv.indexOf('--commits');
const commits = commitFlag > -1 ? Number(process.argv[commitFlag + 1]) : 60;

const bericht = pruefeTestauswahl({ repoRoot, commits });
if (process.argv.includes('--json')) {
  const { selected, coupled, hit, ratio } = bericht.reichweite;
  console.log(JSON.stringify({ coverage: bericht.coverage, recall: { selected, coupled, hit, ratio }, potential: { ...bericht.potential, perCommit: undefined } }, null, 2));
} else {
  console.log(renderAudit(bericht));
}
