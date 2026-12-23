/**
 * Die eine eingefrorene Kopie des Selbstmodells fuer Tests (CR-GC-1176, Konzept
 * tests-ohne-unnoetige-abhaengigkeiten, Gruppe B).
 *
 * Ein Test, dessen Gegenstand nicht das Modell selbst ist, liest diese Kopie und nie
 * `docs/graph/graphcode.graph.json`: Waechst das Modell oder wird es sauber, bleibt er gruen
 * (se-test Punkt 7). Die Kopie wird nicht nachgezogen; ein Test, der mehr Material braucht,
 * bekommt eine neue Kopie unter neuem Datum, die alte bleibt fuer die anderen.
 * Stand der Kopie: Snapshot vom 2026-12-23 (graphVersion in der Datei).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Absoluter Pfad der Kopie; geeignet fuer `openMeasured({ graph })` und fuer `readFileSync`. */
export const MODELL_KOPIE = join(__dirname, '..', 'fixtures', 'graphcode-2026-12-23.graph.json');

/** Die Kopie als geparstes Snapshot-Objekt (`elements`, `traces`, `graphVersion`). */
export function ladeModellKopie<T = { elements: Array<Record<string, unknown>>; traces: Array<Record<string, unknown>> }>(): T {
  return JSON.parse(readFileSync(MODELL_KOPIE, 'utf8')) as T;
}
