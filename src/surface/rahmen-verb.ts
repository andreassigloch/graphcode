/**
 * `graphcode rahmen` (CR-GC-1257): der Code darf nur, was das Modell ihm erlaubt. Rahmen aus dem Snapshot,
 * Prüfung je Quelldatei durch den TypeScript-Adapter, Aufrufe und Bindung durch den Abgleich (RC-01/12/13).
 * Läuft im pre-commit und in der CI.
 *
 * @author andreas@siglochconsulting
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod/v4';
import { readCallScope } from '../kernel/call-edges.js';
import { conformanceEvaluation, extractCodeFacts, toOntologyGraph } from '../kernel/conformance.js';
import { leseSnapshot, snapshotPfad } from '../kernel/harness-import.js';
import { ModellDatei } from '../kernel/modell-datei.js';
import { pruefeRahmen } from '../projections/adapter-ts.js';
import { PruefErgebnisSchema, rahmenAbleiten, type Verstoss } from '../projections/rahmen.js';

export const RahmenOptionenSchema = z.strictObject({ repoRoot: z.string().min(1) });
export type RahmenOptionen = z.infer<typeof RahmenOptionenSchema>;

/** Das Ergebnis des Adapters, ergänzt um die Befunde des Abgleichs. */
export const RahmenBerichtSchema = z.strictObject({
  ...PruefErgebnisSchema.shape,
  abgleich: z.array(z.strictObject({ regel: z.string(), element: z.string(), text: z.string() })),
});
export type RahmenBericht = z.infer<typeof RahmenBerichtSchema>;

/** Die Regeln des Abgleichs, die den Rahmen tragen: Bindung, Aufruf ohne Fluss, Fluss ohne Aufruf. */
const REGELN = new Set(['RC-01', 'RC-12', 'RC-13']);

export function executeRahmen({ repoRoot }: RahmenOptionen): RahmenBericht {
  const pfad = join(repoRoot, snapshotPfad({ repoRoot }));
  const graph = leseSnapshot(JSON.parse(new ModellDatei().text(pfad)!)).graph;
  const rahmen = rahmenAbleiten({ graph: toOntologyGraph(graph) });

  const quellen = Object.fromEntries(
    readCallScope(repoRoot)
      .filter((d) => d.startsWith('src/'))
      .map((d) => [d, readFileSync(join(repoRoot, d), 'utf8')]),
  );
  // Das Paketmanifest liest die Erhebung des Abgleichs; ohne lesbares Manifest ist kein Paket eingetragen.
  const abhaengigkeiten = extractCodeFacts({ graph, repoRoot }).declaredDependencies ?? [];
  const pruefung = pruefeRahmen({ rahmen, quellen, abhaengigkeiten });
  const unlesbar: Verstoss[] = rahmen.unlesbar.map((u) => ({
    art: 'erlaubnis',
    datei: u.element,
    zeile: 0,
    mittel: u.text,
    fehlt: 'eine lesbare Form der Erlaubnis',
    funcs: [],
  }));
  const abgleich = conformanceEvaluation({ graph, repoRoot })
    .violations.filter((v) => REGELN.has(v.ruleId))
    .map((v) => ({ regel: v.ruleId, element: v.elementId ?? '', text: v.message }));
  return { ...pruefung, verstoesse: [...unlesbar, ...pruefung.verstoesse], abgleich };
}
