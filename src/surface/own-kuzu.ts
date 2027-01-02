/**
 * own-kuzu.ts — WER den einen Kuzu-Store eines Repos besitzt (FUNC-own-kuzu-host).
 *
 * Die Entscheidung „öffne genau EINEN Store — oder übernimm den bereits gewählten" setzt die
 * Invariante REQ-single-kuzu-owner um. Sie steht neben ihrem einzigen Aufrufer `host.ts` und
 * öffnet mit der Composition Root `create-harness` direkt (CR-GC-1252); der Umweg über eine
 * hereingereichte Fabrik (CR-GC-476) war nur nötig, solange die Datei im Kern lag.
 *
 * Zwei Modi, EIN Besitzer (CR-GC-237):
 *   - OWN    — kein fremder Harness gereicht: `createHarness` öffnet den Store unter
 *              `<repoRoot>/.graphcode/kuzu`, der Aufrufer schließt ihn.
 *   - ATTACH — ein bereits gewählter Host (z. B. der MCP-stdio-Gewinner) reicht
 *              SEINEN Harness herein: kein zweites DB-Handle, keine Sperre
 *              angefasst, `owns: false` — wer nicht öffnet, schließt auch nicht.
 *
 * Bewusst OHNE Transport-Wissen: `scope` kommt fertig herein (die Ableitung des
 * Member-Namens ist eine Sache des Aufrufers), `onUpdateEvent` ist eine Senke,
 * die der Aufrufer stellt. Kein `node:http`, kein SSE.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import { HarnessConfigSchema, LiveUpdateEventSchema } from '@sigloch/contracts/harness';
import { GraphCodeHarness } from '../kernel/harness.js';
import { HarnessHandle } from '../kernel/harness-handle-contract.js';
import { createHarness } from './create-harness.js';

/**
 * Der Vertrag des Auftrags an `ownKuzu` (SCHEMA-own-kuzu-options, CR-GC-1018): Repo, Scope,
 * — nur im ATTACH-Modus — der Griff des gewählten Besitzers und freiwillig die Ereignis-Senke.
 */
export const OwnKuzuOptionsSchema = z.strictObject({
  /** Repo, dessen `.graphcode/kuzu` geöffnet wird (nur im OWN-Modus benutzt). */
  repoRoot: z.string().min(1),
  /** Scope des zu öffnenden Harness (nur im OWN-Modus benutzt). */
  scope: HarnessConfigSchema.shape.scope,
  /** ATTACH: der bereits gewählte Besitzer. Gesetzt ⇒ es wird nichts geöffnet. */
  harness: HarnessHandle.optional(),
  /** Senke für Live-Update-Events des geöffneten Harness (nur OWN). */
  onUpdateEvent: z.function({ input: [LiveUpdateEventSchema], output: z.void() }).optional(),
});

/** Die Antwort von `ownKuzu` (SCHEMA-own-kuzu-antwort, CR-GC-1252). */
export const OwnKuzuAntwortSchema = z.object({
  harness: HarnessHandle,
  /** True genau dann, wenn HIER geöffnet wurde — nur dann darf hier geschlossen werden. */
  owns: z.boolean(),
});

/**
 * Liefert den einen Harness über dem einen Store: den hereingereichten (ATTACH)
 * oder einen frisch geöffneten und initialisierten (OWN). `owns` sagt dem
 * Aufrufer, ob er ihn schließen muss — die einzige Stelle, an der diese Frage
 * beantwortet wird.
 */
export async function ownKuzu(
  anfrage: z.infer<typeof OwnKuzuOptionsSchema>,
): Promise<{ harness: GraphCodeHarness; owns: boolean }> {
  OwnKuzuOptionsSchema.parse(anfrage); // Grenze; weiter geht das Original mit dem echten Griff
  const { repoRoot, scope, harness: gewaehlt, onUpdateEvent } = anfrage;
  if (gewaehlt !== undefined) {
    if (!(gewaehlt instanceof GraphCodeHarness)) throw new Error('[ownKuzu] harness is not a GraphCodeHarness');
    // ATTACH: der gewählte Host besitzt den Store bereits. Wir fassen weder
    // Sperre noch Event-Senke an — die stand zu SEINER createHarness-Zeit fest.
    return geprueft({ harness: gewaehlt, owns: false });
  }
  const harness = await createHarness({ repoRoot, scope, ...onUpdateEvent ? { onUpdateEvent } : {} });
  await harness.initialize();
  return geprueft({ harness, owns: true });
}

/** Erzeuger parst an der Grenze und gibt das Original zurück (CR-GC-959). */
function geprueft(antwort: { harness: GraphCodeHarness; owns: boolean }): { harness: GraphCodeHarness; owns: boolean } {
  OwnKuzuAntwortSchema.parse(antwort);
  return antwort;
}
