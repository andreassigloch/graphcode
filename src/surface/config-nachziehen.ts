/**
 * config-nachziehen.ts — fehlende Pflichtfelder in eine bestehende `graphcode.config.jsonc`
 * eintragen: Felder der Metrik-Policy (CR-GC-915), `frameTextLanguage` (CR-GC-1095) und `importDoc` (CR-GC-910).
 *
 * WARUM: contracts fuehrt neue Felder an `MetricPolicy` als Pflichtfeld ein (zuletzt
 * `needNameTerms`, CR-SM-434). Eine Config, die vor dem Feld entstand, ist danach
 * schemawidrig, und der Host bricht beim Start ab (`ConfigError`, kein Fallback). Der Abbruch
 * bleibt richtig; das Nachtragen gehoert in den Schritt, der das Repo ohnehin auf die neue
 * Version hebt: `update` bzw. `upgrade --refresh-only`, ausgefuehrt vom NEU installierten Build.
 *
 * WAS: jedes Feld aus `DEFAULT_METRIC_POLICY`, das in `metricPolicy` der Datei fehlt, wird mit
 * dem Startwert eingetragen, direkt hinter `"metricPolicy": {`, mit einer Kommentarzeile, die
 * Herkunft und Anlass nennt. Fehlt `frameTextLanguage` (Pflicht seit CR-GC-1081), steht es mit
 * dem Startwert direkt hinter der oeffnenden Klammer der Datei. Das Nachziehen laedt die Datei
 * nie ueber `loadGraphcodeConfig` (das scheitert gerade an dem fehlenden Feld), sondern liest sie roh. Bestehende Werte und Kommentare bleiben zeichengleich. Ein Feld,
 * das schon da ist, wird nie ueberschrieben, auch nicht mit `null`.
 *
 * @author andreas@siglochconsulting
 */

import { join } from 'node:path';
import { z } from 'zod/v4';
import { DEFAULT_METRIC_POLICY } from '@sigloch/contracts/se';
import { ConfigError, startwerte, GraphcodeConfigSchema, ConfigDatei, stripJsonComments } from '../kernel/config.js';
import { RepoPfadSchema } from '../kernel/repo-pfad-contract.js';
import { arbeitsbereich } from '../kernel/workspace.js';

const { config: CONFIG_FILENAME } = arbeitsbereich();

/** Pflichtfelder der obersten Ebene, die `upgrade` mit dem Startwert nachträgt, mit dem CR, der sie einführte. */
const OBERSTE_PFLICHTFELDER = { frameTextLanguage: 'CR-GC-1095', importDoc: 'CR-GC-910' } as const;

const OEFFNUNG = /"metricPolicy"\s*:\s*\{/;

/** Offset hinter der ersten `{` ausserhalb von Kommentaren und Strings, oder -1. */
function ersteKlammerEnde(text: string): number {
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      if (c === '\\') i++;
      else if (c === '"') inString = false;
    } else if (c === '"') inString = true;
    else if (c === '/' && text[i + 1] === '/') i = text.indexOf('\n', i) < 0 ? text.length : text.indexOf('\n', i);
    else if (c === '/' && text[i + 1] === '*') i = text.indexOf('*/', i + 2) < 0 ? text.length : text.indexOf('*/', i + 2) + 1;
    else if (c === '{') return i + 1;
  }
  return -1;
}

/** Anfrage von `policyNachziehen`: Repo-Wurzel und Optionen (`dry` schreibt nichts). */
export const PolicyNachziehenAnfrageSchema = z.object({
  repoRoot: RepoPfadSchema,
  options: z.object({ dry: z.boolean().optional() }).optional(),
});

/** Antwort von `policyNachziehen`: die Pfade der fehlenden Felder. */
export const PolicyNachziehenAntwortSchema = z.array(z.string());

/**
 * Traegt die fehlenden Felder ein und gibt ihre Pfade zurueck (`metricPolicy.<feld>`,
 * `frameTextLanguage`). Leer heisst: Datei fehlt (dann gilt der Startwert ohnehin) oder sie ist
 * vollstaendig. `dry` schreibt nichts.
 * Wirft `ConfigError`, wenn die Datei kein lesbares JSONC ist oder nach dem Eintragen nicht
 * gegen das Schema laedt — geprueft wird vor dem Schreiben, ein halber Stand entsteht nie.
 */
export function policyNachziehen({ repoRoot, options = {} }: z.infer<typeof PolicyNachziehenAnfrageSchema>): z.infer<typeof PolicyNachziehenAntwortSchema> {
  const path = join(repoRoot, CONFIG_FILENAME);
  const raw = new ConfigDatei().lese(repoRoot);
  if (raw === null) return [];

  let parsed: { metricPolicy?: Record<string, unknown> };
  try {
    parsed = JSON.parse(stripJsonComments(raw));
  } catch (err) {
    throw new ConfigError({ path, message: `invalid JSONC — ${(err as Error).message}` });
  }
  const vorhanden = parsed.metricPolicy;
  // CR-GC-937: fehlt `metricPolicy`, gilt der Startwert; es gibt nichts nachzutragen.
  if (vorhanden !== undefined && (vorhanden === null || typeof vorhanden !== 'object')) {
    throw new ConfigError({ path, message: '`metricPolicy` ist kein Objekt — die Datei ist von Hand zu pruefen' });
  }

  const fehlendePolicy = vorhanden === undefined ? [] : Object.keys(DEFAULT_METRIC_POLICY).filter((k) => !(k in vorhanden));
  // Pflichtfelder auf oberster Ebene mit Startwert aus DEFAULT_CONFIG (CR-GC-1095 frameTextLanguage, CR-GC-910 importDoc).
  const feldFehlt = (name: keyof typeof OBERSTE_PFLICHTFELDER): boolean => !(name in parsed);
  const fehlendeFelder = (Object.keys(OBERSTE_PFLICHTFELDER) as Array<keyof typeof OBERSTE_PFLICHTFELDER>).filter(feldFehlt);
  const fehlend = [...fehlendePolicy.map((k) => `metricPolicy.${k}`), ...fehlendeFelder];
  if (fehlend.length === 0 || options.dry) return fehlend;

  const einzug = fehlendePolicy.length > 0 ? '    ' : '  ';
  let neu = raw;
  // Zuerst die spaetere Stelle (metricPolicy), damit der Offset der fruehen gueltig bleibt.
  if (fehlendePolicy.length > 0) {
    const treffer = OEFFNUNG.exec(raw);
    if (!treffer) throw new ConfigError({ path, message: '`"metricPolicy": {` nicht gefunden — nichts eingetragen' });
    const zeilen = fehlendePolicy.map((k) => {
      const wert = JSON.stringify((DEFAULT_METRIC_POLICY as Record<string, unknown>)[k]);
      return `\n${einzug}// ${k}: Startwert aus @sigloch/contracts, von graphcode upgrade eingetragen (CR-GC-915).\n${einzug}"${k}": ${wert},\n`;
    });
    const ende = treffer.index + treffer[0].length;
    neu = raw.slice(0, ende) + zeilen.join('') + raw.slice(ende);
  }
  if (fehlendeFelder.length > 0) {
    const ende = ersteKlammerEnde(raw);
    if (ende < 0) throw new ConfigError({ path, message: 'oeffnende `{` der Datei nicht gefunden — nichts eingetragen' });
    const zeilen = fehlendeFelder.map(
      (k) => `\n  // ${k}: Startwert, von graphcode upgrade eingetragen (${OBERSTE_PFLICHTFELDER[k]}).\n  "${k}": ${JSON.stringify(startwerte()[k])},\n`,
    );
    neu = neu.slice(0, ende) + zeilen.join('') + neu.slice(ende);
  }
  const pruefung = GraphcodeConfigSchema.safeParse(JSON.parse(stripJsonComments(neu)));
  if (!pruefung.success) {
    const felder = pruefung.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new ConfigError({ path, message: `auch nach dem Eintragen schemawidrig, nichts geschrieben — ${felder}` });
  }
  new ConfigDatei().schreibe({ repoRoot, text: neu });
  return fehlend;
}
