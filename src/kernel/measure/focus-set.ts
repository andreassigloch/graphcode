/**
 * focus-set.ts — die Fokusmenge: welche Funde die Steuerung ueberhaupt zeigt (CR-GC-593/594/598).
 *
 * Bis CR-GC-598 stand die Filterung in `generate.ts`, und `blockingErrors` kam ungefiltert aus dem
 * 74-Regel-Steuerungsstrom. Folge im Rewind-Lauf opus5-12: die Probe meldete "blockingErrors 0 → 8"
 * fuer S/O/D-Attribute — das waren FM-03-Fehler, die am Gate nicht blockten (damals `gating: false`) und
 * abnehmbar sind. Der Agent liess FM-01 deshalb offen. Zwei Definitionen derselben Frage.
 *
 * Jetzt eine, im Kernel, damit Schritt (generate), Probe (steeringDelta) und Bericht sie teilen:
 *   1. nur Regeln, die das GATE auswertet (SE_DESCRIPTOR.rules);
 *   2. keine info-Regeln;
 *   3. keine abgenommenen Funde der abnehmbaren Klasse (acceptedFindings, CR-SM-349/CR-GC-594);
 *   4. aus der Eigentuemer-Spalte (contracts `taskOf`): der Kern sieht alles, was kein Arbeitsschritt
 *      ihm abnimmt; ein Arbeitsschritt sieht seine Regeln und seinen Eintrittspunkt.
 * Dazu ND-01/02: das Gate wertet Beinahe-Duplikate nie aus, CR-GC-287 hat sie aber ausdruecklich in den
 * Fokus gelegt (der Snapshot injiziert die Aehnlichkeit) — CR-GC-593 hatte das still zurueckgedreht.
 * `blockingErrors` = Fehler-Funde der Fokusmenge (ohne abgenommene). NICHT "blockt am Gate": das Gate
 * weist nur ab, was ein Zug NEU einfuehrt. Ein Fehler kann trotzdem im gespeicherten Graphen stehen —
 * als Altbestand, der ueber den Import-Port kam (ein Laden, kein Zug). Fuer Werte ausserhalb des
 * Element-Vertrags nennt ihn R-08 (CR-GC-786); er zaehlt hier mit.
 *
 * CR-GC-748 (contracts 11, CR-SM-395) — was hier NICHT mehr steht:
 *   - „Praesenz von Code nur, wenn etwas gebunden ist": das ist die FAELLIGKEIT (`isDue`), und sie
 *     haengt am Katalog. Eine Regel der Stufen 11 und 12 meldet nicht, bevor der Bau eroeffnet ist (ein
 *     offener Auftrag oder eine Bindung); die Fokusmenge bekommt nur faellige Befunde zu sehen und
 *     fragt den Zustand kein zweites Mal ab.
 *   - die Regelsets der Analysen und der Arbeitsschritt `realisierung`: FM-, MS-, CR-R- und
 *     Bindungsregeln gehoeren seit der gekuerzten Zuordnung dem Kern. Sie schweigen, solange es ihre
 *     Elemente nicht gibt; danach ordnet sie die Stufe (generate.ts).
 *   - „abnehmbar je Task": eine Menge, s. `ABNEHMBAR`.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import {
  acceptedRuleIds,
  ALL_RULE_DEFS,
  taskOf,
  TASK_ENTRY,
  RULE_TASKS,
  STAGE_SETS,
  OntologyGraph,
  RuleViolation,
} from '@sigloch/contracts/se';

/** Verlangt die Regel ein Analyse-Artefakt? Die Rolle steht an der Regeldefinition (CR-SM-395). */
export const istAnalyse = (ruleId: string): boolean => ANALYSEN.has(ruleId);
const ANALYSEN: ReadonlySet<string> = new Set(ALL_RULE_DEFS.filter((r) => r.role === 'analysis').map((r) => r.id));

/**
 * Abnehmbar ueber die Analysen hinaus — einzeln begruendet (CR-GC-748). Massstab wie in CR-GC-594:
 * nur, was IM MODELL nicht erfuellbar ist. Geprueft und NICHT mehr abnehmbar:
 *   - R-19, R-20, R-26 (Bindung): sie standen hier, weil sie im Entwurf feuerten. Sie sind erst
 *     faellig, wenn der Bau eroeffnet ist — dann sind ihre Befunde die Arbeitsliste, nichts zum Abnehmen.
 *   - R-32 (Vertragstest je Schema): gilt seit CR-SM-396 fuer jedes Schema, auch im Entwurf — ein TEST
 *     mit verify auf das Schema schliesst den Befund im Modell.
 *   - MS-01 (Meilenstein ohne Auftrag), CR-R01 (Auftrag ohne Umfang): beide schliesst ein Zug im
 *     Modell — Auftrag zuordnen, Umfang verbinden, oder das Element loeschen.
 */
export const ABNEHMBAR_BEGRUENDET: Readonly<Record<string, string>> = {
  'FM-03': 'Verlangt einen BESTANDENEN Testlauf (`result: passed`); den gibt es erst mit Code, die Regel ist aber faellig, sobald es ein hohes Risiko gibt.',
};

/**
 * Was mit Begruendung abgenommen werden darf (CR-GC-594, neu gefasst CR-GC-748): die Regeln mit Rolle
 * `analysis`, die Eintrittsregeln der Analysen (`TASK_ENTRY` — der Bauplan AF-05 traegt die Rolle
 * `existence`, ist aber als Analyse abnehmbar: „Bau nicht beauftragt") und die begruendeten Ausnahmen.
 * Architekturregeln stehen nicht darin — heute darf sie niemand abnehmen. Eine Menge fuer Kern und
 * Arbeitsschritt: die Regeln der Analysen stehen jetzt im Kern, dort werden sie abgenommen.
 */
export const ABNEHMBAR: ReadonlySet<string> = new Set([
  ...ANALYSEN,
  ...Object.values(TASK_ENTRY).filter((e): e is string => e !== null),
  ...Object.keys(ABNEHMBAR_BEGRUENDET),
]);

/** SCHEMA-abnehmbare-regeln: was abgenommen werden darf und welche davon einzeln begründet sind. */
export const AbnehmbareRegelnSchema = z.object({ regeln: z.array(z.string()), begruendet: z.array(z.string()) });

/** Die Menge hinter `ABNEHMBAR`, für die Nutzer außerhalb dieses Funktionsblocks (CR-GC-1259). */
export function abnehmbareRegeln(): z.infer<typeof AbnehmbareRegelnSchema> {
  return AbnehmbareRegelnSchema.parse({ regeln: [...ABNEHMBAR], begruendet: Object.keys(ABNEHMBAR_BEGRUENDET) });
}

const GATE_RULES = new Set((SE_DESCRIPTOR.rules ?? []).map((r) => r.id));
/** CR-GC-287: vom Gate nie ausgewertet, von der Steuerung bewusst im Kern gezeigt. */
const STEERING_ONLY_KERN: ReadonlySet<string> = new Set(['ND-01', 'ND-02']);

const STUFE = new Map(ALL_RULE_DEFS.map((r) => [r.id, r.stage]));

/** Anfrage von `befundEinordnen`: der Graph mit den Traegern der Abnahmen und die Befunde (nur Regel, Element, Schwere). */
export const BefundEinordnenAnfrageSchema = z.object({
  og: OntologyGraph,
  violations: z.array(RuleViolation.pick({ rule_id: true, element_id: true, severity: true })),
});

/** Antwort von `befundEinordnen`: je Befund der Anfrage eine Einordnung, in derselben Reihenfolge. */
export const BefundEinordnungSchema = z.array(
  z.object({
    zaehlt: z.boolean(),
    abgenommen: z.boolean(),
    blockiert: z.boolean(),
    rang: z.number().int().min(0),
  }),
);

/**
 * Die Einordnung eines Befunds — die EINE Stelle fuer Fokusmenge, Messpunkt, Schritt, offene Punkte und
 * rules_get_violations (CR-GC-1231, vorher `zaehlt`, `abgenommenIn`, `blockingOf`, `stufenRang`):
 *   - `zaehlt`: die Regel steht im Gate-Katalog oder ist ND — dieselbe Menge, aus der Marken, Bericht und Viewer
 *     zaehlen (CR-GC-766). Die Textregeln der Anforderungsqualitaet (BQ) melden nur in ihrem Arbeitsschritt.
 *   - `abgenommen`: die Regel ist abnehmbar (`ABNEHMBAR`) UND ihr Traeger fuehrt sie in `acceptedRuleIds`; ohne
 *     Traeger im Graphen gilt das SYS (CR-GC-1053).
 *   - `blockiert`: ein Fehler, der nicht abgenommen ist (Rewind opus5-12: 0 → 8 durch FM-03).
 *   - `rang`: die Stufe der Regel (CR-GC-749). `immer` gilt an jeder Stufe, also vor der ersten (0); eine Regel, die
 *     der Katalog nicht kennt, hat keine Stufe und steht hinten.
 */
export function befundEinordnen({ og, violations }: z.infer<typeof BefundEinordnenAnfrageSchema>): z.infer<typeof BefundEinordnungSchema> {
  const byId = new Map(og.elements.map((e) => [e.id, e]));
  const sys = og.elements.find((e) => e.type === 'SYS');
  return violations.map(({ rule_id, element_id, severity }) => {
    const traeger = byId.get(element_id) ?? sys;
    const abgenommen = !!traeger && ABNEHMBAR.has(rule_id) && acceptedRuleIds(traeger).has(rule_id);
    const stufe = STUFE.get(rule_id);
    return {
      zaehlt: GATE_RULES.has(rule_id) || STEERING_ONLY_KERN.has(rule_id),
      abgenommen,
      blockiert: severity === 'error' && !abgenommen,
      rang: stufe === undefined ? STAGE_SETS.length + 1 : stufe === 'immer' ? 0 : stufe,
    };
  });
}

/** Anfrage von `focusViolations`: Graph, Befunde und Arbeitsschritt (ohne Angabe der Kern). */
export const FocusViolationsAnfrageSchema = z.object({
  og: OntologyGraph,
  violations: z.array(RuleViolation),
  task: z.enum(RULE_TASKS).optional(),
});

/** Antwort von `focusViolations`: die Befunde der Fokusmenge. */
export const FocusViolationsAntwortSchema = z.array(RuleViolation);

/**
 * Die Fokusmenge eines Graphen fuer einen Arbeitsschritt (CR-GC-600/601). Kern: die Regeln des
 * Gate-Katalogs (dazu ND), die kein Arbeitsschritt ihm abnimmt. Arbeitsschritt: seine Regeln (heute nur
 * die Textqualitaet der Anforderungen) und sein Eintrittspunkt (CR-GC-603) — eine Analyse ist erst
 * durch, wenn ihre Eintrittsregel schweigt oder abgenommen ist. In beiden Faellen ohne info und ohne
 * abgenommene Funde.
 */
export function focusViolations({ og, violations, task = 'kern' }: z.infer<typeof FocusViolationsAnfrageSchema>): z.infer<typeof FocusViolationsAntwortSchema> {
  const einordnung = befundEinordnen({ og, violations });
  const eintritt = task === 'kern' ? null : TASK_ENTRY[task];
  return violations.filter((v, i) => {
    if (v.severity === 'info' || einordnung[i]!.abgenommen) return false;
    return task === 'kern' ? taskOf(v.rule_id) === 'kern' && einordnung[i]!.zaehlt : taskOf(v.rule_id) === task || v.rule_id === eintritt;
  });
  // CR-SM-353 / CR-GC-605: kein error → warning-Mapping mehr. Seit `error` die Gate-Wirkung IST,
  // wird die Schwere durchgereicht, nicht umgeschrieben.
}
