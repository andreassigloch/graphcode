/**
 * Der eine Zugang zur Modelldatei unter `docs/graph` und zu den Sichten daraus (CR-GC-1258): wer den
 * Inhalt der Modelldatei braucht oder eine dieser Dateien schreibt, ruft hier.
 *
 * @author andreas@siglochconsulting
 */
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import type { z } from 'zod/v4';
import { DateiPfadSchema, DateiTextSchema, SchreibeDateiAnfrageSchema } from './datei.js';

export class ModellDatei {
  /** Der Inhalt, `null` ohne Datei. Ein Lesefehler geht an den Aufrufer. */
  text(pfad: z.infer<typeof DateiPfadSchema>): z.infer<typeof DateiTextSchema> {
    const datei = DateiPfadSchema.parse(pfad);
    return DateiTextSchema.parse(existsSync(datei) ? readFileSync(datei, 'utf8') : null);
  }

  /**
   * Legt das Verzeichnis an und schreibt so, dass ein paralleler LESER nie eine halbe Datei sieht
   * (CR-GC-323): `writeFileSync` truncated erst und schreibt dann — wer die Datei in diesem Fenster
   * liest, bekommt eine abgeschnittene JSON. Temp-Datei im SELBEN Verzeichnis (rename ist nur innerhalb
   * eines Dateisystems atomar) + `renameSync` — der Leser sieht den alten oder den neuen Inhalt.
   */
  schreibe(anfrage: z.infer<typeof SchreibeDateiAnfrageSchema>): void {
    const { pfad, text } = SchreibeDateiAnfrageSchema.parse(anfrage);
    mkdirSync(dirname(pfad), { recursive: true });
    const tmp = join(dirname(pfad), `.${basename(pfad)}.tmp-${process.pid}`);
    try {
      writeFileSync(tmp, text);
      renameSync(tmp, pfad);
    } catch (err) {
      try {
        unlinkSync(tmp);
      } catch {
        /* schon weg */
      }
      throw err;
    }
  }
}

export const modellDatei = new ModellDatei();
