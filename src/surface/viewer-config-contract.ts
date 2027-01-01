/**
 * viewer-config-contract.ts — die Frage an einen Viewer, welches Repo er bedient (CR-GC-1256):
 * Host-Start (`gve.ts`) und `status` stellen sie beide.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';

/** Die volle Adresse von `api/config`. */
export const ViewerAnfrageSchema = z.string();

/** Fremde Antwort: nur `repoRoot` wird gelesen, ein alter Viewer traegt das Feld nicht. */
export const ViewerKonfigurationSchema = z.looseObject({ repoRoot: z.unknown().optional() });
