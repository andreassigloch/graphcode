/**
 * programm-lauf-contract.ts — der Aufruf an den Paketmanager und seine Antwort (CR-GC-1256). `init` und
 * `upgrade` fahren ihn ueber ihr `defaultRun`; `upgrade` ruft auf demselben Weg auch den eigenen,
 * frisch installierten Einstieg.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';

export const ProgrammAufrufSchema = z.strictObject({
  programm: z.string(),
  argumente: z.array(z.string()),
  ordner: z.string(),
});

/** Ein Programm, das nicht startet, antwortet mit Status 1 und der Meldung in `stderr`. */
export const ProgrammErgebnisSchema = z.strictObject({
  status: z.number().int(),
  stdout: z.string(),
  stderr: z.string(),
});
