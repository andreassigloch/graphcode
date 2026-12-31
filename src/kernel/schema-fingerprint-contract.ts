/**
 * schema-fingerprint-contract.ts — SCHEMA-schema-fingerprint, der Datenvertrag der
 * Marker-Datei `ontology.schema` neben dem Kuzu-Store (FLOW-schema-fingerprint,
 * CR-GC-421).
 *
 * Warum das geprüft gehört und nicht nur gelesen: der Marker entscheidet, ob der
 * Store WEGGEWORFEN und neu befüllt wird. Ein abgeschnittener oder halb
 * geschriebener Marker verglich sich bisher schlicht als „anders" — und damit
 * wischte ein kaputtes Byte den Store. Ein fehlender Marker führt ausdrücklich
 * NICHT dazu (er wird beim aktuellen Fingerabdruck adoptiert); ein unlesbarer
 * verhält sich seit jeher wie ein fehlender. Ein formfremder muss dasselbe tun.
 *
 * Eigene Datei, weil der Marker eine Prozessgrenze quert (geschrieben beim
 * Anlegen, gelesen beim nächsten Start — oft von einem anderen Build) und weil
 * RC-04 Import UND `parse` am modellierten Interface verlangt.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';

/**
 * Der Fingerabdruck der generierten DDL: die ersten 16 Hex-Zeichen eines
 * SHA-256. Die Länge ist Teil des Vertrags — sie ist der Unterschied zwischen
 * „anderer Schemastand" und „kaputte Datei".
 */
export const SchemaFingerprintSchema = z.string().regex(/^[0-9a-f]{16}$/);

/** Ein Schema-Fingerabdruck, aus seinem Vertrag abgeleitet. */
export type SchemaFingerprint = z.infer<typeof SchemaFingerprintSchema>;

/**
 * Die Anfrage von `schemaFingerprint`: die Ontologie-Beschreibung, aus der die DDL entsteht
 * (SCHEMA-ontologie-beschreibung, CR-GC-1241). Der Typ `OntologyDescriptor` aus
 * `@sigloch/graph-api-core` trägt dazu Regeln; der Fingerabdruck liest sie nicht, deshalb
 * stehen sie nicht im Vertrag.
 */
export const OntologieBeschreibungSchema = z.object({
  name: z.string(),
  version: z.string(),
  nodeTypes: z.record(z.string(), z.object({ label: z.string(), requiredAttrs: z.array(z.string()) })),
  edgeTypes: z.record(
    z.string(),
    z.object({ arrows: z.array(z.string()), validPairs: z.array(z.tuple([z.string(), z.string()])) }),
  ),
  patterns: z
    .array(z.object({ source: z.string(), target: z.string(), type: z.string(), label: z.string().optional() }))
    .optional(),
});
