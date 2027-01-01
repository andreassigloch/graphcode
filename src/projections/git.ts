/**
 * git.ts — der eine Zugang zur Versionsverwaltung (CR-GC-1256). Wer git braucht, ruft `rufeGit`; ein
 * zweiter Aufruf von git im Code hätte kein Gegenstück im Modell.
 *
 * @author andreas@siglochconsulting
 */
import { execFileSync } from 'node:child_process';
import { z } from 'zod/v4';

/** Ein Aufruf an git. Ohne `ordner` gilt der Arbeitsordner des Prozesses (dann nennt `-C` das Repo). */
export const GitAnfrageSchema = z.strictObject({
  argumente: z.array(z.string()),
  ordner: z.string().optional(),
  /** Grenze der Ausgabe in Bytes; ohne Angabe die von Node. */
  maxPuffer: z.number().int().positive().optional(),
  /** `true`: die Fehlerausgabe von git steht an der Ausnahme; sonst läuft sie auf die des Prozesses. */
  fehlerausgabeErfassen: z.boolean().optional(),
});
export type GitAnfrage = z.infer<typeof GitAnfrageSchema>;

/** Die Standardausgabe von git. Ein Fehlschlag ist keine Antwort, er wirft. */
export const GitAusgabeSchema = z.string();

export function rufeGit(anfrage: GitAnfrage): string {
  const { argumente, ordner, maxPuffer, fehlerausgabeErfassen } = GitAnfrageSchema.parse(anfrage);
  const ausgabe = execFileSync('git', argumente, {
    encoding: 'utf8',
    ...(ordner === undefined ? {} : { cwd: ordner }),
    // Fehlt die Grenze, gilt die von Node; ein ausdrueckliches `undefined` wuerde sie aufheben.
    ...(maxPuffer === undefined ? {} : { maxBuffer: maxPuffer }),
    ...(fehlerausgabeErfassen ? { stdio: ['ignore', 'pipe', 'pipe'] } : {}),
  });
  return GitAusgabeSchema.parse(ausgabe);
}
