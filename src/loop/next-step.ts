/**
 * next-step.ts — die offenen Punkte an der angewandten Mutation: das Gummiband (CR-GC-1169).
 *
 * Vorher (CR-GC-729) fuhr hier als `vorschlag` EIN Satz mit, an den Nutzer gerichtet; ein Client-Plugin
 * legte ihn ins Eingabefeld, der Agent durfte ihn nicht sehen (CR-GC-732), und ein Eintrittspunkt fiel nach
 * zwei Nennungen heraus (CR-GC-734). Zwei Stellen steuerten und widersprachen sich: gemessen in Probe I
 * (2026-10-03) schlug graphcode ConOps vor, waehrend der Agent die Module baute; Frontier B sah den
 * Vorschlag viermal und befolgte ihn nie. Entscheid des Autors 2026-12-21: der Agent steuert, graphcode ist
 * das Gummiband. Er darf einen Punkt aufschieben, nicht ignorieren; am Ebenenende (der Marke) zieht ihn das
 * Gummiband zurueck aufs Gleis.
 *
 * Darum jetzt eine LISTE an den Agenten, kein Imperativ und nichts fuers Eingabefeld: je offenem Punkt
 * (einer Regel) der Satz aus `RULE_HELP[id].vorschlag`, wie oft er schon genannt wurde und welche Marke er
 * haelt. Ein Punkt verschwindet nur, wenn sein Befund weg ist oder mit acceptedFindings abgenommen
 * (die Fokusmenge fuehrt ihn dann nicht mehr). Je haeufiger genannt, desto weiter oben. Die
 * Analyse-Eintrittspunkte (AF-01..) stehen erst darin, wenn kein Kern-Befund die naechste Marke mehr
 * haelt — als Batch am Ebenenende, nicht Zug fuer Zug.
 *
 * Der Arbeitsauftrag an den Agenten bleibt `graph_generate` (Fix-Vorlagen, Werkzeugaufrufe, Abnahme) — die
 * Liste nennt nur, was offen ist, nicht wie es zu loesen ist. Die Marken rechnet nicht diese Datei: sie
 * kommen aus `computeMarks` des Clients, derselben Funktion wie `graph_readiness.marks`.
 *
 * Nur nach ANGEWANDTER Mutation ueber die Leitung: bei `dryRun` und bei Ablehnung ist das Urteil
 * der Kanal.
 *
 * @author andreas@siglochconsulting
 */
import { GraphSchema, type Graph } from '@sigloch/graph-api-core';
import { ALL_RULE_DEFS, Mark, MetricPolicySchema, RULE_HELP, TASK_ENTRY, taskOf, type RuleTask } from '@sigloch/contracts/se';
import { z } from 'zod/v4';
import { STEER_RULES } from '@sigloch/se-engine';
import { takeSteeringSnapshot } from '../kernel/measure/steering-snapshot.js';
import { befundEinordnen } from '../kernel/measure/focus-set.js';
import { computeMarks } from '../kernel/measure/readiness.js';
import { SEED_RULE } from './generate-step-core.js';
import { generationStep } from './generate.js';
import { loadTargetProfile } from './target-profile.js';
import { SitzungsgedaechtnisSchema, type Sitzungsgedaechtnis } from './sitzungsgedaechtnis.js';
import { stepWithMemory } from './stagnation.js';

/**
 * Ein offener Punkt fuer den AGENTEN (SCHEMA-mutate-answer traegt ihn als `offenePunkte`): der Satz aus
 * `RULE_HELP[ruleId].vorschlag`, wie oft die Antworten ihn schon genannt haben (`genannt`, mit dieser mitgezaehlt)
 * und die erste Marke, die er haelt (`marke`, aus denselben Befunden wie `graph_readiness.marks`; null, wenn er
 * keine haelt). Der Agent darf ihn aufschieben, nicht uebergehen: er steht, bis er erledigt oder mit
 * `acceptedFindings` abgenommen ist. Hier und nicht in der Oberflaeche definiert: die Schichten zeigen nicht nach oben.
 */
export const OffenerPunktSchema = z.strictObject({
  ruleId: z.string(),
  satz: z.string(),
  genannt: z.number().int().positive(),
  marke: Mark.nullable(),
});
export type OffenerPunkt = z.infer<typeof OffenerPunktSchema>;

type Task = Exclude<RuleTask, 'kern'>;

/** Die Analysen in der Sprache des Nutzers. */
const ANALYSE: Record<Task, string> = {
  conops: 'das Einsatzkonzept (ConOps)',
  trade: 'den Variantenvergleich (Trade-off)',
  irr: 'das Annahmen-Review',
  fmea: 'die Fehlerbetrachtung (FMEA)',
  plan: 'den Bauplan',
  anforderungsqualitaet: 'die Prüfung der Anforderungsqualität',
};

const TASK_OF_ENTRY = new Map(
  (Object.entries(TASK_ENTRY) as [Task, string | null][]).filter(([, e]) => e).map(([t, e]) => [e as string, t]),
);

/**
 * Die Saetze je Kern-Regel stehen seit CR-SM-384 in den contracts (`RULE_HELP[id].vorschlag`, CR-GC-733): die
 * Regelmatrix ist SSOT fuer alle Texte einer Regel, und der Smeagol-Check dort haelt Menge und Form (jede
 * Kern-Regel ohne info und ohne Eintrittspunkt hat einen Satz; kein Werkzeug, kein Fix, keine Regel-ID). Hier
 * steht nur, was keine Regel ist: Kaltstart, Analysen, Freigabe, Festgefahren.
 *
 * Startpruefung statt Wurf nach dem Schreiben (Probe G, CR-GC-730): fehlt einer fokusfaehigen Regel der Satz —
 * nur bei einer contracts-Version unter dem Peer-Floor moeglich —, faellt der Host beim Laden, nicht die
 * Mutation nach dem Persistieren.
 */
const OHNE_VORSCHLAG = ALL_RULE_DEFS
  .filter((r) => taskOf(r.id) === 'kern' && r.severity !== 'info' && !TASK_OF_ENTRY.has(r.id) && !RULE_HELP[r.id]?.vorschlag)
  .map((r) => r.id);
if (OHNE_VORSCHLAG.length > 0) {
  throw new Error(`CR-GC-733: RULE_HELP ohne vorschlag fuer ${OHNE_VORSCHLAG.join(', ')} — contracts >= 10.14 noetig`);
}

/** Der Kaltstart je Stufe (SEED_STAGES): die Saetze, solange noch keine Struktur begonnen ist. */
export const VORSCHLAG_SEED: Record<string, string> = {
  'seed:sys': 'Lege das System an: Zweck und Grenze.',
  'seed:uc': 'Lege die Abläufe (Use Cases) des Systems an.',
  'seed:actor': 'Lege die Nutzer (Akteure) an und verbinde sie mit den Abläufen.',
};


function namen(graph: Graph, uids: readonly string[]): string {
  const byUid = new Map(graph.nodes.map((n) => [n.uid, n.name]));
  return uids.map((u) => byUid.get(u) ?? u).join(', ');
}

function mitNamen(vorlage: string, graph: Graph, uids: readonly string[]): string {
  return vorlage.replace('{n}', namen(graph, uids));
}

/** Der Satz eines Punktes: Eintrittspunkt einer Analyse, Kaltstart-Fassung oder `RULE_HELP` mit den Namen der Funde. */
function satzDes(regel: string, graph: Graph, uids: readonly string[]): string {
  const eintritt = TASK_OF_ENTRY.get(regel);
  if (eintritt) return `Führe ${ANALYSE[eintritt]} durch.`;
  // Kaltstart (CR-GC-559): ohne begonnene Struktur gelten die gemessenen Saetze der Stufen.
  const strukturBegonnen = graph.nodes.some((n) => n.type === 'FUNC' || n.type === 'MOD');
  if (!strukturBegonnen) {
    if (regel === SEED_RULE.sys) return VORSCHLAG_SEED['seed:sys'];
    if (regel === SEED_RULE.uc) return VORSCHLAG_SEED['seed:uc'];
    if (regel === SEED_RULE.actor && !graph.nodes.some((n) => n.type === 'ACTOR')) return VORSCHLAG_SEED['seed:actor'];
  }
  const vorlage = RULE_HELP[regel]?.vorschlag;
  if (!vorlage) throw new Error(`CR-GC-733: kein Vorschlag für Regel ${regel}`);
  return mitNamen(vorlage, graph, uids);
}

/** Wie viele Fund-Elemente der Satz eines Punktes nennt — das Fenster des Schritts. */
const NAMEN_JE_PUNKT = 3;

const REGEL = new Map(ALL_RULE_DEFS.map((r) => [r.id, r]));

/** Anfrage von `offenePunkteNachAnwendung`: der Stand nach dem Zug und das Gedaechtnis der Sitzung. */
export const OffenePunkteAnfrageSchema = z.strictObject({
  graph: GraphSchema,
  policy: MetricPolicySchema,
  /** Schwelle des Fokus (Harness-Konfiguration), wie bei graph_generate. */
  threshold: z.number(),
  /** Wurzel des Repos: dort liegt das Zielprofil. */
  repoRoot: z.string(),
  graphVersion: z.number(),
  gedaechtnis: SitzungsgedaechtnisSchema,
});
/** Der Graph kommt als `Graph`, das Gedaechtnis ist der lebende Stand: gerechnet wird auf beiden, nicht auf Kopien. */
export type OffenePunkteAnfrage = Omit<z.input<typeof OffenePunkteAnfrageSchema>, 'graph' | 'gedaechtnis'> & {
  graph: Graph;
  gedaechtnis: Sitzungsgedaechtnis;
};
/** Antwort: je offener Regel ein Punkt, der am oeftesten genannte zuerst. */
export const OffenePunkteSchema = z.array(OffenerPunktSchema);

/**
 * Die offenen Punkte nach einer angewandten Mutation — aus derselben Fokusmenge wie der Schritt von
 * `graph_generate` (abgenommene Funde fehlen dort), die Marken aus `computeMarks` ueber denselben Befunden
 * (abgenommene halten ihre Marke weiter, wie in graph_readiness).
 *
 * Zuerst meldet sich der Zug im Gedaechtnis des Autopiloten (CR-GC-596/606): derselbe Schritt wie bei
 * `graph_generate`, dieselbe Zaehlung der Wiederholungen. Der Schritt selbst geht nirgends hin — der Agent bekommt
 * ihn nur von `graph_generate`; die Liste stellt nichts zurueck, sie liest das Steuer-Optimum und fuehrt den Zaehler.
 */
export function offenePunkteNachAnwendung(anfrage: OffenePunkteAnfrage): OffenerPunkt[] {
  const { policy, threshold, repoRoot, graphVersion } = OffenePunkteAnfrageSchema.parse(anfrage);
  const { graph, gedaechtnis: memory } = anfrage;
  const profile = loadTargetProfile(repoRoot);
  stepWithMemory(memory, graphVersion, (defer, optimum) =>
    generationStep({ graph, policy, threshold, defer, profile, task: memory.task, steerOptimum: optimum }),
  );
  const snap = takeSteeringSnapshot({ graph, policy });
  const einordnung = befundEinordnen({ og: snap.og, violations: snap.violations });
  const rangDer = new Map(snap.violations.map((v, i) => [v.rule_id, einordnung[i]!.rang]));
  const marks = computeMarks(
    snap.violations
      .filter((_, i) => einordnung[i]!.zaehlt)
      .map((v) => ({ ruleId: v.rule_id, severity: v.severity, elementId: v.element_id, message: v.message })) as Parameters<typeof computeMarks>[0],
  );
  const steuer: readonly string[] = STEER_RULES;
  const offen = snap.focus
    // Abgleich-Regeln (RC) stellen kein Fenster; am lokalen Optimum verlassen die Steuerregeln die Liste (CR-GC-608).
    // Die Regeln, fuer die der Katalog einen Satz verlangt (OHNE_VORSCHLAG): eine info-Regel hat keinen, auch wenn ihr Befund dynamisch als Warnung steht (MT-04).
    .filter((v) => REGEL.get(v.rule_id) !== undefined && REGEL.get(v.rule_id)!.profile !== 'conformance' && REGEL.get(v.rule_id)!.severity !== 'info')
    .filter((v) => !(memory.steerOptimum && steuer.includes(v.rule_id)));
  const regeln = [...new Set(offen.map((v) => v.rule_id))];
  const markeDer = (regel: string): OffenerPunkt['marke'] => marks.find((m) => m.holding.some((h) => h.ruleId === regel))?.id ?? null;

  // Analysen als Batch am Ebenenende: solange ein Kern-Befund die naechste Marke haelt, stehen sie nicht da.
  const naechste = marks.find((m) => !m.reached);
  const kernHaeltNaechste = !!naechste && regeln.some((r) => !TASK_OF_ENTRY.has(r) && naechste.holding.some((h) => h.ruleId === r));
  const gelistet = regeln.filter((r) => !(TASK_OF_ENTRY.has(r) && kernHaeltNaechste));

  const vorher = new Map(Object.entries(memory.genannt));
  // Ein offener, aber (noch) nicht genannter Punkt behaelt seinen Zaehler; ein erledigter verliert ihn.
  const nachher = new Map(regeln.filter((r) => vorher.has(r)).map((r) => [r, vorher.get(r)!]));
  for (const r of gelistet) nachher.set(r, (vorher.get(r) ?? 0) + 1);
  memory.genannt = Object.fromEntries(nachher);

  const schwere = (regel: string): number => Math.min(...offen.filter((v) => v.rule_id === regel).map((v) => (v.severity === 'error' ? 0 : v.severity === 'warning' ? 1 : 2)));
  return gelistet
    .sort((a, b) => nachher.get(b)! - nachher.get(a)! || rangDer.get(a)! - rangDer.get(b)! || schwere(a) - schwere(b) || a.localeCompare(b))
    .map((regel) => {
      const uids = [...new Set(offen.filter((v) => v.rule_id === regel).map((v) => v.element_id))].sort().slice(0, NAMEN_JE_PUNKT);
      return { ruleId: regel, satz: satzDes(regel, graph, uids), genannt: nachher.get(regel)!, marke: markeDer(regel) };
    });
}
