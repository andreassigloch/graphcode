/**
 * typbindung-verb.ts — `graphcode typbindung [--ziel <datei>]` (CR-GC-1026).
 *
 * Erzeugt je Blatt-FUNC eine Zeile Typbindung gegen Anfrage- und Antwort-SCHEMA (`typbindungen`) und
 * schreibt sie in eine Datei, die `npm run type-check` prüft. Das Modell kommt aus dem committeten Snapshot
 * `docs/graph/*.graph.json` (kein Store, kein Konflikt mit einem laufenden Host).
 *
 * Das Verb liefert dem Generator die Aufrufe aus dem Code (`funcCalls` aus contracts, Bedeutung von RC-13)
 * und je Wirkkette die Abstände vom Auslöser (`ChainRoles.depth`); die Regel „Code vor Kette“ wendet der
 * Generator an (gemessen in CR-GC-1026, Lauf 5).
 *
 * @author andreas@siglochconsulting
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { z } from 'zod/v4';
import { chainRoles, funcCalls, readRealRef } from '@sigloch/contracts/se';
import { extractCodeFacts, toOntologyGraph } from '../kernel/conformance.js';
import { leseSnapshot, snapshotPfad } from '../kernel/harness-import.js';
import { typbindungen, type TypbindungErgebnis } from '../projections/typbindung.js';
import { ModellDatei } from '../kernel/modell-datei.js';

/** Ziel ohne `--ziel`, relativ zum Repo. */
export const TYPBINDUNG_ZIEL = 'tests/typbindung/bindungen.ts';

/** Aufrufvertrag des Verbs (CR-GC-1027): das Repo und optional der Pfad der Bindungsdatei. */
export const TypbindungOptionenSchema = z.strictObject({
  repoRoot: z.string(),
  ziel: z.string().optional(),
});
export type TypbindungOptionen = z.input<typeof TypbindungOptionenSchema>;

/** Falscher Aufruf: kein Snapshot. Die CLI endet mit Exit-Code 2. */
export class TypbindungAufrufFehler extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TypbindungAufrufFehler';
  }
}

/** Erzeugt den Text der Bindungsdatei aus Snapshot und Code, ohne zu schreiben. */
export function erzeugeTypbindung(repoRoot: string, ziel = TYPBINDUNG_ZIEL): TypbindungErgebnis {
  let pfad: string;
  try {
    pfad = join(repoRoot, snapshotPfad({ repoRoot }));
  } catch (err) {
    throw new TypbindungAufrufFehler(err instanceof Error ? err.message : String(err));
  }
  const graph = leseSnapshot(JSON.parse(new ModellDatei().text(pfad)!)).graph;
  const onto = toOntologyGraph(graph);
  const facts = extractCodeFacts({ graph, repoRoot });

  const quellen: Record<string, string> = {};
  for (const e of onto.elements) {
    if (e.type !== 'FUNC') continue;
    const r = readRealRef(e.attributes);
    if (r.state !== 'bound' || !r.value.file.endsWith('.ts')) continue;
    const datei = join(repoRoot, r.value.file);
    if (existsSync(datei)) quellen[r.value.file] = readFileSync(datei, 'utf8');
  }

  return typbindungen({
    graph: onto,
    rufe: funcCalls(onto, facts).map(({ from, to }) => ({ from, to })),
    tiefen: chainRoles(onto).map((k) => k.depth),
    quellen,
    ziel,
  });
}

/** Erzeugt und schreibt die Bindungsdatei; liefert Text und Befunde für den Bericht. */
export function executeTypbindung(optionen: TypbindungOptionen): TypbindungErgebnis {
  const { repoRoot, ziel = TYPBINDUNG_ZIEL } = TypbindungOptionenSchema.parse(optionen);
  const ergebnis = erzeugeTypbindung(repoRoot, ziel);
  const datei = join(repoRoot, ziel);
  mkdirSync(dirname(datei), { recursive: true });
  writeFileSync(datei, ergebnis.text);
  return ergebnis;
}
