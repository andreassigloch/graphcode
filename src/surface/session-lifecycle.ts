/**
 * session-lifecycle.ts — ein Host lebt so lange wie seine Session (CR-GC-370).
 *
 * Der Befund, aus dem dieses Modul entstand: elf `graphcode mcp`-Hosts auf einer
 * Maschine, fünf davon drei Tage alt, jeder mit dem Store-Lock seines Repos in der
 * Hand. `serveStdio` hatte keinen Shutdown-Pfad — der Host starb nur, wenn das OS ihn
 * tötete. Ein Zombie-Host ist teurer als ein fehlender: er hält den Lock, also läuft
 * jede neue Session als Proxy eines Editors, den es nicht mehr gibt, und niemand
 * startet mehr ein Dashboard.
 *
 * Deshalb: EIN Abräumpfad, den alle Auslöser teilen (Signale, stdin-EOF), nicht je
 * Ressource ein eigener Handler. Abgeräumt wird in umgekehrter Registrierungsreihenfolge
 * — der Store-Lock zuletzt, weil alles andere ihn voraussetzt.
 *
 * Best-effort mit hartem Deckel: ein hängender Kuzu-Shutdown darf den Lock nicht behalten,
 * sonst ist der nächste Start wieder ein Proxy. Nach `GRACE_MS` wird beendet, was noch
 * läuft oder nicht.
 *
 * @author andreas@siglochconsulting
 */

import { z } from 'zod/v4';
import { SITZUNGSENDE_SIGNALE, SitzungsendeSchema, type Sitzungsende } from './session-end-contract.js';

/** Wie lange der geordnete Abbau bekommt, bevor hart beendet wird. */
const GRACE_MS = 3000;

/** Eine Ressource, die beim Sessionende freigegeben werden muss: das Argument von `add` (CR-GC-1245). */
export const CloseableSchema = z.object({
  /** Für die stderr-Zeile, wenn das Freigeben fehlschlägt. */
  name: z.string(),
  close: z.function({ input: [], output: z.union([z.void(), z.promise(z.void())]) }),
});
export type Closeable = z.infer<typeof CloseableSchema>;

const Handler = z.function({ input: [], output: z.void() });

/** Die Anfrage an den Konstruktor (SCHEMA-session-lifecycle-anfrage, CR-GC-1245): die Auslöser, ohne Angabe die echten. */
export const SessionLifecycleAnfrageSchema = z.object({
  /** Prozess-Signale; injizierbar, damit Tests keine echten Handler anhängen. */
  onSignal: z.function({ input: [z.enum(SITZUNGSENDE_SIGNALE), Handler], output: z.void() }).optional(),
  /** Ende des stdio-Clients: das Signal, das ein geschlossenes Editor-Fenster liefert. */
  onStdinEnd: z.function({ input: [Handler], output: z.void() }).optional(),
  exit: z.function({ input: [z.number()], output: z.void() }).optional(),
  write: z.function({ input: [z.string()], output: z.void() }).optional(),
  setTimeoutImpl: z.function({ input: [Handler, z.number()], output: z.unknown() }).optional(),
});

/**
 * Der Griff, mit dem `serveStdio` weiterarbeitet (SCHEMA-session-lifecycle, CR-GC-1245): Abraeumschritt anmelden,
 * Ausloeser binden, beenden. `satisfies` haelt die Liste an der Klasse fest.
 */
export const SessionLifecycleHandle = z.object({
  add: z.function({ input: [CloseableSchema], output: z.void() }),
  isClosing: z.boolean(),
  shutdown: z.function({ input: [z.string()], output: z.promise(z.void()) }),
  end: z.function({ input: [SitzungsendeSchema], output: z.void() }),
  installTriggers: z.function({ input: [], output: z.void() }),
} satisfies Record<keyof SessionLifecycle, z.ZodType>);

/**
 * Sammelt die Ressourcen einer Host-Session und gibt sie genau einmal frei.
 *
 * Reihenfolge ist Absicht: registriert wird in Aufbaureihenfolge (Harness zuerst),
 * abgebaut wird rückwärts — der Viewer zuerst, der Lock zuletzt.
 */
export class SessionLifecycle {
  private readonly closeables: Closeable[] = [];
  private closing = false;

  private readonly deps: z.infer<typeof SessionLifecycleAnfrageSchema>;

  constructor(anfrage: z.infer<typeof SessionLifecycleAnfrageSchema> = {}) {
    SessionLifecycleAnfrageSchema.parse(anfrage); // Grenze; weiter gehen die Originale
    this.deps = anfrage;
  }

  add(c: Closeable): void {
    CloseableSchema.parse(c);
    this.closeables.push(c);
  }

  /** Läuft der Abbau bereits? (Verhindert doppelte Auslösung, z. B. SIGTERM nach stdin-EOF.) */
  get isClosing(): boolean {
    return this.closing;
  }

  /**
   * Gibt alles frei. Ein Fehlschlag stoppt die Kette nicht — die Ressource dahinter
   * (im Zweifel der Store-Lock) ist wichtiger als die davor.
   */
  async shutdown(reason: string): Promise<void> {
    if (this.closing) return;
    this.closing = true;
    const write = this.deps.write ?? ((m: string) => void process.stderr.write(m));
    write(`[graphcode] host: shutting down (${reason})\n`);
    for (const c of [...this.closeables].reverse()) {
      try {
        await c.close();
      } catch (err) {
        write(`[graphcode] WARN: ${c.name} not released cleanly (${err instanceof Error ? err.message : String(err)})\n`);
      }
    }
  }

  /**
   * DER Abbauweg für jeden Auslöser: Signal, stdin-EOF und Lock-Verlust (CR-GC-865).
   *
   * Der Deckel läuft PARALLEL zum Abbau: hängt eine Freigabe, wird trotzdem beendet, statt
   * mit oder ohne Lock weiterzulaufen. unref, damit der Timer den Prozess nicht am Leben hält.
   * Vorher rief der Lock-Verlust `shutdown` direkt — ohne Deckel; ein hängender Schritt ließ
   * den Host ohne Lock laufen, und jeder Aufruf an ihn blieb ohne Antwort.
   */
  end(reason: Sitzungsende): void {
    // Grenze des Sitzungsendes: nur ein Ereignis aus dem Vertrag beendet die Sitzung (CR-GC-989).
    SitzungsendeSchema.parse(reason);
    if (this.closing) return;
    const exit = this.deps.exit ?? ((code: number) => process.exit(code));
    const cap = (this.deps.setTimeoutImpl ?? setTimeout)(() => exit(0), GRACE_MS);
    (cap as { unref?: () => void }).unref?.();
    void this.shutdown(reason).then(() => exit(0));
  }

  /**
   * Bindet die Auslöser: jedes Abbruchsignal UND das Ende des stdio-Clients. stdin-EOF
   * ist der wichtigere der beiden — ein geschlossenes Editor-Fenster schickt nicht
   * zwingend ein Signal, aber es schließt immer die Pipe.
   */
  installTriggers(): void {
    const onSignal = this.deps.onSignal ?? ((sig, h) => void process.on(sig, h));
    const onStdinEnd =
      this.deps.onStdinEnd ??
      ((h) => {
        process.stdin.on('end', h);
        process.stdin.on('close', h);
      });
    for (const sig of SITZUNGSENDE_SIGNALE) {
      onSignal(sig, () => this.end(sig));
    }
    onStdinEnd(() => this.end('client disconnected'));
  }
}
