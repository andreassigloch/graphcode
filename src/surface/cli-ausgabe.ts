/**
 * Bericht der Verben auf stderr (CR-GC-1101).
 *
 * Eine Pipe nimmt rund 64 KB auf; `process.stderr.write(text)` mit anschliessendem `process.exit()` verlor den Rest
 * eines groesseren Berichts (in eine Datei geschrieben war er vollstaendig). Der Aufruf kehrt nie zurueck: er beendet
 * den Prozess erst, wenn der Text beim Empfaenger ist.
 *
 * @author andreas@siglochconsulting
 */
export function berichteUndBeende(text: string, code: number): Promise<never> {
  return new Promise<never>(() => {
    process.stderr.write(text, () => process.exit(code));
  });
}
