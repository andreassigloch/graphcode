/**
 * config.ts — die editierbare Betriebs-Config des Repos (CR-GC-329).
 *
 * WARUM eine Datei: seit CR-SM-233 sind die Urteilsschwellen der Architektur-Metriken
 * Eingabe und haben keinen Default mehr im Regelcode. Dieser Parameter braucht einen
 * Halter, den ein Mensch editieren kann — und der Wert muss **genau einmal** existieren:
 * dieselbe Zahl, gegen die geurteilt wird, geht mit der Kennzahl zum Konsumenten raus
 * (`graph_metrics.policy`), damit ein Dashboard „71 % / Ziel ≤ 70 %" beide Zahlen aus
 * einem Aufruf hat und keinen eigenen Zielwert kennt.
 *
 * WARUM JSONC und nicht JSON: der Anlass für die Datei ist gerade, dass ein stillgelegter
 * Wert seine Begründung neben sich trägt (`"instability": null, // MT-01 unvalidiert,
 * CR-SM-223`). In JSON wäre die Begründung nicht schreibbar, und ein Wert ohne Begründung
 * ist in einem Jahr nicht mehr überprüfbar.
 *
 * KEIN stiller Fallback: fehlt die Datei, gilt `DEFAULT_METRIC_POLICY` aus contracts —
 * aber die Antwort sagt das (`policySource: 'default'`). Ist die Datei da und
 * schemawidrig, bricht der Start mit Pfad und Feld ab; wer die Datei erkennbar gemeint
 * hat, bekommt keinen Default untergeschoben.
 *
 * KEINE Schwellenlogik hier: geurteilt wird in den contracts-Regeln. Diese Datei hält
 * den Wert und reicht ihn durch.
 *
 * @author andreas@siglochconsulting
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod/v4';
import { RepoPfadSchema } from './repo-pfad-contract.js';
import { DateiTextSchema } from './datei.js';
import { arbeitsbereich } from './workspace.js';
import { MetricPolicySchema, DEFAULT_METRIC_POLICY, type MetricPolicy } from '@sigloch/contracts/se';

/** Dateiname im `repoRoot` — eine Stelle, kein Suchpfad. */
export const CONFIG_FILENAME = arbeitsbereich().config;

/**
 * „Ist diese Dimension zu schwach?" — EINE Zahl für Fokuswahl und `ready`-Flag.
 *
 * Bis CR-GC-329 hatte dieselbe Frage zwei Antworten: `threshold = 0.8` als
 * Default-Parameter in `generate.ts` (Fokuswahl) und `score >= 0.7` in se-steering
 * (`ready`). Der Wert steht ab hier in der Config; der Startwert ist die schärfere der
 * beiden (0.8), weil er die Fokuswahl steuert und ein zu niedriger Wert eine schwache
 * Dimension als „fertig" durchwinkt.
 */
export const DEFAULT_FOCUS_THRESHOLD = 0.8;

/** Sprache der Rahmentexte generierter Dokumente (CR-GC-1081, Teil 1: CR-GC-1093). */
export const FrameTextLanguageSchema = z.enum(['de', 'en']);
export type FrameTextLanguage = z.infer<typeof FrameTextLanguageSchema>;

/**
 * Eingabegrenzen des Werkzeugs `graph_import_doc_structure` (CR-GC-910): Schutz des Hosts, nicht Nutzgröße.
 * `maxTextChars` gilt summiert über alle Text-Dokumente eines Aufrufs, `maxPdfBytes` je PDF (dekodierte Bytes).
 */
export const ImportDocLimitsSchema = z.strictObject({
  maxTextChars: z.number().int().positive(),
  maxPdfBytes: z.number().int().positive(),
});
export type ImportDocLimits = z.infer<typeof ImportDocLimitsSchema>;

/** Kontextgrenze einer Sitzung in Token (CR-GC-1192); unter 100000 nimmt Claude Code `autoCompactWindow` nicht an. */
export const ContextLimitTokensSchema = z.number().int().min(100_000);
export type ContextLimitTokens = z.infer<typeof ContextLimitTokensSchema>;

export const GraphcodeConfigSchema = z.object({
  /** Urteilsschwellen der Architektur-Metriken (contracts). `null` = messen, nicht urteilen. Fehlt das Feld: Startwert (CR-GC-937). */
  metricPolicy: MetricPolicySchema.optional(),
  /** Schwelle, unter der eine Readiness-Dimension als zu schwach gilt. Fehlt das Feld: Startwert (CR-GC-937). */
  focusThreshold: z.number().min(0).max(1).optional(),
  /**
   * Kontextgrenze in Token (CR-GC-1192): `init`/`upgrade` erzeugen daraus das Argument des Hooks warn-context-size
   * und `autoCompactWindow` in `.claude/settings.json`. Ganze Zahl ab 100000 — darunter nimmt Claude Code den Wert nicht an.
   * Fehlt das Feld: Startwert.
   */
  contextLimitTokens: ContextLimitTokensSchema.optional(),
  /** Pfad einer Wissensdatei, die `init`/`upgrade` in den Kontext des Agenten einbinden (CR-GC-935). `~` erlaubt. */
  knowledgeFile: z.string().min(1).optional(),
  /** Sprache der Rahmentexte. Pflicht, sobald die Datei da ist; ohne Datei gilt `de` (CR-GC-1081). */
  frameTextLanguage: FrameTextLanguageSchema,
  /** Eingabegrenzen von import-doc. Pflicht, sobald die Datei da ist; ohne Datei gilt der Standard (CR-GC-910). */
  importDoc: ImportDocLimitsSchema,
});

/** Die geltende Config: `metricPolicy`, `focusThreshold`, `contextLimitTokens`, `frameTextLanguage` und `importDoc` sind aufgelöst, nie leer. */
export const GeltendeConfigSchema = GraphcodeConfigSchema.required({ metricPolicy: true, focusThreshold: true, contextLimitTokens: true });
export type GraphcodeConfig = z.infer<typeof GeltendeConfigSchema>;

/** Woher die geltenden Werte stammen — geht mit den Kennzahlen an den Konsumenten. */
export const PolicySourceSchema = z.enum(['config', 'default']);
export type PolicySource = z.infer<typeof PolicySourceSchema>;

/** Die Antwort von `loadGraphcodeConfig` (SCHEMA-geladene-config, CR-GC-1241). */
export const LoadedConfigSchema = z.object({
  config: GeltendeConfigSchema,
  /** Herkunft der `metricPolicy`: `config` nur, wenn die Datei sie trägt (CR-GC-937). */
  source: PolicySourceSchema,
  /** Absoluter Pfad der Datei — auch wenn sie fehlt (dann: wo sie erwartet wurde). */
  path: z.string().min(1),
});
export type LoadedConfig = z.infer<typeof LoadedConfigSchema>;

export const DEFAULT_CONFIG: GraphcodeConfig = {
  metricPolicy: DEFAULT_METRIC_POLICY,
  focusThreshold: DEFAULT_FOCUS_THRESHOLD,
  contextLimitTokens: 200_000,
  frameTextLanguage: 'de',
  importDoc: { maxTextChars: 1_000_000, maxPdfBytes: 5_242_880 },
};

/** Die Anfrage an `stripJsonComments`: der JSONC-Text (CR-GC-1179). */
export const StripJsonCommentsAnfrageSchema = z.string();
export type StripJsonCommentsAnfrage = z.infer<typeof StripJsonCommentsAnfrageSchema>;

/** Die Antwort von `stripJsonComments`: der Text ohne Kommentare und abschließende Kommas (CR-GC-1179). */
export const StripJsonCommentsAntwortSchema = z.string();
export type StripJsonCommentsAntwort = z.infer<typeof StripJsonCommentsAntwortSchema>;

/**
 * JSONC → JSON: Zeilen-/Blockkommentare und abschließende Kommas raus, Strings intakt.
 *
 * Bewusst kein Parser-Paket: die Datei ist unser eigenes Format an genau einer Stelle,
 * und ein String-Literal mit `//` darin (ein Pfad, eine URL) ist der einzige Fall, den
 * ein naives Regex zerstören würde — deshalb der Zeichen-Scanner statt eines Regex.
 */
export function stripJsonComments(text: StripJsonCommentsAnfrage): StripJsonCommentsAntwort {
  let out = '';
  let inString = false;
  let inLine = false;
  let inBlock = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const next = text[i + 1];

    if (inLine) {
      if (c === '\n') { inLine = false; out += c; }
      continue;
    }
    if (inBlock) {
      if (c === '*' && next === '/') { inBlock = false; i++; }
      else if (c === '\n') out += c; // Zeilenzählung für Fehlermeldungen erhalten
      continue;
    }
    if (inString) {
      out += c;
      if (c === '\\') { out += text[++i] ?? ''; continue; }
      if (c === '"') inString = false;
      continue;
    }
    if (c === '"') { inString = true; out += c; continue; }
    if (c === '/' && next === '/') { inLine = true; i++; continue; }
    if (c === '/' && next === '*') { inBlock = true; i++; continue; }
    out += c;
  }

  // Abschließende Kommas (`, }` / `, ]`) — in JSONC erlaubt, in JSON.parse nicht.
  return out.replace(/,(\s*[}\]])/g, '$1');
}

/**
 * Was ein `ConfigError` trägt (CR-GC-1179): den Namen der Klasse, den Pfad der Datei und die Meldung, die mit
 * dem Pfad beginnt — der Start bricht mit Pfad und Grund ab, ohne zu raten.
 */
export const ConfigErrorSchema = z.object({
  name: z.literal('ConfigError'),
  path: z.string(),
  message: z.string(),
});
export type ConfigErrorDaten = z.infer<typeof ConfigErrorSchema>;

/** Was dem Konstruktor von `ConfigError` übergeben wird: der Pfad der Datei und der Grund (ohne Pfad vorn) (CR-GC-1179). */
export const ConfigErrorAnfrageSchema = z.object({
  path: z.string(),
  message: z.string(),
});
export type ConfigErrorAnfrage = z.infer<typeof ConfigErrorAnfrageSchema>;

/**
 * Die Startwerte, die ohne Datei oder ohne Feld gelten (CR-GC-1259): der Weg über die Blockgrenze statt
 * der Konstante `DEFAULT_CONFIG`.
 */
export function startwerte(): GraphcodeConfig {
  GeltendeConfigSchema.parse(DEFAULT_CONFIG);
  return DEFAULT_CONFIG;
}

/** Fehler beim Laden der Config — trägt Pfad und Feld, damit der Start nicht rät. */
export class ConfigError extends Error {
  override readonly name = 'ConfigError' as const;
  readonly path: ConfigErrorAnfrage['path'];
  constructor({ path, message }: ConfigErrorAnfrage) {
    super(`${path}: ${message}`);
    this.path = path;
  }
}

/** Anfrage von `new ConfigDatei().schreibe`: die Repo-Wurzel und der neue Inhalt der Config-Datei. */
export const SchreibeConfigAnfrageSchema = z.object({ repoRoot: RepoPfadSchema, text: z.string() });

/** Der eine Zugang zu `graphcode.config.jsonc` (CR-GC-1258). */
export class ConfigDatei {
  /** Der Text, `null` ohne Datei. Ein anderer Lesefehler geht an den Aufrufer. */
  lese(repoRoot: z.infer<typeof RepoPfadSchema>): z.infer<typeof DateiTextSchema> {
    try {
      return DateiTextSchema.parse(readFileSync(join(repoRoot, CONFIG_FILENAME), 'utf8'));
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw err;
    }
  }

  schreibe(anfrage: z.infer<typeof SchreibeConfigAnfrageSchema>): void {
    const { repoRoot, text } = SchreibeConfigAnfrageSchema.parse(anfrage);
    writeFileSync(join(repoRoot, CONFIG_FILENAME), text);
  }
}

/**
 * Config des Repos laden. Fehlt die Datei → `DEFAULT_CONFIG` mit `source: 'default'`.
 * Fehlt in der Datei `metricPolicy`, `focusThreshold` oder `contextLimitTokens`, gilt dafür der Wert aus `DEFAULT_CONFIG`; fehlt `frameTextLanguage` (CR-GC-1081) oder `importDoc` (CR-GC-910), scheitert das Laden mit Pfad und Feld;
 * `source` ist dann `'default'`, wenn `metricPolicy` fehlt (CR-GC-937).
 * Ist sie da und kaputt → `ConfigError` (kein Fallback).
 */
export function loadGraphcodeConfig(repoRoot: string): LoadedConfig {
  const path = join(repoRoot, CONFIG_FILENAME);

  let raw: string | null;
  try {
    raw = new ConfigDatei().lese(repoRoot);
  } catch (err) {
    throw new ConfigError({ path, message: `not readable — ${(err as Error).message}` });
  }
  if (raw === null) return geprueft({ config: DEFAULT_CONFIG, source: 'default', path });

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripJsonComments(raw));
  } catch (err) {
    throw new ConfigError({ path, message: `invalid JSONC — ${(err as Error).message}` });
  }

  const result = GraphcodeConfigSchema.safeParse(parsed);
  if (!result.success) {
    const fields = result.error.issues
      .map((i) => `${i.path.join('.') || '<root>'}: ${i.message}`)
      .join('; ');
    throw new ConfigError({ path, message: `does not match GraphcodeConfigSchema — ${fields}` });
  }

  // CR-GC-937: ein fehlendes Feld nimmt den Wert aus DEFAULT_CONFIG; die Herkunft folgt der Policy.
  const { metricPolicy, focusThreshold, contextLimitTokens, ...rest } = result.data;
  return geprueft({
    config: {
      ...rest,
      metricPolicy: metricPolicy ?? DEFAULT_CONFIG.metricPolicy,
      focusThreshold: focusThreshold ?? DEFAULT_CONFIG.focusThreshold,
      contextLimitTokens: contextLimitTokens ?? DEFAULT_CONFIG.contextLimitTokens,
    },
    source: metricPolicy === undefined ? 'default' : 'config',
    path,
  });
}

/** Prüft die Antwort am Vertrag und gibt das Original zurück, keine geparste Kopie. */
function geprueft(geladen: LoadedConfig): LoadedConfig {
  LoadedConfigSchema.parse(geladen);
  return geladen;
}

/** Die geltende Metrik-Policy — der Wert, der mit jeder Kennzahl herausgeht. */
export function metricPolicyOf(loaded: LoadedConfig): MetricPolicy {
  return loaded.config.metricPolicy;
}
