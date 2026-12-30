/**
 * sicht-ablage-contract.ts — SCHEMA-sicht-ablage-anfrage, der Vertrag der Übergabe vom Werkzeug der Sicht an
 * die Sicht-Ablage (FLOW-sicht-ablage-anfrage, CR-GC-1208).
 *
 * Die Anfrage selbst ist `SichtAnfrageSchema` aus dem Graph-Kern, nicht kopiert; dazu kommt die Umgebung des
 * Hosts: das Repo, der Systemname des Modells und die Funktion, die den Graphen im Speicher liefert (Stand heute).
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import { GraphSchema, SichtAnfrageSchema } from '@sigloch/graph-api-core';

/** Was die Sicht-Ablage vom Host braucht. `systemId` nennt die Modelldatei eines Commits: `docs/graph/<systemId>.graph.json`. */
export const SichtUmgebungSchema = z.object({
  repoRoot: z.string().min(1),
  systemId: z.string().min(1),
  /** Der Graph, den der Host im Speicher hält (der Stand `heute`). */
  heute: z.function({ input: [], output: GraphSchema }),
});

export const SichtAblageAnfrageSchema = z.object({
  anfrage: SichtAnfrageSchema,
  umgebung: SichtUmgebungSchema,
});

export type SichtAblageAnfrage = z.infer<typeof SichtAblageAnfrageSchema>;
export type SichtUmgebung = z.infer<typeof SichtUmgebungSchema>;
