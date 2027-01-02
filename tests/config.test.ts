/**
 * TEST-graphcode-config (CR-GC-329) — die Schwelle steht in der Config und kommt mit
 * der Kennzahl heraus.
 *
 * Der gemessene Mangel: seit CR-SM-233 sind die Urteilsschwellen der Architektur-
 * Metriken Eingabe ohne Default. Ohne Halter im Repo waere jeder konfigurierte Wert ein
 * zweiter Pfad neben dem Code — und ein Konsument, der 71 % anzeigt, muesste sich die
 * 70 % selbst hinschreiben.
 *
 * Geprueft wird deshalb NICHT nur das Laden, sondern die Wirkung: eine Config mit
 * `"instability": null` muss MT-01 im GATE zum Schweigen bringen, waehrend die Zahl in
 * jeder Modulzeile stehen bleibt. Reales Disk-Kuzu im tmp-Verzeichnis, nie `:memory:`.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_METRIC_POLICY } from '@sigloch/contracts/se';
import type { MutateCommand } from '@sigloch/contracts/harness';
import {
  loadGraphcodeConfig,
  stripJsonComments,
  ConfigError,
  CONFIG_FILENAME,
  GraphcodeConfigSchema,
  DEFAULT_CONFIG,
  DEFAULT_FOCUS_THRESHOLD,
} from '../src/kernel/config.js';
import { createHarness } from '../src/index.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import type { GraphCodeHarness } from '../src/kernel/harness.js';

const roots: string[] = [];
const harnesses: GraphCodeHarness[] = [];

function repo(configText?: string): string {
  const root = mkdtempSync(join(tmpdir(), 'graphcode-config-'));
  roots.push(root);
  if (configText !== undefined) writeFileSync(join(root, CONFIG_FILENAME), configText, 'utf8');
  return root;
}

async function harnessOn(root: string): Promise<GraphCodeHarness> {
  const h = await createHarness({ repoRoot: root, scope: { workspaceId: 'cfg-ws', systemId: 'cfg' } });
  harnesses.push(h);
  await h.initialize();
  return h;
}

afterEach(async () => {
  for (const h of harnesses.splice(0)) await h.close();
  for (const r of roots.splice(0)) rmSync(r, { recursive: true, force: true });
});

const node = (uid: string, type: string, name: string): MutateCommand => ({
  op: 'add-node',
  node: { uid, type, name, description: `${name}.`, attributes: {} },
});
const edge = (sourceId: string, edgeType: string, targetId: string): MutateCommand => ({
  op: 'add-edge',
  edge: { sourceId, targetId, edgeType, attributes: {} },
});

/** `MOD-loud`: fan_out 5 gegen fan_in 2 → I = 5/7 = 71 %, ueber der 70-%-Schwelle. */
const SEED: MutateCommand[] = [
  node('SYS-c', 'SYS', 'Config system'),
  node('MOD-loud', 'MOD', 'Loud module'),
  node('MOD-supplier', 'MOD', 'Supplier module'),
  node('FUNC-a', 'FUNC', 'Function A'),
  node('FUNC-b', 'FUNC', 'Function B'),
  node('FUNC-s', 'FUNC', 'Supplying function'),
  edge('FUNC-a', 'allocate', 'MOD-loud'),
  edge('FUNC-b', 'allocate', 'MOD-loud'),
  edge('FUNC-s', 'allocate', 'MOD-supplier'),
  // CR-SM-293: fan_in/fan_out sind querende VERTRAEGE, und die Richtung folgt Martin — wer
  // von draussen BEZIEHT, haengt ab (fan_out), wer nach draussen LIEFERT, wird gebraucht
  // (fan_in). Frueher genuegten fuenf FLOWs ohne Gegenseite plus die zwei allocate-Kanten;
  // heute quert davon kein einziger Vertrag einen Rand. MOD-loud bezieht deshalb fuenf
  // Vertraege von MOD-supplier und liefert zwei zurueck: I = 5/7 = 71 %, wie zuvor.
  //
  // Je Fluss ein EIGENES SCHEMA: ein geteilter Vertrag waere EINER, nicht fuenf (CR-SM-274
  // zaehlt Vertraege, nicht Querungen).
  ...([1, 2, 3, 4, 5] as const).flatMap((i) => [
    node(`FLOW-in${i}`, 'FLOW', `Inbound flow ${i}`),
    node(`SCHEMA-in${i}`, 'SCHEMA', `Inbound contract ${i}`),
    edge('FUNC-s', 'io', `FLOW-in${i}`),
    edge(`FLOW-in${i}`, 'io', i <= 3 ? 'FUNC-a' : 'FUNC-b'),
    edge(`FLOW-in${i}`, 'relation', `SCHEMA-in${i}`),
  ]),
  ...([1, 2] as const).flatMap((i) => [
    node(`FLOW-out${i}`, 'FLOW', `Outbound flow ${i}`),
    node(`SCHEMA-out${i}`, 'SCHEMA', `Outbound contract ${i}`),
    edge(i === 1 ? 'FUNC-a' : 'FUNC-b', 'io', `FLOW-out${i}`),
    edge(`FLOW-out${i}`, 'io', 'FUNC-s'),
    edge(`FLOW-out${i}`, 'relation', `SCHEMA-out${i}`),
  ]),
];

describe('CR-GC-329: Config laden — fehlend, gueltig, kaputt', () => {
  it('fehlende Datei → contracts-Startwert, als solcher ausgewiesen', () => {
    const loaded = loadGraphcodeConfig(repo());

    expect(loaded.source).toBe('default');
    expect(loaded.config).toEqual(DEFAULT_CONFIG);
    expect(loaded.config.metricPolicy).toEqual(DEFAULT_METRIC_POLICY);
    expect(loaded.config.focusThreshold).toBe(DEFAULT_FOCUS_THRESHOLD);
    // Der Pfad steht auch dann drin, wenn die Datei fehlt — er sagt, WO sie hingehoert.
    expect(loaded.path).toContain(CONFIG_FILENAME);
  });

  it('gueltige JSONC mit Kommentaren und abschliessendem Komma wird gelesen', () => {
    const root = repo(`{
      "metricPolicy": {
        // MT-01 unvalidiert (CR-SM-223) — messen, nicht ampeln.
        "instability": null,
        /* Stufen frei waehlbar */
        "lcom4": { "info": 3, "warning": 5 },
        "crossingFlows": { "warning": 3 },
        // CR-SM-282 / CR-SM-283: seither Pflichtfelder der MetricPolicy (nullable, nicht optional).
        "decompositionBreadth": { "min": 3, "warning": 9 },
        "boundaryWidth": { "warning": 5 }, "criticality": { "infrastructure": 3 },
        "riskRpn": 100,
        "apTable": null,
        "needNameTerms": ["KI", "MCP"],
      },
      "focusThreshold": 0.75,
      "frameTextLanguage": "de",
      "importDoc": { "maxTextChars": 100, "maxPdfBytes": 100 },
    }`);
    const loaded = loadGraphcodeConfig(root);

    expect(loaded.source).toBe('config');
    expect(loaded.config.metricPolicy).toEqual({
      instability: null, lcom4: { info: 3, warning: 5 },
      // CR-SM-236/229: die Policy ist vollstaendig anzugeben — ein fehlendes Feld ist
      // ein Schemafehler, kein stiller Startwert.
      crossingFlows: { warning: 3 },
      decompositionBreadth: { min: 3, warning: 9 }, boundaryWidth: { warning: 5 }, criticality: { infrastructure: 3 },
      riskRpn: 100, apTable: null, needNameTerms: ["KI", "MCP"],
    });
    expect(loaded.config.focusThreshold).toBe(0.75);
  });

  it('schemawidrige Datei → Abbruch mit Pfad UND Feld, kein stiller Default', () => {
    const root = repo('{ "metricPolicy": { "instability": 1.5, "lcom4": null, "crossingFlows": { "warning": 3 }, "decompositionBreadth": { "min": 3, "warning": 9 }, "boundaryWidth": { "warning": 5 }, "criticality": { "infrastructure": 3 }, "riskRpn": 100, "apTable": null, "needNameTerms": ["KI", "MCP", "Gate", "Lauf", "Ziel"] }, "focusThreshold": 0.8, "frameTextLanguage": "de", "importDoc": { "maxTextChars": 100, "maxPdfBytes": 100 } }');

    let err: unknown;
    try { loadGraphcodeConfig(root); } catch (e) { err = e; }

    expect(err).toBeInstanceOf(ConfigError);
    expect((err as ConfigError).message).toContain(CONFIG_FILENAME);
    expect((err as ConfigError).message).toContain('metricPolicy.instability');
  });

  it('CR-GC-937: Config nur mit knowledgeFile → Startwerte, Herkunft default', () => {
    const root = repo('{ "knowledgeFile": "~/wissen.md", "frameTextLanguage": "de", "importDoc": { "maxTextChars": 100, "maxPdfBytes": 100 } }');
    const loaded = loadGraphcodeConfig(root);

    expect(loaded.source).toBe('default');
    expect(loaded.config.metricPolicy).toEqual(DEFAULT_METRIC_POLICY);
    expect(loaded.config.focusThreshold).toBe(DEFAULT_FOCUS_THRESHOLD);
    expect(loaded.config.knowledgeFile).toBe('~/wissen.md');
  });

  it('CR-GC-937: metricPolicy ohne focusThreshold → Policy aus Datei (config), Schwelle aus Startwert', () => {
    const root = repo('{ "metricPolicy": { "instability": 0.7, "lcom4": null, "crossingFlows": { "warning": 3 }, "decompositionBreadth": { "min": 3, "warning": 9 }, "boundaryWidth": { "warning": 5 }, "criticality": { "infrastructure": 3 }, "riskRpn": 100, "apTable": null, "needNameTerms": ["KI", "MCP", "Gate", "Lauf", "Ziel"] }, "frameTextLanguage": "de", "importDoc": { "maxTextChars": 100, "maxPdfBytes": 100 } }');
    const loaded = loadGraphcodeConfig(root);

    expect(loaded.source).toBe('config');
    expect(loaded.config.metricPolicy.instability).toBe(0.7);
    expect(loaded.config.focusThreshold).toBe(DEFAULT_FOCUS_THRESHOLD);
  });

  it('CR-GC-937: vorhandenes, falsches focusThreshold bricht weiter ab', () => {
    const root = repo('{ "focusThreshold": 2, "frameTextLanguage": "de", "importDoc": { "maxTextChars": 100, "maxPdfBytes": 100 } }');
    expect(() => loadGraphcodeConfig(root)).toThrow(/focusThreshold/);
  });

  it('CR-GC-1093: ohne Datei gilt frameTextLanguage de', () => {
    expect(loadGraphcodeConfig(repo()).config.frameTextLanguage).toBe('de');
  });

  it('CR-GC-1081: Datei ohne frameTextLanguage → Abbruch mit Pfad UND Feld', () => {
    const root = repo('{ "focusThreshold": 0.8 }');
    let err: unknown;
    try { loadGraphcodeConfig(root); } catch (e) { err = e; }
    expect(err).toBeInstanceOf(ConfigError);
    expect((err as ConfigError).message).toContain(CONFIG_FILENAME);
    expect((err as ConfigError).message).toContain('frameTextLanguage');
  });

  it('CR-GC-910: ohne Datei gilt der Standard der Eingabegrenzen von import-doc', () => {
    // Der eine Test, der die Standardwerte als Zahl nennt (FAQ schwelle-einmal-in-config).
    expect(loadGraphcodeConfig(repo()).config.importDoc).toEqual({ maxTextChars: 1_000_000, maxPdfBytes: 5_242_880 });
    expect(DEFAULT_CONFIG.importDoc).toEqual({ maxTextChars: 1_000_000, maxPdfBytes: 5_242_880 });
  });

  it('CR-GC-910: Datei ohne importDoc → Abbruch mit Pfad UND Feld', () => {
    const root = repo('{ "frameTextLanguage": "de" }');
    let err: unknown;
    try { loadGraphcodeConfig(root); } catch (e) { err = e; }
    expect(err).toBeInstanceOf(ConfigError);
    expect((err as ConfigError).message).toContain(CONFIG_FILENAME);
    expect((err as ConfigError).message).toContain('importDoc');
  });

  it('CR-GC-910: importDoc aus der Datei wird gelesen; ein Teilobjekt oder eine Null-Grenze bricht ab', () => {
    const loaded = loadGraphcodeConfig(repo('{ "frameTextLanguage": "de", "importDoc": { "maxTextChars": 11, "maxPdfBytes": 22 } }'));
    expect(loaded.config.importDoc).toEqual({ maxTextChars: 11, maxPdfBytes: 22 });
    expect(() => loadGraphcodeConfig(repo('{ "frameTextLanguage": "de", "importDoc": { "maxTextChars": 11 } }'))).toThrow(/importDoc\.maxPdfBytes/);
    expect(() => loadGraphcodeConfig(repo('{ "frameTextLanguage": "de", "importDoc": { "maxTextChars": 0, "maxPdfBytes": 22 } }'))).toThrow(/importDoc\.maxTextChars/);
  });

  it('CR-GC-1093: Datei mit en wird gelesen', () => {
    expect(loadGraphcodeConfig(repo('{ "frameTextLanguage": "en", "importDoc": { "maxTextChars": 100, "maxPdfBytes": 100 } }')).config.frameTextLanguage).toBe('en');
  });

  it('CR-GC-1093: frameTextLanguage fr → Abbruch mit Pfad UND Feld', () => {
    const root = repo('{ "frameTextLanguage": "fr" }');
    let err: unknown;
    try { loadGraphcodeConfig(root); } catch (e) { err = e; }
    expect(err).toBeInstanceOf(ConfigError);
    expect((err as ConfigError).message).toContain(CONFIG_FILENAME);
    expect((err as ConfigError).message).toContain('frameTextLanguage');
  });

  it('kaputte Syntax → Abbruch mit Pfad', () => {
    const root = repo('{ "metricPolicy": ');
    expect(() => loadGraphcodeConfig(root)).toThrow(/invalid JSONC/);
  });

  it('stripJsonComments laesst `//` INNERHALB eines Strings stehen', () => {
    const text = '{ "url": "https://example.test/x", // Kommentar\n "n": 1 }';
    const parsed = JSON.parse(stripJsonComments(text));
    expect(parsed).toEqual({ url: 'https://example.test/x', n: 1 });
  });
});

describe('CR-GC-329: die Config wirkt — Gate, Kennzahl und Herkunft in EINER Antwort', () => {
  /**
   * CR-SM-293: der contracts-Startwert URTEILT bei MT-01 nicht mehr (`instability: null`) —
   * die Verteilung ist zweigipflig, aus ihr laesst sich keine Schwelle ablesen. Hier stand
   * „ohne Config: MT-01 feuert"; das war die Aussage ueber den Default, und der Default ist
   * ein anderer. Die Aussage des Tests bleibt dieselbe: OHNE Datei gilt der benannte
   * contracts-Startwert, und `policySource` sagt es.
   */
  it('ohne Config: es gilt der contracts-Startwert, policySource sagt "default"', async () => {
    const harness = await harnessOn(repo());
    expect((await harness.mutate({ commands: SEED })).success).toBe(true);
    const tools = bindToolsToHarness({ harness });

    const res = await tools.graph_metrics.handler({});
    expect(res.policySource).toBe('default');
    expect(res.policy).toEqual(DEFAULT_METRIC_POLICY);
    // Der Startwert legt MT-01 still — und die KENNZAHL steht trotzdem in der Modulzeile.
    expect(res.policy.instability).toBeNull();
    expect(harness.evaluateRules().some((v) => v.ruleId === 'MT-01')).toBe(false);
    expect(res.modules.find((m) => m.moduleId === 'MOD-loud')!.instability).toBeCloseTo(5 / 7, 10);
  });

  it('"instability": null → MT-01 schweigt im GATE, die Zahl bleibt in der Modulzeile', async () => {
    const root = repo('{ "metricPolicy": { "instability": null, "lcom4": { "info": 4, "warning": 6 }, "crossingFlows": { "warning": 3 }, "decompositionBreadth": { "min": 3, "warning": 9 }, "boundaryWidth": { "warning": 5 }, "criticality": { "infrastructure": 3 }, "riskRpn": 100, "apTable": null, "needNameTerms": ["KI", "MCP", "Gate", "Lauf", "Ziel"] }, "focusThreshold": 0.8, "frameTextLanguage": "de", "importDoc": { "maxTextChars": 100, "maxPdfBytes": 100 } }');
    const harness = await harnessOn(root);
    expect((await harness.mutate({ commands: SEED })).success).toBe(true);
    const tools = bindToolsToHarness({ harness });

    // Kein Verstoss mehr — und zwar dort, wo geurteilt wird (Apply-Gate), nicht nur
    // in einer Anzeige.
    expect(harness.evaluateRules().some((v) => v.ruleId === 'MT-01')).toBe(false);

    const res = await tools.graph_metrics.handler({});
    const loud = res.modules.find((m) => m.moduleId === 'MOD-loud')!;
    // "null" ist NICHT "Regel aus": die Zahl verschwindet nicht.
    expect(loud.instability).toBeCloseTo(5 / 7, 10);
    expect(res.policy.instability).toBeNull();
    expect(res.policySource).toBe('config');
  });

  it('Wert und Schwelle kommen aus DERSELBEN Antwort — ein Konsument braucht keinen eigenen Zielwert', async () => {
    const root = repo('{ "metricPolicy": { "instability": 0.5, "lcom4": null, "crossingFlows": { "warning": 3 }, "decompositionBreadth": { "min": 3, "warning": 9 }, "boundaryWidth": { "warning": 5 }, "criticality": { "infrastructure": 3 }, "riskRpn": 100, "apTable": null, "needNameTerms": ["KI", "MCP", "Gate", "Lauf", "Ziel"] }, "focusThreshold": 0.8, "frameTextLanguage": "de", "importDoc": { "maxTextChars": 100, "maxPdfBytes": 100 } }');
    const harness = await harnessOn(root);
    expect((await harness.mutate({ commands: SEED })).success).toBe(true);
    const tools = bindToolsToHarness({ harness });

    const res = await tools.graph_metrics.handler({});
    const loud = res.modules.find((m) => m.moduleId === 'MOD-loud')!;

    expect(res.policy.instability).toBe(0.5);
    expect(loud.instability! > res.policy.instability!).toBe(true);
    // Dieselbe Schwelle urteilt auch im Gate — nicht eine zum Anzeigen und eine zum Urteilen.
    const mt01 = harness.evaluateRules().find((v) => v.ruleId === 'MT-01' && v.elementId === 'MOD-loud');
    expect(mt01?.message).toContain('>50%');
  });

  /**
   * CR-GC-486: die EINGECHECKTE Config dieses Repos gegen das AKTUELLE Schema.
   *
   * Der Bruch ist rueckwaerts still: contracts nimmt ein Pflichtfeld in `MetricPolicy` auf
   * (CR-SM-282 `decompositionBreadth`, CR-SM-283 `boundaryWidth` — beide nullable, aber nicht
   * optional), veroeffentlicht, und der Consumer merkt es erst, wenn jemand einen Harness auf
   * dem NEUEN Build oeffnet. Solange alle laufenden Hosts aus der Registry stammen, meldet
   * nichts — das Repo, das die Werkzeuge baut, konnte sein eigenes Modell mit seinen eigenen
   * frisch gebauten Werkzeugen nicht mehr oeffnen. Nicht der Bruch war der Fehler, das
   * Schweigen dazwischen.
   */
  it('die eingecheckte graphcode.config.jsonc validiert gegen das aktuelle Schema', () => {
    const repoRoot = fileURLToPath(new URL('..', import.meta.url));
    const raw = readFileSync(join(repoRoot, CONFIG_FILENAME), 'utf8');
    const parsed = GraphcodeConfigSchema.safeParse(JSON.parse(stripJsonComments(raw)));
    expect(parsed.error?.issues.map((i) => i.path.join('.')) ?? []).toEqual([]);
    expect(parsed.success).toBe(true);
  });

  it('kaputte Config bricht den Harness-Start ab, statt still auf Defaults zu fallen', async () => {
    const root = repo('{ "metricPolicy": { "instability": 2, "lcom4": null, "crossingFlows": { "warning": 3 }, "decompositionBreadth": { "min": 3, "warning": 9 }, "boundaryWidth": { "warning": 5 }, "criticality": { "infrastructure": 3 }, "riskRpn": 100, "apTable": null, "needNameTerms": ["KI", "MCP", "Gate", "Lauf", "Ziel"] }, "focusThreshold": 0.8, "frameTextLanguage": "de", "importDoc": { "maxTextChars": 100, "maxPdfBytes": 100 } }');
    await expect(createHarness({ repoRoot: root, scope: { workspaceId: 'cfg-ws', systemId: 'cfg' } }))
      .rejects.toThrow(ConfigError);
  });
});
