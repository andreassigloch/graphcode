/**
 * datei.ts — die Verträge der Dateien, die mehrere Funktionen nutzen (CR-GC-1258).
 * Jede dieser Dateien hat genau eine besitzende Funktion; wer lesen oder schreiben will, ruft sie.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';

/** Der Pfad einer Datei: nicht leerer Text. */
export const DateiPfadSchema = z.string().min(1);

/** Der Inhalt einer Datei als Text; `null`, wenn es sie nicht gibt. */
export const DateiTextSchema = z.string().nullable();

/** Anfrage an `new ModellDatei().schreibe`: der Pfad und der neue Inhalt einer Datei. */
export const SchreibeDateiAnfrageSchema = z.object({ pfad: DateiPfadSchema, text: z.string() });
