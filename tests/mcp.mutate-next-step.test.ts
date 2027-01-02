/**
 * CR-GC-1169 — Gummibandsteuerung: die Antwort auf die angewandte Mutation traegt dem AGENTEN die offenen
 * Punkte als Liste `offenePunkte` ([{ruleId, satz, genannt, marke}]), kein Imperativ und nichts fuers
 * Eingabefeld. Aufschieben darf der Agent einen Punkt, ignorieren nicht: er bleibt, bis er erledigt oder mit
 * acceptedFindings abgenommen ist; je haeufiger genannt, desto weiter oben. Analyse-Eintrittspunkte
 * (AF-01..) stehen erst darin, wenn kein Kern-Befund die naechste Marke mehr haelt.
 *
 * Vorher (CR-GC-729/734) stand dort `vorschlag`: ein Satz an den Nutzer, den ein Plugin ins Eingabefeld legte
 * und der einen Eintrittspunkt nach zwei Nennungen fallen liess. Echte Kuzu, echtes Gate.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHarness, bindToolsToHarness, type GraphCodeHarness } from '../src/index.js';
import { DEFAULT_METRIC_POLICY, RULE_HELP, TASK_ENTRY } from '@sigloch/contracts/se';
import { VORSCHLAG_SEED, offenePunkteNachAnwendung } from '../src/loop/next-step.js';
import { takeSteeringSnapshot } from '../src/kernel/measure/steering-snapshot.js';
import { SEED_STAGES } from '../src/loop/generate-step-core.js';
import { sitzungsgedaechtnis, type Sitzungsgedaechtnis } from '../src/loop/sitzungsgedaechtnis.js';
import { alsFormatE } from './helpers/format-e.js';

type Antwort = Record<string, unknown>;
type Punkt = { ruleId: string; satz: string; genannt: number; marke: string | null };
let repoRoot: string;
let harness: GraphCodeHarness;
let tools: ReturnType<typeof bindToolsToHarness>;

const knoten = (uid: string, type: string, name: string, description: string) =>
  ({ op: 'add-node', node: { uid, type, name, description, attributes: {} } });
const kante = (sourceId: string, edgeType: string, targetId: string) =>
  ({ op: 'add-edge', edge: { sourceId, targetId, edgeType, attributes: {} } });
const SYS = knoten('SYS-s', 'SYS', 'S', 'Ein System, das Bestellungen fuer Kunden annimmt und liefert.');
const mutiere = async (cmds: object[], dryRun = false): Promise<Antwort> =>
  (await tools.graph_mutate.handler({ formatE: alsFormatE(cmds, harness), consumerId: 'test', ...(dryRun ? { dryRun } : {}) })) as Antwort;
const punkte = (a: Antwort): Punkt[] => a.offenePunkte as Punkt[];
const offen = (graph: ReturnType<typeof todoLocalV9>, gedaechtnis: Sitzungsgedaechtnis) =>
  offenePunkteNachAnwendung({ graph, policy: DEFAULT_METRIC_POLICY, threshold: 0.8, repoRoot: '/nicht-da', graphVersion: 1, gedaechtnis });
const eintritte: string[] = Object.values(TASK_ENTRY).filter((e): e is string => e !== null);

/** Was ein Satz der Liste nie enthaelt: Werkzeugaufrufe, Fix-Vorlagen, Abnahme, Regel-IDs. */
const KEIN_AUFTRAG = [/graph_\w+/, /Fix:/, /acceptedFindings/, /\b[A-Z]{1,3}-\d{2}\b/, /Gate/];

/**
 * Das Modell todo-local v9 (Handlauf CR-GC-734), auf den heutigen Katalog gebracht: kein Kern-Befund haelt eine
 * Marke, AF-01..05 sind offen (kein Stempel). Seit contracts 11 meldet der Katalog an der Fixture mehr: den offenen
 * Bau (R-26 an den Schemas, der Auftrag CR-*), die Anforderung ohne Herkunft (RD-08), den Test ohne Anforderung (R-05),
 * die ungekoppelten Fluesse (FC-06), den Vertragstest der Schemas (R-32). Sie werden hier geschlossen bzw. entfernt.
 */
function todoLocalV9() {
  type Flat = { elements: { id: string; type: string; name?: string; description?: string; attributes?: Record<string, unknown>; [k: string]: unknown }[]; traces: { source: string; target: string; type: string; label?: string }[] };
  const flat: Flat = JSON.parse(readFileSync(fileURLToPath(new URL('./fixtures/todo-local-v9.graph.json', import.meta.url)), 'utf8'));
  // CR-GC-749: der flache Export traegt Attribute (kinds, status …) auf der obersten Ebene; ohne sie zu heben,
  // meldet R-18 an jeder satisfy-Kante und „Kern fertig" stimmt nicht.
  const KNOWN = new Set(['id', 'type', 'name', 'description', 'attributes']);
  const weg = new Set(flat.elements.filter((e) => e.type === 'CR').map((e) => e.id));
  const dazu = [
    { source: 'SYS-todo', target: 'REQ-exit-contract', type: 'compose' },
    { source: 'TEST-exit-contract', target: 'REQ-exit-contract', type: 'verify' },
    { source: 'TEST-add', target: 'SCHEMA-cmdline', type: 'verify' },
    { source: 'TEST-add', target: 'SCHEMA-todos', type: 'verify' },
  ];
  return {
    nodes: flat.elements.filter((e) => !weg.has(e.id)).map((e) => ({
      uid: e.id, type: e.type, name: e.name ?? e.id, description: e.description ?? '',
      attributes: {
        ...(e.attributes ?? {}),
        ...Object.fromEntries(Object.entries(e).filter(([k]) => !KNOWN.has(k))),
        ...(e.type === 'FLOW' ? { sync: 'sync' } : {}),
        ...(e.type === 'FUNC' ? { realRef: { file: `src/${e.id}.ts`, symbol: 'f', lang: 'ts' } } : {}),
        ...(e.type === 'TEST' ? { testRefs: [{ file: `tests/${e.id}.test.ts`, tool: 'vitest' }] } : {}),
        ...(e.type === 'SCHEMA' ? { realRef: { file: `src/${e.id}.ts`, symbol: 'Vertrag', lang: 'ts' } } : {}),
      },
    })),
    edges: [...flat.traces, ...dazu].filter((t) => !weg.has(t.source) && !weg.has(t.target))
      .map((t) => ({ sourceId: t.source, targetId: t.target, edgeType: t.type, attributes: ('label' in t && t.label) ? { label: t.label } : {} })),
  } as never;
}

beforeEach(async () => {
  repoRoot = mkdtempSync(join(tmpdir(), 'gc-next-'));
  mkdirSync(join(repoRoot, '.graphcode'), { recursive: true });
  harness = await createHarness({ repoRoot, scope: { workspaceId: 'w', systemId: 's' } });
  await harness.initialize();
  tools = bindToolsToHarness({ harness });
});
afterEach(async () => {
  await harness.close();
  rmSync(repoRoot, { recursive: true, force: true });
});

describe('CR-GC-1169: offene Punkte an der angewandten Mutation, fuer den Agenten', () => {
  it('Kaltstart: nach dem System steht die Aufgabe „Ablaeufe anlegen" in der Liste — kein `vorschlag`, kein `next`', async () => {
    const antwort = await mutiere([SYS]);
    expect(antwort.success).toBe(true);
    expect(antwort).not.toHaveProperty('next');
    expect(antwort).not.toHaveProperty('vorschlag');
    expect(punkte(antwort).map((p) => p.satz)).toContain(VORSCHLAG_SEED['seed:uc']);
  });

  it('Ausbau: die Liste nennt die Fund-Elemente mit Namen, der Satz ist der aus RULE_HELP und traegt keinen Auftrag', async () => {
    await mutiere([SYS]);
    await mutiere([knoten('UC-a', 'UC', 'Bestellung annehmen', 'Der Kunde gibt eine Bestellung auf.'), kante('SYS-s', 'compose', 'UC-a')]);
    const antwort = await mutiere([knoten('ACTOR-k', 'ACTOR', 'Kunde', 'Eine Person, die bestellt.')]);
    expect(antwort.success).toBe(true);
    const liste = punkte(antwort);
    const mitName = liste.filter((p) => p.satz.includes('Bestellung annehmen'));
    expect(mitName.length).toBeGreaterThan(0);
    for (const p of mitName) {
      // Der Satz gehoert zur Regel des Punktes (CR-GC-730) — RULE_HELP ist die Quelle (CR-GC-733).
      expect(p.satz).toBe(RULE_HELP[p.ruleId].vorschlag!.replace('{n}', 'Bestellung annehmen'));
    }
    for (const p of liste) for (const muster of KEIN_AUFTRAG) expect(p.satz, `${p.ruleId} ${muster}`).not.toMatch(muster);
    // Der Arbeitsauftrag bleibt bei graph_generate: dort steht der volle Imperativ.
    const gen = await tools.graph_generate.handler({});
    expect(gen.prompt).toMatch(/Fix:|graph_/);
  });

  it('CR-GC-731: UC-02 nennt die fehlenden Funktionen, auch wenn der Nutzer schon an Datenfluesse angebunden ist', async () => {
    await mutiere([SYS]);
    await mutiere([knoten('UC-a', 'UC', 'Bestellung annehmen', 'Der Kunde gibt eine Bestellung auf.'), kante('SYS-s', 'compose', 'UC-a')]);
    const antwort = await mutiere([knoten('ACTOR-k', 'ACTOR', 'Kunde', 'Eine Person, die bestellt.')]);
    const uc02 = punkte(antwort).find((p) => p.ruleId === 'UC-02');
    expect(uc02).toBeDefined();
    expect(uc02!.satz).toContain('Funktionen');
    expect(uc02!.satz).toContain('Bestellung annehmen');
  });

  it('nicht auf der Probe und nicht auf der Ablehnung — dort ist das Urteil der Kanal', async () => {
    expect(await mutiere([SYS], true)).not.toHaveProperty('offenePunkte');
    await mutiere([SYS]);
    // Eine illegale Kante (R-18) wird abgelehnt.
    const abgelehnt = await mutiere([knoten('MOD-m', 'MOD', 'M', 'Ein Modul.'), kante('SYS-s', 'verify', 'MOD-m')]);
    expect(abgelehnt.success).toBe(false);
    expect(abgelehnt).not.toHaveProperty('offenePunkte');
  });

  it('ein offener Punkt, der PDR haelt, traegt PDR als Marke — die Marke ist die aus graph_readiness', async () => {
    await mutiere([SYS]);
    await mutiere([knoten('UC-a', 'UC', 'Bestellung annehmen', 'Der Kunde gibt eine Bestellung auf.'), kante('SYS-s', 'compose', 'UC-a')]);
    await mutiere([knoten('ACTOR-k', 'ACTOR', 'Kunde', 'Eine Person, die bestellt.')]);
    const antwort = await mutiere([knoten('FCHAIN-a', 'FCHAIN', 'Kette Bestellung', 'Die Bestellung wird angenommen und geprueft.'), knoten('FUNC-a', 'FUNC', 'Bestellung pruefen', 'Prueft die Bestellung auf Vollstaendigkeit.'), kante('UC-a', 'compose', 'FCHAIN-a'), kante('FCHAIN-a', 'compose', 'FUNC-a')]);
    const liste = punkte(antwort);
    expect(liste.some((p) => p.marke === 'PDR')).toBe(true);
    // Dieselbe Quelle: die frueheste Marke von graph_readiness, in deren `holding` die Regel steht.
    const readiness = (await tools.graph_readiness.handler({ detail: true })) as { marks: { id: string; holding: { ruleId: string }[] }[] };
    for (const p of liste) {
      const erwartet = readiness.marks.find((m) => m.holding.some((h) => h.ruleId === p.ruleId))?.id ?? null;
      expect(p.marke, p.ruleId).toBe(erwartet);
    }
  });

  it('derselbe Punkt dreimal genannt und nicht befolgt: er steht weiter in der Liste, Zaehler 3 (vorher fiel er nach der zweiten Nennung)', async () => {
    await mutiere([SYS]);
    const gesehen: number[] = [];
    for (const n of [1, 2, 3]) {
      const antwort = await mutiere([knoten(`UC-${n}`, 'UC', `Ablauf ${n}`, `Der Kunde loest Ablauf ${n} aus.`), kante('SYS-s', 'compose', `UC-${n}`)]);
      const uc02 = punkte(antwort).find((p) => p.ruleId === 'UC-02');
      gesehen.push(uc02?.genannt ?? 0);
    }
    // UC-02 (Anwendungsfall ohne Akteur) steht ab dem ersten Anwendungsfall offen und wird in jeder Antwort genannt.
    expect(gesehen).toEqual([1, 2, 3]);
  });

  it('CR-GC-734 gedreht: ein Eintrittspunkt steht in jeder Antwort, die ihn zaehlt — auch beim vierten und fuenften Mal', () => {
    const graph = todoLocalV9();
    const memory = sitzungsgedaechtnis({});
    const zug = () => offen(graph, memory);
    const af01 = (liste: Punkt[]) => liste.find((p) => p.ruleId === 'AF-01');
    const zaehler: number[] = [];
    for (let i = 0; i < 5; i++) zaehler.push(af01(zug())?.genannt ?? 0);
    expect(zaehler).toEqual([1, 2, 3, 4, 5]);
    expect(af01(zug())!.satz).toBe('Führe das Einsatzkonzept (ConOps) durch.');
    // Der Autopilot bleibt unberuehrt: das Gedaechtnis hat nichts zurueckgestellt.
    expect([...memory.deferred]).toEqual([]);
  });

  it('je laenger aufgeschoben, desto weiter oben: hoeherer Zaehler zuerst', () => {
    const graph = todoLocalV9();
    const memory = sitzungsgedaechtnis({});
    const zug = () => offen(graph, memory);
    zug();
    zug();
    const liste = zug();
    expect(liste.length).toBeGreaterThan(1);
    expect(liste.map((p) => p.genannt)).toEqual([...liste.map((p) => p.genannt)].sort((a, b) => b - a));
    // Ein Punkt, der neu dazukommt (Zaehler 1), steht unter den bereits aufgeschobenen.
    const memory2 = sitzungsgedaechtnis({});
    const leer = { nodes: [], edges: [] } as never;
    const nach = offen(leer, memory2);
    expect(nach.every((p) => p.genannt === 1)).toBe(true);
  });

  it('ein erledigter Punkt verschwindet, kommt er wieder, zaehlt er neu', async () => {
    await mutiere([SYS]);
    const a1 = await mutiere([knoten('UC-1', 'UC', 'Ablauf 1', 'Der Kunde loest Ablauf 1 aus.'), kante('SYS-s', 'compose', 'UC-1')]);
    const a2 = await mutiere([knoten('UC-2', 'UC', 'Ablauf 2', 'Der Kunde loest Ablauf 2 aus.'), kante('SYS-s', 'compose', 'UC-2')]);
    expect(punkte(a1).find((p) => p.ruleId === 'UC-02')?.genannt).toBe(1);
    expect(punkte(a2).find((p) => p.ruleId === 'UC-02')?.genannt).toBe(2);
    // Akteur an beide Ablaeufe ueber den legalen Weg ist viel Arbeit; die UCs zu loeschen schliesst den Befund.
    const a3 = await mutiere([{ op: 'delete-node', uid: 'UC-1' }, { op: 'delete-node', uid: 'UC-2' }]);
    expect(punkte(a3).find((p) => p.ruleId === 'UC-02')).toBeUndefined();
    const a4 = await mutiere([knoten('UC-3', 'UC', 'Ablauf 3', 'Der Kunde loest Ablauf 3 aus.'), kante('SYS-s', 'compose', 'UC-3')]);
    expect(punkte(a4).find((p) => p.ruleId === 'UC-02')?.genannt).toBe(1);
  });

  it('solange ein Kern-Befund die naechste Marke haelt, steht kein Analyse-Eintrittspunkt in der Liste', async () => {
    await mutiere([SYS]);
    const antwort = await mutiere([knoten('UC-a', 'UC', 'Bestellung annehmen', 'Der Kunde gibt eine Bestellung auf.'), kante('SYS-s', 'compose', 'UC-a')]);
    // Vorbedingung: der Eintrittspunkt IST offen — die Fokusmenge des Schritts fuehrt ihn.
    const fokus = takeSteeringSnapshot({ graph: harness.getGraph(), policy: harness.getMetricPolicy() }).focus.map((v) => v.rule_id);
    expect(fokus.some((id) => eintritte.includes(id))).toBe(true);
    expect(fokus.some((id) => !eintritte.includes(id))).toBe(true);
    expect(punkte(antwort).filter((p) => eintritte.includes(p.ruleId))).toEqual([]);
  });

  it('ist der Kern fertig, stehen die Eintrittspunkte als Batch in der Liste', () => {
    const liste = offen(todoLocalV9(), sitzungsgedaechtnis({}));
    expect(liste.map((p) => p.ruleId)).toEqual(['AF-01', 'AF-02', 'AF-03', 'AF-04']);
  });

  it('CR-GC-733: die Saetze je Regel kommen aus den contracts (Regelmatrix ist SSOT); hier nur Kaltstart-Stufen', () => {
    // Menge und Form der Regel-Saetze prueft der Smeagol-Check in contracts (CR-SM-384); graphcode faellt beim
    // Laden, wenn einer fehlt (OHNE_VORSCHLAG in next-step.ts).
    expect(Object.keys(VORSCHLAG_SEED).sort()).toEqual(Object.keys(SEED_STAGES).map((s) => `seed:${s}`).sort());
    for (const satz of Object.values(VORSCHLAG_SEED)) for (const muster of KEIN_AUFTRAG) expect(satz, String(muster)).not.toMatch(muster);
  });

  it('der Prompt des Schritts weist die Liste dem Agenten zu, nicht dem Nutzer', async () => {
    await mutiere([SYS]);
    const host = await tools.graph_generate.handler({});
    expect(host.prompt).toContain('die Liste `offenePunkte` an der Mutationsantwort ist für dich');
    expect(host.prompt).not.toContain('für den Nutzer');
  });

  it('die Beschreibung des Werkzeugs sagt dem Agenten, dass die Liste fuer ihn ist', () => {
    const text = tools.graph_mutate.description;
    expect(text).toContain('offenePunkte');
    expect(text).not.toMatch(/for the user, not for you/);
  });
});
