/**
 * test-schlupf.ts — misst, ob die Testauswahl aus dem Graphen reicht (CR-GC-718, CR-GC-1047).
 *
 * WARUM: Die Frage ist, ob die volle Suite je einen roten Test fand, den die Auswahl derselben
 * Änderung nicht enthielt — der **Schlupf**. Seit CR-GC-1047 fährt niemand die Suite je CR lokal;
 * rechnet der CI-Job `schlupf-zeilen` (`scripts/schlupf-aus-ci.mjs`) je CR eine Zeile am Commit des Laufs;
 * `npm run messung` hängt sie an `docs/messung/testauswahl.jsonl` (CR-GC-1127).
 *
 * DIE ZUSAGE dahinter: die Tests der Blackboxen und ihrer Schnittstellen sind zu 100 % an
 * Laufadressen gebunden; was innerhalb einer Blackbox an Unit-Tests läuft, kennt die Blackbox
 * selbst (in der Auswahl: der direkte Import). `blackboxBindung` misst diese Zusage am Snapshot.
 *
 * Reine Funktionen — das Skript liest die Berichte und schreibt die Zeile.
 *
 * @author andreas@siglochconsulting
 */
import { relative } from 'node:path';
import { z } from 'zod/v4';
import type { Graph } from '@sigloch/graph-api-core';
import { leseVitestBericht, VitestBerichtTextSchema } from './verification-report.js';

/** CR-GC-1047: die CR-Kennungen einer Commit-Nachricht, in der Reihenfolge des ersten Auftretens, ohne Doppelte. */
export function crIdsAusNachricht(nachricht: string): string[] {
  return [...new Set(nachricht.match(/CR-[A-Z]+-\d+[A-Z]?/g) ?? [])];
}

const BindungsTeilSchema = z.object({ total: z.number().int(), gebunden: z.number().int(), offen: z.array(z.string()) });
const BlackboxBindungSchema = z.object({ blackbox: BindungsTeilSchema, schnittstelle: BindungsTeilSchema });

/** Antwort von `dauerVon`: Laufzeit in ms, Summe je Testdatei, der Auswahl und des Volllaufs. */
export const DauerSchema = z.object({ auswahlMs: z.number().int().nonnegative(), vollMs: z.number().int().nonnegative() });

/** Eine Zeile von `docs/messung/testauswahl.jsonl` — geprüft beim Schreiben und beim Lesen. */
export const SchlupfZeileSchema = z.object({
  cr: z.string().regex(/^CR-[A-Z]+-\d+[A-Z]?$/),
  at: z.string().min(1),
  code: z.string().min(1),
  /** Spur der Auswahl für die Änderung des CR. Nur `CODE` ist ein Beleg — VOLL wählt ohnehin alles. */
  spur: z.enum(['CODE', 'VOLL', 'KEINE']),
  ausgewaehlt: z.number().int(),
  ausGraph: z.number().int(),
  gesamt: z.number().int(),
  rot: z.array(z.string()),
  /** Rote Testdateien außerhalb der Auswahl. */
  schlupf: z.array(z.string()),
  /** Rote Testdateien außerhalb des Graph-Anteils allein (ohne den direkten Import). */
  schlupfNurGraph: z.array(z.string()),
  zusage: BlackboxBindungSchema,
  /** CR-GC-947 — fehlt in älteren Zeilen; fehlend heißt „nicht erfasst", nie 0 oder `false`. */
  linkModus: z.boolean().optional(),
  /** CR-GC-1127: warum ein CI-Lauf keinen Test fuhr (Spur `KEINE`, z. B. Schritt Type-check rot). Fehlt in Zeilen mit Test. */
  grund: z.string().min(1).optional(),
  /** CR-GC-1047: ID des CI-Laufs auf master, dessen Bericht die Zeile misst. Fehlt in Zeilen des lokalen Volllaufs. */
  ciRun: z.number().int().positive().optional(),
  /**
   * Rote Dateien, die die Umgebung verursacht: im Link-Modus erwartet rot, oder vom Autor als Störung
   * markiert (CR-GC-923: `npm pack` unter Last zweier paralleler Volläufe, einzeln grün). Sie stehen nicht in `schlupf`.
   */
  umgebung: z.array(z.string()).optional(),
  /** Laufzeit in ms, Summe je Testdatei (parallele Dateien addieren sich): der Auswahl und des Volllaufs. */
  dauer: DauerSchema.optional(),
  /**
   * Verträge an Modulgrenzen: im Modell (`da`) von der Pflichtmenge (`scripts/grenzmenge.mjs`). `FUNC` steht nur in
   * Zeilen bis CR-GC-1226; seither prüft RC-13 die Aufrufe.
   */
  grenzmenge: z
    .object({ FUNC: z.object({ pflicht: z.number().int(), da: z.number().int() }).optional(), SCHEMA: z.object({ pflicht: z.number().int(), da: z.number().int() }) })
    .optional(),
});
export type SchlupfZeile = z.infer<typeof SchlupfZeileSchema>;

/** Die JSONL-Datei → geprüfte Zeilen; eine kaputte Zeile bricht laut ab. */
export function leseSchlupfZeilen(text: string): SchlupfZeile[] {
  return text.split('\n').filter(Boolean).map((l) => SchlupfZeileSchema.parse(JSON.parse(l)));
}

/** Anfrage an `schlupfVon`: die roten Dateien, die Auswahl und ihr Anteil aus dem Graphen. */
export const SchlupfAnfrageSchema = z.object({ rot: z.array(z.string()), auswahl: z.array(z.string()), ausGraph: z.array(z.string()) });
/** Antwort von `schlupfVon`: rote Dateien ausserhalb der Auswahl und ausserhalb ihres Graph-Anteils. */
export const SchlupfAntwortSchema = z.object({ schlupf: z.array(z.string()), schlupfNurGraph: z.array(z.string()) });

/** Rote Dateien gegen die Auswahl derselben Änderung. */
export function schlupfVon({ rot, auswahl, ausGraph }: z.infer<typeof SchlupfAnfrageSchema>): z.infer<typeof SchlupfAntwortSchema> {
  const a = new Set(auswahl);
  const g = new Set(ausGraph);
  return { schlupf: rot.filter((f) => !a.has(f)), schlupfNurGraph: rot.filter((f) => !g.has(f)) };
}

/** Anfrage an `dauerVon`: der Berichtstext, die Dateien der Auswahl und die Umrechnung der Berichtspfade (CR-GC-1226). */
export const DauerAnfrageSchema = z.object({
  bericht: VitestBerichtTextSchema,
  auswahl: z.array(z.string()),
  relativ: z.function({ input: [z.string()], output: z.string() }),
});

/**
 * Laufzeit aus dem JSON-Bericht von vitest: je Testdatei `endTime - startTime`, summiert — einmal für die
 * Dateien der Auswahl, einmal für alle. Dateien laufen parallel; die Summe ist Rechenzeit, nicht Wanduhr.
 */
export function dauerVon({ bericht, auswahl, relativ }: z.infer<typeof DauerAnfrageSchema>): z.infer<typeof DauerSchema> {
  const a = new Set(auswahl);
  let auswahlMs = 0;
  let vollMs = 0;
  for (const t of leseVitestBericht(bericht)) {
    // Ohne Start und Ende gibt es keine Laufzeit — laut abbrechen, nie als 0 mitzaehlen.
    if (t.dauerMs === undefined) throw new Error(`dauerVon: ${t.name} traegt keine Laufzeit (startTime/endTime fehlen)`);
    vollMs += t.dauerMs;
    if (a.has(relativ(t.name))) auswahlMs += t.dauerMs;
  }
  return { auswahlMs: Math.round(auswahlMs), vollMs: Math.round(vollMs) };
}

/**
 * Die Folge ohne Schlupf, vom jüngsten CR rückwärts: CODE-CRs ohne Schlupf zählen, VOLL/KEINE
 * zählen nicht und brechen nicht ab, ein Schlupf bricht ab. Ein Schlupf in IRGENDEINEM Lauf eines
 * CR zählt — der Nachlauf nach dem Fix macht den ersten nicht ungeschehen (CR-GC-720: in CR-GC-719
 * verdeckte die jüngste Zeile drei rote Tests außerhalb der Auswahl).
 */
export function schlupfFreieFolge(zeilen: readonly SchlupfZeile[]): number {
  const jeCr = new Map<string, { at: string; spur: SchlupfZeile['spur']; schlupf: boolean }>();
  for (const z of [...zeilen].sort((x, y) => x.at.localeCompare(y.at))) {
    const vorher = jeCr.get(z.cr);
    jeCr.set(z.cr, { at: z.at, spur: z.spur, schlupf: (vorher?.schlupf ?? false) || z.schlupf.length > 0 });
  }
  const neueste = [...jeCr.values()].sort((x, y) => y.at.localeCompare(x.at));
  let folge = 0;
  for (const z of neueste) {
    if (z.schlupf) break;
    if (z.spur === 'CODE') folge++;
  }
  return folge;
}

export type BindungsTeil = z.infer<typeof BindungsTeilSchema>;
/** blackbox: TESTs an REQs, die eine Blackbox erfüllt (MOD, SYS, FCHAIN, Wurzel-FUNC).
 *  schnittstelle: realisierte Verträge (SCHEMA mit realRef an einem FLOW), je Vertrag ein gebundener TEST. */
export type BlackboxBindung = z.infer<typeof BlackboxBindungSchema>;

const gebunden = (attrs: Record<string, unknown> | undefined): boolean =>
  Array.isArray(attrs?.testRefs) && (attrs!.testRefs as Array<{ file?: string }>).some((r) => !!r?.file);

/** Die Zusage am Snapshot: Blackbox- und Schnittstellentests mit Laufadresse. */
export function blackboxBindung(graph: Graph): BlackboxBindung {
  const byUid = new Map(graph.nodes.map((n) => [n.uid, n]));
  const typ = (uid: string): string | undefined => byUid.get(uid)?.type;
  const kinder = new Set(
    graph.edges.filter((e) => e.edgeType === 'compose' && typ(e.sourceId) === 'FUNC' && typ(e.targetId) === 'FUNC').map((e) => e.targetId),
  );
  const istBlackbox = (uid: string): boolean => {
    const t = typ(uid);
    return t === 'MOD' || t === 'SYS' || t === 'FCHAIN' || (t === 'FUNC' && !kinder.has(uid));
  };
  const bbReq = new Set(
    graph.edges.filter((e) => e.edgeType === 'satisfy' && istBlackbox(e.sourceId) && typ(e.targetId) === 'REQ').map((e) => e.targetId),
  );
  const verify = graph.edges.filter((e) => e.edgeType === 'verify' && typ(e.sourceId) === 'TEST');

  const bbTests = [...new Set(verify.filter((e) => bbReq.has(e.targetId)).map((e) => e.sourceId))].sort();
  const bbOffen = bbTests.filter((uid) => !gebunden(byUid.get(uid)?.attributes));

  // Nur REALISIERTE Verträge (realRef), wie R-32: ein Vertrag ohne realRef hat keinen Code, den ein Test treffen kann.
  const realisiert = (uid: string): boolean => !!byUid.get(uid)?.attributes?.realRef;
  const vertraege = [
    ...new Set(
      graph.edges
        .filter((e) => e.edgeType === 'relation' && typ(e.sourceId) === 'FLOW' && typ(e.targetId) === 'SCHEMA' && realisiert(e.targetId))
        .map((e) => e.targetId),
    ),
  ].sort();
  const vOffen = vertraege.filter(
    (s) => !verify.some((e) => e.targetId === s && gebunden(byUid.get(e.sourceId)?.attributes)),
  );
  return {
    blackbox: { total: bbTests.length, gebunden: bbTests.length - bbOffen.length, offen: bbOffen },
    schnittstelle: { total: vertraege.length, gebunden: vertraege.length - vOffen.length, offen: vOffen },
  };
}

/**
 * Was ein vitest-Lauf über sich sagt: Exit, Signal und der Text des JSON-Berichts (`undefined` = nicht geschrieben),
 * dazu der Ordner, in dem er lief: die roten Dateien werden relativ zu ihm genannt.
 */
export const VitestLaufSchema = z.object({
  status: z.number().nullable(),
  signal: z.string().nullable(),
  bericht: z.string().optional(),
  wurzel: z.string().min(1),
});
export type VitestLauf = z.infer<typeof VitestLaufSchema>;

/** Ein Beleg nennt die roten Dateien; kein Beleg nennt den Grund. Grün ist nur ein Beleg ohne rote Datei. */
export const LaufUrteilSchema = z.discriminatedUnion('beleg', [
  z.object({ beleg: z.literal(true), rot: z.array(z.string()), gesamt: z.number() }),
  z.object({ beleg: z.literal(false), grund: z.string() }),
]);
export type LaufUrteil = z.infer<typeof LaufUrteilSchema>;

/**
 * Das Urteil über einen vitest-Lauf (CR-GC-854). Die roten Dateien kommen aus dem Bericht; ein
 * Lauf ist nur dann ein Beleg, wenn vitest einen Bericht schrieb UND Bericht und Exit dasselbe
 * sagen. Zwei Lücken des Berichts schließt das: ein Lauf ohne Bericht (vitest endete vorzeitig,
 * am 2026-10-25 im Ruhezustand mit exit 0) und ein Fehler außerhalb eines Tests (Unhandled Error:
 * exit 1, im Bericht ist jede Datei `passed`).
 */
export function laufUrteil(eingang: VitestLauf): LaufUrteil {
  const urteil = urteilAusLauf(eingang);
  // CR-GC-983: das Urteil geht an die Lanes — der Erzeuger prueft es (RC-04).
  LaufUrteilSchema.parse(urteil);
  return urteil;
}

function urteilAusLauf(eingang: VitestLauf): LaufUrteil {
  const lauf = VitestLaufSchema.parse(eingang);
  const exit = `exit ${lauf.status ?? '-'}${lauf.signal ? `, Signal ${lauf.signal}` : ''}`;
  if (lauf.bericht === undefined) {
    return { beleg: false, grund: `vitest endete ohne Bericht (${exit}) — der Lauf ist unvollstaendig.` };
  }
  const dateien = leseVitestBericht(lauf.bericht);
  const rot = dateien.filter((t) => t.status === 'failed').map((t) => relative(lauf.wurzel, t.name)).sort();
  if (lauf.status !== 0 && rot.length === 0) {
    return { beleg: false, grund: `vitest meldet rot (${exit}), der Bericht nennt keine rote Datei — ein Fehler ausserhalb eines Tests.` };
  }
  return { beleg: true, rot, gesamt: dateien.length };
}
