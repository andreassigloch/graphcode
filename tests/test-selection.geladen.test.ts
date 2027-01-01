/**
 * TEST-selection-measured-loads (CR-GC-1040) — die Testauswahl folgt dem, was eine Testdatei
 * beim Lauf lädt, nicht nur ihren direkten Imports.
 *
 * Die fünf Fälle des CR, gegen das echte Repo und die echte Messung (`scripts/model-test-set.json`):
 *   ITEM-565   Änderung an einer Datei, die ein Test nur über eine andere lädt (kein direkter Import)
 *   ITEM-759   kernel/measure/steering-snapshot.ts → tests/generate.test.ts (transitiv über den Snapshot)
 *   ITEM-1184  Fixture unter beispielgraphen/ → alle Leser der Fixture
 *   ITEM-1309  Skill-Text unter .claude/commands/ → die Tests, die ihn lesen
 *   ITEM-1310  scripts/retro-kpi.mjs → tests/retro-kpi.test.ts, nicht "0 Quelldatei(en)"
 * Das Orakel ist je Fall unabhängig von der Messung: der Import-Text der Testdatei bzw. ihr Quelltext.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  buildContext,
  selectForChange,
  planCodeLane,
  isSourceFile,
  fileToNodes,
  modPaths,
  type AuditContext,
} from '../src/projections/test-selection-audit.js';
import { leseSnapshot } from '../src/kernel/harness-import.js';

const REPO_ROOT = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const text = (rel: string): string => readFileSync(join(REPO_ROOT, rel), 'utf8');
const SELF = 'tests/test-selection.geladen.test.ts';

let ctx: AuditContext;
beforeAll(() => {
  ctx = buildContext(REPO_ROOT);
});

describe('TEST-selection-measured-loads: die fünf Fälle des CR', () => {
  it('ITEM-565: eine Datei, die ein Test nur transitiv lädt, wählt diesen Test', () => {
    // generate.test.ts importiert generate-step-core.ts direkt, und der importiert focus-set.ts.
    // Der Test nennt focus-set.ts nirgends. (Der Fall des Items, preflight.ts im Executor, liegt in
    // einem anderen Repo; die Ursache ist dieselbe: ein Test lädt eine Datei nur über eine andere.)
    const datei = 'src/kernel/measure/focus-set.ts';
    expect(text('tests/generate.test.ts')).not.toContain('focus-set');
    expect(text('src/loop/generate-step-core.ts')).toContain('focus-set.js');
    const auswahl = selectForChange([datei], ctx);
    expect(auswahl.complete, auswahl.reason).toBe(true);
    expect(auswahl.files).toContain('tests/generate.test.ts');
  });

  it('ITEM-759: kernel/measure/steering-snapshot.ts wählt tests/generate.test.ts', () => {
    // generate.test.ts importiert steering-snapshot.ts direkt; jeder Test mit dem Import-Text muss gewählt sein.
    const importeure = ctx.allTests.filter((t) => t !== SELF && /from '[^']*measure\/steering-snapshot\.js'/.test(text(t)));
    expect(importeure).toContain('tests/generate.test.ts');
    const auswahl = selectForChange(['src/kernel/measure/steering-snapshot.ts'], ctx);
    expect(auswahl.complete, auswahl.reason).toBe(true);
    for (const t of importeure) expect(auswahl.files).toContain(t);
  });

  it('ITEM-1184: eine Fixture wählt jede Testdatei, die sie nennt und liest', () => {
    const fixture = 'beispielgraphen/sigllm-v98.graph.json';
    // Die acht Leser aus dem Item (Diff an der Fixture wählte 2): von Hand an den Testtexten geprüft.
    const nennen = [
      'tests/generate.stufen.test.ts',
      'tests/generate.statemachine.test.ts',
      'tests/generate.task.test.ts',
      'tests/policy-herkunft.test.ts',
      'tests/randbreiten.test.ts',
      'tests/read-tools.scope.test.ts',
      'tests/steer-optimum.test.ts',
      'tests/working-set.spezlauf.test.ts',
    ];
    for (const t of nennen) expect(text(t), `${t} nennt die Fixture`).toContain('sigllm-v98');
    const plan = planCodeLane({ changedFiles: [fixture], ctx });
    expect(plan.lane).toBe('CODE');
    for (const t of nennen) expect(plan.files, `${t} liest die Fixture`).toContain(t);
  });

  it('ITEM-1309: ein Skill-Text wählt die Tests, die ihn lesen', () => {
    const skill = '.claude/commands/se-bau.md';
    const leser = ctx.allTests.filter((t) => /^tests\/skill-[^/]+\.test\.ts$/.test(t) && t !== SELF && text(t).includes('se-bau'));
    expect(leser).toContain('tests/skill-bau.test.ts');
    const plan = planCodeLane({ changedFiles: [skill], ctx });
    expect(plan.lane).toBe('CODE');
    for (const t of leser) expect(plan.files, `${t} liest den Skill`).toContain(t);
  });

  it('ITEM-1310: ein .mjs-Skript ist eine Quelldatei und wählt den Test, der es importiert', () => {
    expect(isSourceFile('scripts/retro-kpi.mjs')).toBe(true);
    expect(isSourceFile('scripts/githooks/pre-commit')).toBe(false);
    expect(text('tests/retro-kpi.test.ts')).toContain('retro-kpi.mjs');
    const plan = planCodeLane({ changedFiles: ['scripts/retro-kpi.mjs'], ctx });
    expect(plan.lane).toBe('CODE');
    expect(plan.files).toContain('tests/retro-kpi.test.ts');
    expect(plan.lines.join('\n')).toContain('1 Quelldatei(en)');
  });
});

describe('TEST-selection-measured-loads: gelesene Dateien und Verzeichnis-Listings (CR-GC-1048)', () => {
  it('eine geänderte Testdatei wählt tests/verify-model.completeness.test.ts, das jede Testdatei liest', () => {
    const plan = planCodeLane({ changedFiles: ['tests/auto-export.test.ts'], ctx });
    expect(plan.lane).toBe('CODE');
    expect(plan.files).toContain('tests/auto-export.test.ts');
    expect(plan.files).toContain('tests/verify-model.completeness.test.ts');
  });

  it('eine NEUE Datei in einem Verzeichnis, das ein Test listet, wählt diesen Test', () => {
    // Die Datei gibt es nicht: nur das gemessene Listing von tests/ kann sie dem Leser zuordnen.
    const neu = 'tests/vertrag/zz-neu-cr-gc-1048.test.ts';
    expect(ctx.allTests).not.toContain(neu);
    const auswahl = selectForChange([neu], ctx);
    expect(auswahl.files).toContain('tests/verify-model.completeness.test.ts');
  });

  it('eine Änderung an einer bestehenden Quelldatei wählt nicht jeden Test, der src/ listet', () => {
    const auswahl = selectForChange(['src/projections/test-selection-audit.ts'], ctx);
    expect(auswahl.files.length).toBeLessThan(ctx.allTests.length / 4);
  });

  it('nachgespielt CR-GC-1043: die Änderung an tests/auto-export.test.ts wählt den Schlupf-Test', () => {
    const auswahl = selectForChange(['tests/auto-export.test.ts'], ctx);
    expect(auswahl.complete, auswahl.reason).toBe(true);
    expect(auswahl.files).toContain('tests/verify-model.completeness.test.ts');
  });

  it('nachgespielt CR-GC-1035: die Testdateien der Änderung wählen den Schlupf-Test', () => {
    const auswahl = selectForChange(['tests/engpass-ein-leser.test.ts', 'tests/push-pruefung.test.ts'], ctx);
    expect(auswahl.files).toContain('tests/verify-model.completeness.test.ts');
  });

  it('nachgespielt CR-GC-952: der Skill-Text allein wählt den Schlupf-Test', () => {
    const auswahl = selectForChange(['.claude/commands/se-plan.md'], ctx);
    expect(auswahl.files).toContain('tests/skill-se-plan-ein-thema.test.ts');
    expect(auswahl.files).toContain('tests/se-plan-r21-offen.test.ts');
  });

  it('Verzeichnis-Listing und Leser lokal: gelesene Datei, geänderte Testdatei, neue Datei im Verzeichnis', () => {
    const c: AuditContext = {
      graph: leseSnapshot({ elements: [], traces: [] }).graph,
      byFile: {},
      mods: [],
      importsByTest: {},
      listingChange: (f) => f.includes('neu'),
      loadedByTest: Object.fromEntries([
        ['tests/liest.test.ts', ['tests/a.test.ts']],
        ['tests/listet.test.ts', ['fixtures/']],
        ['tests/a.test.ts', []],
      ]),
      allSources: [],
      allTests: ['tests/liest.test.ts', 'tests/listet.test.ts', 'tests/a.test.ts'],
      dateiVorhanden: () => true,
    };
    expect(selectForChange(['tests/a.test.ts'], c).files).toEqual(['tests/a.test.ts', 'tests/liest.test.ts']);
    expect(selectForChange(['fixtures/neu.json'], c).files).toContain('tests/listet.test.ts');
    expect(selectForChange(['fixtures/neu.json'], c).files).not.toContain('tests/liest.test.ts');
    expect(selectForChange(['fixtures/alt.json'], c).files, 'bestehende Datei ändert kein Listing').not.toContain('tests/listet.test.ts');
    expect(selectForChange(['fixturesX/neu.json'], c).files).not.toContain('tests/listet.test.ts');
  });
});

describe('TEST-selection-measured-loads: eine Spur, die weniger sieht, meldet nicht grün', () => {
  const graph = leseSnapshot({ elements: [], traces: [] }).graph;
  const lokal = (loaded: Record<string, string[]>, allTests: string[]): AuditContext => ({
    graph,
    byFile: fileToNodes(graph),
    mods: modPaths(graph),
    importsByTest: {},
    listingChange: () => false,
    loadedByTest: loaded,
    allSources: [],
    allTests,
    dateiVorhanden: () => true,
  });

  it('eine Quelldatei ohne Knoten, aber mit gemessenem Leser: Auswahl aus der Messung', () => {
    const c = lokal({ 'tests/a.test.ts': ['scripts/x.mjs'], 'tests/b.test.ts': [] }, ['tests/a.test.ts', 'tests/b.test.ts']);
    const r = selectForChange(['scripts/x.mjs'], c);
    expect(r.complete).toBe(true);
    expect(r.files).toEqual(['tests/a.test.ts']);
    expect(r.binding).toEqual({ sources: 1, bound: 1 });
  });

  it('eine Quelldatei ohne Knoten und ohne Leser: Volllauf', () => {
    const c = lokal({ 'tests/a.test.ts': [] }, ['tests/a.test.ts']);
    const r = selectForChange(['scripts/x.mjs'], c);
    expect(r.complete).toBe(false);
    expect(r.files).toEqual(['tests/a.test.ts']);
  });

  it('eine Testdatei ohne Messung: Volllauf statt einer Auswahl, die sie nicht sieht', () => {
    const c = lokal({ 'tests/a.test.ts': ['scripts/x.mjs'] }, ['tests/a.test.ts', 'tests/neu.test.ts']);
    const r = selectForChange(['scripts/x.mjs'], c);
    expect(r.complete).toBe(false);
    expect(r.reason).toContain('ungemessen');
    expect(r.files).toEqual(['tests/a.test.ts', 'tests/neu.test.ts']);
  });

  it('eine Fixture ohne Leser wählt nichts und meldet KEINE Spur', () => {
    const c = lokal({ 'tests/a.test.ts': ['src/y.ts'] }, ['tests/a.test.ts']);
    expect(planCodeLane({ changedFiles: ['beispielgraphen/z.json'], ctx: c }).lane).toBe('KEINE');
  });
});
