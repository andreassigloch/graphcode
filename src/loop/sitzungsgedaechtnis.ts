/**
 * sitzungsgedaechtnis.ts — was sich eine Sitzung zwischen zwei Werkzeugaufrufen merkt (CR-GC-1233).
 *
 * Vorher lagen drei Zustaende in drei Dateien: der Fokus des Autopiloten (CR-GC-596), die Zaehler der offenen
 * Punkte (CR-GC-1169) und der letzte Aufruf von graph_suggest (CR-GC-934). Geteilter Zustand steht jetzt an EINER
 * Stelle und mit Vertrag im Modell. Es ist Laufzustand, kein Modellinhalt: er lebt so lange wie der Harness.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import { RULE_TASKS } from '@sigloch/contracts/se';
import { SteerOptimumSchema, SteerStateSchema } from './stagnation.js';

export const SitzungsgedaechtnisSchema = z.strictObject({
  /** CR-GC-601: der Task, in dem die Sitzung gerade arbeitet — sie bleibt darin, bis graph_generate ohne task. */
  task: z.enum(RULE_TASKS),
  /** Der zuletzt ausgelieferte Fokus, die Graph-Version dazu und wie oft er nach einem Zug wiederkam. */
  last: z.strictObject({ key: z.string(), version: z.number(), repeats: z.number() }).nullable(),
  /** Fund-Sets, die nach zwei Zuegen noch standen (CR-GC-606) — fuer diese Sitzung zurueckgestellt, ohne Doppel. */
  deferred: z.array(z.string()),
  /** CR-GC-608: Steuerzustaende rund um Steuerzuege, je mit Graph-Version. */
  steerVerlauf: z.array(z.strictObject({ ...SteerStateSchema.shape, version: z.number() })),
  /** CR-GC-608: erreichtes lokales Optimum — die Steuerregeln verlassen den Fokus. */
  steerOptimum: SteerOptimumSchema.nullable(),
  /** CR-GC-1169: wie oft ein offener Punkt (je Regel) schon genannt wurde; ein erledigter verliert seinen Zaehler. */
  genannt: z.record(z.string(), z.number()),
  /** CR-GC-934: Modellstand und Befundmenge beim letzten Aufruf von graph_suggest; null = noch nicht gerufen. */
  suggestAufruf: z
    .strictObject({ graphVersion: z.number(), befunde: z.array(z.strictObject({ ruleId: z.string(), elementId: z.string() })) })
    .nullable(),
});
export type Sitzungsgedaechtnis = z.infer<typeof SitzungsgedaechtnisSchema>;

const jeSitzung = new WeakMap<object, Sitzungsgedaechtnis>();

/** Das Gedaechtnis einer Sitzung — je Harness genau eins. Zurueck geht der lebende Stand: wer ihn aendert, aendert ihn fuer alle. */
export function sitzungsgedaechtnis(harness: object): Sitzungsgedaechtnis {
  let g = jeSitzung.get(harness);
  if (!g) {
    g = SitzungsgedaechtnisSchema.parse({
      task: 'kern', last: null, deferred: [], steerVerlauf: [], steerOptimum: null, genannt: {}, suggestAufruf: null,
    });
    jeSitzung.set(harness, g);
  }
  return g;
}
