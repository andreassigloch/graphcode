/**
 * sicht-werkzeug.ts — FUNC-sicht-werkzeug (CR-GC-1212): `graph_sicht`, das eine Werkzeug des Hosts, durch das die
 * Kette Frage im Bild läuft.
 *
 * Die Sicht-Anfrage geht hinein, genau ein Bild oder genau eine Rückmeldung kommt heraus. Das Werkzeug ruft die
 * vier Schritte nacheinander und gibt jedem seine Eingabe; kein Schritt ruft den nächsten. Jede Übergabe wird
 * gegen den Vertrag ihres Flusses geparst, die Verträge liegen im Paket `@sigloch/graph-api-core` (`sicht.ts`):
 *
 *   SichtAnfrage -> Sicht-Ablage -> SichtAufgeloest -> Ausschnittsrechnung -> SichtAusschnitte
 *                -> Unterschied -> SichtBefund -> Zeichner -> SichtBild
 *   Die Sicht-Ablage antwortet statt mit der aufgelösten Sicht auch mit einer SichtRueckmeldung: dann endet der
 *   Durchlauf dort, ohne Bild.
 *
 * Gerechnet wird hier nichts; das Werkzeug liest nur die Umgebung des Hosts (Repo, Systemname, Graph im Speicher).
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import {
  SichtAnfrageSchema,
  SichtAufgeloestSchema,
  SichtAusschnitteSchema,
  SichtBefundSchema,
  SichtBildSchema,
  SichtRueckmeldungSchema,
  sichtAusschnitt,
  sichtUnterschied,
  type SichtBild,
  type SichtRueckmeldung,
} from '@sigloch/graph-api-core';
import type { MCPTool, ToolPort } from '../kernel/tool-contract.js';
import { SichtAblageAnfrageSchema } from './sicht-ablage-contract.js';
import { sichtAblage } from './sicht-ablage.js';
import { sichtZeichnen } from './sicht-zeichnen.js';

/**
 * Die Eingabe von graph_sicht: die Sicht-Anfrage aus dem Graph-Kern im Feld `anfrage`. Ein Werkzeug braucht ein Objekt
 * als Eingabe (der MCP-Server gibt dessen Felder weiter); die Anfrage selbst ist eine Vereinigung und trägt `art`.
 */
export const GraphSichtInputSchema = z.strictObject({
  anfrage: SichtAnfrageSchema.describe(
    'The view request: art `zeigen` (definition) draws a picture, `aufrufen` (name) draws a stored view, `ablegen` (name, definition, festhalten) stores one.',
  ),
});

/** Die Antwort von graph_sicht: genau ein Bild oder genau eine Rückmeldung. */
export type GraphSichtAnswer = SichtBild | SichtRueckmeldung;

export function bindSichtTools(ctx: ToolPort) {
  const { harness } = ctx;

  const graph_sicht: MCPTool<typeof GraphSichtInputSchema, GraphSichtAnswer> = {
    name: 'graph_sicht',
    description:
      'Show the model as a picture: take it when the user asks to SEE a part of the model, a change, a gap or a stored view. ' +
      'One call, `anfrage`: `zeigen` + definition draws it, `aufrufen` + name draws a stored view, `ablegen` + name + definition ' +
      'stores a view for later. Answer: one picture (SVG with the shown states and the missing ids) or one message with the reason. ' +
      '`graph_help({token:"graph_sicht"})` explains the request. Reads the model; only `ablegen` writes a file, never the model.',
    inputSchema: GraphSichtInputSchema,
    async handler(raw) {
      const { anfrage } = GraphSichtInputSchema.parse(raw);

      // 1. Sicht-Ablage: die Anfrage mit der Umgebung des Hosts herein (FLOW-sicht-ablage-anfrage).
      const ablageAnfrage = SichtAblageAnfrageSchema.parse({
        anfrage,
        umgebung: { repoRoot: harness.getRepoRoot(), systemId: harness.getScope().systemId, heute: () => harness.getGraph() },
      });
      const abgelegt = sichtAblage(ablageAnfrage);
      // Eine Rückmeldung beendet den Durchlauf (FLOW-sicht-ablage-rueckmeldung): kein Bild.
      const rueckmeldung = SichtRueckmeldungSchema.safeParse(abgelegt);
      if (rueckmeldung.success) return rueckmeldung.data;
      const aufgeloest = SichtAufgeloestSchema.parse(abgelegt); // FLOW-sicht-ablage-aufgeloest

      // 2. Ausschnittsrechnung (FLOW-sicht-definition herein, FLOW-sicht-ausschnitt heraus).
      const ausschnitte = SichtAusschnitteSchema.parse(sichtAusschnitt(aufgeloest));
      // 3. Unterschied (FLOW-sicht-unterschied-anfrage herein, FLOW-sicht-befund heraus).
      const befund = SichtBefundSchema.parse(sichtUnterschied(ausschnitte));
      // 4. Zeichner (FLOW-sicht-zeichnen-anfrage herein, FLOW-sicht-zeichnen-bild heraus).
      return SichtBildSchema.parse(sichtZeichnen(befund));
    },
  };

  return { graph_sicht };
}
