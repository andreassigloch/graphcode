/**
 * workspace.ts — die Pfade des Repo-Arbeitsbereichs `.graphcode/`, die der Kern kennt.
 *
 * `KUZU_DIR` lag bis CR-GC-475 (`GRAPHCODE_DIR`/`TRAJECTORY_FILE` bis CR-GC-477 in
 * `surface/scaffold-templates`) als Definition im Paket-Barrel (`index.ts`) und wurde
 * von innen dort importiert — die Oberfläche griff nach der Wurzel. Der Store-Pfad
 * ist Kern-Wissen (REQ-single-kuzu-owner, REQ-disk-persistence); das Barrel
 * re-exportiert ihn nur noch.
 *
 * Seit CR-GC-1259 gibt `arbeitsbereich` die Namen heraus: über die Grenze der Funktionsblöcke geht ein
 * Aufruf mit Vertrag, keine Konstante.
 *
 * @author andreas@siglochconsulting
 */

import { z } from 'zod/v4';

/** SCHEMA-arbeitsbereich: die festen Namen des Repo-Arbeitsbereichs, relativ zur Repo-Wurzel (SPEC §4). */
export const ArbeitsbereichSchema = z.object({
  /** Der Arbeitsbereich: Store, Feed und Marken liegen darunter. */
  verzeichnis: z.string().min(1),
  /** Der Kuzu-Store. */
  kuzu: z.string().min(1),
  /** Der Dateiname des Learning-Feeds unter `verzeichnis` (CR-GC-330). */
  feed: z.string().min(1),
  /** Die Marke „Modell nicht exportiert" (gitignored über `.graphcode/`). */
  exportPending: z.string().min(1),
  /** Die Config-Datei in der Repo-Wurzel — eine Stelle, kein Suchpfad. */
  config: z.string().min(1),
});

export function arbeitsbereich(): z.infer<typeof ArbeitsbereichSchema> {
  const verzeichnis = '.graphcode';
  return ArbeitsbereichSchema.parse({
    verzeichnis,
    kuzu: `${verzeichnis}/kuzu`,
    feed: 'trajectory.jsonl',
    exportPending: `${verzeichnis}/EXPORT_PENDING`,
    config: 'graphcode.config.jsonc',
  });
}

/** Default Kuzu store location relative to the repo root (öffentlich über das Barrel). */
export const KUZU_DIR = arbeitsbereich().kuzu;
