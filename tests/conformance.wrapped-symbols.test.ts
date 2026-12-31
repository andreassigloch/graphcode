/**
 * parseFileFacts füllt `wrappedSymbols` (CR-GC-1006, Vertrag CR-SM-449): die Symbole, die in einem
 * Schema stehen, das die Datei selbst parst. Gelesen wird echter Quelltext des Repos über
 * `extractCodeFacts`, kein Nachbau der Eingabe.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { join } from 'node:path';
import { openMeasured, type Measured } from '../src/surface/measured.js';
import { extractCodeFacts } from '../src/kernel/conformance.js';
import { MODELL_KOPIE } from './helpers/modell-kopie.js';

const REPO_ROOT = join(__dirname, '..');

describe('wrappedSymbols: umhüllendes Schema in derselben Datei (CR-GC-1006)', () => {
  let measured: Measured;
  let files: ReturnType<typeof extractCodeFacts>['files'];

  beforeAll(async () => {
    measured = await openMeasured({
      graph: MODELL_KOPIE,
      repoRoot: REPO_ROOT,
      systemId: 'graphcode',
      workspaceId: 'test-ws',
    });
    files = extractCodeFacts({ graph: measured.harness.getGraph(), repoRoot: REPO_ROOT }).files;
  });

  afterAll(async () => {
    await measured.close();
  });

  it('src/projections/metrics.ts: die Symbole der drei Metrik-Verträge, nicht das umhüllende selbst', () => {
    const f = files['src/projections/metrics.ts'];
    expect(f.parsedSymbols).toContain('GraphMetricsAnswerSchema');
    expect(f.wrappedSymbols).toEqual(expect.arrayContaining(['ChainMetrics', 'FunctionCriticalityList', 'ModuleMetricsList']));
    expect(f.wrappedSymbols).not.toContain('GraphMetricsAnswerSchema');
  });

  it('src/kernel/config.ts: Metrik-Vorgaben und Config stehen in der geladenen Config, die geladene nicht (CR-GC-1241)', () => {
    const f = files['src/kernel/config.ts'];
    expect(f.parsedSymbols).toEqual(expect.arrayContaining(['GraphcodeConfigSchema', 'LoadedConfigSchema']));
    expect(f.wrappedSymbols).toEqual(expect.arrayContaining(['MetricPolicySchema', 'GraphcodeConfigSchema']));
    expect(f.wrappedSymbols).not.toContain('LoadedConfigSchema');
  });

  it('eine Datei ohne umhüllendes Schema trägt eine leere Liste', () => {
    // host.ts umhüllt seit CR-GC-1244 Verträge (Anfrage der Brücke); Beispiel ist jetzt emit.ts.
    const f = files['src/surface/emit.ts'];
    expect(f.parsedSymbols).toContain('LiveUpdateEventSchema');
    expect(f.wrappedSymbols).toEqual([]);
  });
});
