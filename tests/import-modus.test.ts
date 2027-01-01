/**
 * TEST import-red-mode (CR-GC-1088) — der Import-Modus am Gate.
 *
 * Im Modus `import` blocken von den neu eingefuehrten error-Befunden nur die der Art `grammatik` (contracts,
 * `ALL_RULE_DEFS[].art`), eine unbekannte Regel und STRUCT. Neu eingefuehrte error der Art `inhalt` (R-01 …) kommen
 * in die Antwort und bleiben danach rot im Graphen. Jeder andere Schreibweg, auch `graph_mutate`, blockt wie bisher.
 *
 * Echte Temp-Repos, echte Disk-Kuzu, echtes Gate ueber die Tool-Schicht. Die SysML-Quelle
 * `tests/fixtures/sysml/req-ohne-test.sysml` ist mit `exportiereSysml` aus einem Graphen mit SYS, UC und einer
 * REQ ohne TEST erzeugt; das Ziel-Repo kennt die REQ nicht.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { RuleViolation } from '@sigloch/contracts/harness';
import { blocktAmGate } from '../src/kernel/gate-modus.js';
import { strengesSchema } from '../src/surface/mcp-server.js';
import { createHarness } from '../src/surface/create-harness.js';
import { bindToolsWithContext } from '../src/surface/mcp-tools.js';
import { mutiereAmGate } from '../src/surface/write.js';
import { executeImportSysml } from '../src/surface/sysml-verbs.js';
import { legeRepoAn } from './fixtures/sysml-beispiel.js';

const QUELLE = join(__dirname, 'fixtures', 'sysml', 'req-ohne-test.sysml');

/** Das Ziel kennt System und Anwendungsfall, nicht die Anforderung der Quelle. */
const ZIEL = {
  elements: [
    { id: 'SYS-paketstation', type: 'SYS', name: 'Paketstation', description: 'Empfänger holen Pakete ohne Personal ab.' },
    { id: 'UC-abholen', type: 'UC', name: 'Paket abholen', description: 'Der Empfänger holt sein Paket mit einem Code ab.' },
  ],
  traces: [{ source: 'SYS-paketstation', target: 'UC-abholen', type: 'compose', weight: 1 }],
};

/** Eine REQ ohne TEST: fuehrt R-01 neu ein, der Art `inhalt`. */
const NEUE_REQ =
  '## Nodes\n### REQ\n+ REQ-code-gueltig|Wenn ein Code eingeht, dann antwortet die Prüfung mit gültig oder ungültig.\n' +
  '@__name Antwort auf jeden Code\n@kinds ["functional"]\n## Edges\n+ UC-abholen -compose-> REQ-code-gueltig\n';

/** Eine Kante, die kein TRACE_PATTERN kennt: R-18, der Art `grammatik`. */
const ILLEGALE_KANTE = '## Edges\n+ UC-abholen -verify-> SYS-paketstation\n';

const fehler = (ruleId: string): RuleViolation => ({ ruleId, severity: 'error', message: 'x' }) as RuleViolation;

async function oeffne(repo: string) {
  const harness = await createHarness({ repoRoot: repo, scope: { workspaceId: 'paketstation', systemId: 'paketstation' } });
  await harness.initialize();
  if (harness.getGraph().nodes.length === 0) await harness.seedFromJson();
  return { harness, ...bindToolsWithContext(harness) };
}

describe('Import-Modus am Gate (CR-GC-1088)', () => {
  let repo: string;

  beforeEach(() => {
    repo = legeRepoAn(mkdtempSync(join(tmpdir(), 'graphcode-import-modus-')), ZIEL as never);
  });

  afterEach(() => {
    rmSync(repo, { recursive: true, force: true });
  });

  it('die Grenze: im Import blockt grammatik und eine unbekannte Regel, inhalt nicht; normal blockt jeder error', () => {
    expect(blocktAmGate(fehler('R-01'), 'import')).toBe(false);
    expect(blocktAmGate(fehler('R-18'), 'import')).toBe(true);
    expect(blocktAmGate(fehler('R-08'), 'import')).toBe(true);
    expect(blocktAmGate(fehler('X-99'), 'import')).toBe(true); // fail closed
    expect(blocktAmGate({ ...fehler('R-01'), severity: 'warning' } as RuleViolation, 'import')).toBe(false);
    for (const id of ['R-01', 'R-18', 'X-99']) expect(blocktAmGate(fehler(id), 'normal')).toBe(true);
  });

  it('import-sysml ohne --apply: R-01 der Quelle als angenommener Befund, nichts geschrieben', async () => {
    const vorher = readFileSync(join(repo, 'docs', 'graph', 'paketstation.graph.json'), 'utf8');
    const res = await executeImportSysml({ repoRoot: repo, datei: QUELLE });
    expect(res.applied).toBe(false);
    expect(res.gate?.success).toBe(true);
    expect(res.gate?.angenommen.map((v) => v.ruleId)).toContain('R-01');
    expect(res.graphVersionNachher).toBe(res.graphVersionVorher);
    expect(readFileSync(join(repo, 'docs', 'graph', 'paketstation.graph.json'), 'utf8')).toBe(vorher);
  });

  it('import-sysml --apply: schreibt die REQ, und der Graph ist danach rot an R-01', async () => {
    const res = await executeImportSysml({ repoRoot: repo, datei: QUELLE, apply: true });
    expect(res.applied).toBe(true);
    expect(res.neu.knoten).toBe(1);
    const { harness } = await oeffne(repo);
    try {
      expect(harness.getGraph().nodes.some((n) => n.uid === 'REQ-fach-offen')).toBe(true);
      expect(harness.evaluateRules().some((v) => v.ruleId === 'R-01' && v.severity === 'error')).toBe(true);
    } finally {
      await harness.close();
    }
  });

  it('graph_mutate kennt den Modus nicht: derselbe Inhaltsfehler blockt, ein Feld modus wird abgelehnt', async () => {
    const { harness, registry } = await oeffne(repo);
    try {
      const res = (await registry['graph_mutate'].handler({ formatE: NEUE_REQ, violations: 'full' })) as {
        success: boolean;
        violations: RuleViolation[];
      };
      expect(res.success).toBe(false);
      expect(res.violations.some((v) => v.ruleId === 'R-01')).toBe(true);
      // Die MCP-Grenze parst mit dem strengen Schema, bevor der Handler die Eingabe sieht (CR-GC-623).
      expect(Object.keys((registry['graph_mutate'].inputSchema as { shape: object }).shape)).not.toContain('modus');
      const streng = strengesSchema(registry['graph_mutate']).safeParse({ formatE: NEUE_REQ, modus: 'import' });
      expect(streng.success).toBe(false);
      expect(JSON.stringify(streng.error?.issues)).toContain('modus');
    } finally {
      await harness.close();
    }
  });

  it('auch im Import blockt ein Grammatikfehler: nichts geschrieben', async () => {
    const { harness, ctx } = await oeffne(repo);
    try {
      const vorher = ctx.graphVersion();
      const res = await mutiereAmGate({ ctx, eingabe: { formatE: ILLEGALE_KANTE, consumerId: 'test', violations: 'full' }, modus: 'import' });
      expect(res.success).toBe(false);
      expect(res.violations.some((v) => v.ruleId === 'R-18')).toBe(true);
      expect(ctx.graphVersion()).toBe(vorher);
    } finally {
      await harness.close();
    }
  });

  it('nach dem Import laeuft jede Mutation normal: ein neuer R-01 blockt, eine Aenderung ohne neuen Befund nicht', async () => {
    await executeImportSysml({ repoRoot: repo, datei: QUELLE, apply: true });
    const { harness, registry } = await oeffne(repo);
    try {
      const neu = (await registry['graph_mutate'].handler({ formatE: NEUE_REQ })) as { success: boolean };
      expect(neu.success).toBe(false);
      const umbenannt = (await registry['graph_mutate'].handler({
        formatE: '## Nodes\n### UC\n~ UC-abholen\n@__name Paket mit Code abholen\n',
      })) as { success: boolean };
      expect(umbenannt.success).toBe(true);
    } finally {
      await harness.close();
    }
  });
});
