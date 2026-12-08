/**
 * Die eine Zuordnungstabelle nach Automotive SPICE (CR-GC-920): je Anforderungsebene (linke Seite
 * des V) der Traeger im Modell und die Pruefung, je Verifikationsstufe (rechte Seite) ihre
 * Prozesse. RTM und Testuebersicht lesen jede Prozessbezeichnung nur hier; keine andere Datei unter
 * `src/` nennt eine Prozess-Id (`tests/aspice-zuordnung.test.ts`).
 *
 * @author andreas@siglochconsulting
 */
import type { FrameTextLanguage } from '../kernel/config.js';

/**
 * Anforderungsebenen von oben nach unten. `pruefung` ist die Verifikation, die sie prueft; `stufe` ist
 * der Schluessel dieser Verifikation in `VERIFIKATIONSSTUFEN` (die Stufe, die ein TEST der Ebene erhaelt).
 */
export const REQ_EBENEN = {
  stakeholder: {
    prozess: 'SYS.1',
    name: { de: 'Stakeholder-Anforderung', en: 'stakeholder requirement' },
    traeger: { de: 'UC und REQ mit compose von SYS', en: 'UC and REQ with compose from SYS' },
    pruefung: 'VAL.1',
    stufe: 'validation',
  },
  system: {
    prozess: 'SYS.2',
    name: { de: 'Systemanforderung', en: 'system requirement' },
    traeger: { de: 'REQ mit compose von UC', en: 'REQ with compose from UC' },
    pruefung: 'SYS.5',
    stufe: 'system',
  },
  software: {
    prozess: 'SWE.1',
    name: { de: 'abgeleitete Software-Anforderung', en: 'derived software requirement' },
    traeger: { de: 'REQ mit compose von REQ', en: 'REQ with compose from REQ' },
    pruefung: 'SWE.6',
    stufe: 'requirements',
  },
  hardware: {
    prozess: 'HWE.1',
    name: { de: 'abgeleitete Hardware-Anforderung', en: 'derived hardware requirement' },
    traeger: {
      de: 'REQ mit compose von REQ an einem Hardware-MOD',
      en: 'REQ with compose from REQ at a hardware MOD',
    },
    pruefung: 'HWE.4',
    stufe: 'requirements',
  },
} as const;
export type ReqEbene = keyof typeof REQ_EBENEN;

/** Verifikationsstufen (rechte Seite des V). */
export const VERIFIKATIONSSTUFEN = {
  validation: { name: 'validation', prozesse: ['VAL.1'] },
  system: { name: 'system verification', prozesse: ['SYS.5'] },
  requirements: { name: 'requirements verification', prozesse: ['SWE.6', 'HWE.4'] },
  integration: { name: 'integration verification', prozesse: ['SYS.4', 'SWE.5'] },
  interface: { name: 'integration verification', prozesse: ['SYS.4', 'SWE.5'] },
  component: { name: 'component verification', prozesse: ['SWE.5', 'HWE.3'] },
  unit: { name: 'unit verification', prozesse: ['SWE.4', 'HWE.3'] },
} as const;
export type Verifikationsstufe = keyof typeof VERIFIKATIONSSTUFEN;
/** Die Stufe, die ein TEST aus der Lage seiner REQ erhaelt (`levelsOfTest`). */
export type TestLevel = Verifikationsstufe;

/** „name (SYS.5)" bzw. „name (SWE.6 · HWE.4)". */
export function stufeLabel(stufe: Verifikationsstufe): string {
  const s = VERIFIKATIONSSTUFEN[stufe];
  return `${s.name} (${s.prozesse.join(' · ')})`;
}

/** „Systemanforderung (SYS.2)" in der Sprache der Rahmentexte. */
export function ebeneLabel(ebene: ReqEbene, language: FrameTextLanguage): string {
  const e = REQ_EBENEN[ebene];
  return `${e.name[language]} (${e.prozess})`;
}
