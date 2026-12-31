/**
 * testreport.ts — der RÜCKWEG: Testergebnisse in den Graphen und je REQ heraus (CR-GC-327).
 *
 * Der Hinweg stand seit CR-GC-134/204: `graph_tests` löst einen changeSet über
 * `TEST.attributes.testRefs` in einen minimalen `vitest run`-Befehl auf. Der Rückweg
 * fehlte — kein Pfad brachte das Ergebnis eines Laufs zurück. Das Feld dafür ist seit
 * jeher deklariert (`testResult: passed|failed|skipped|pending`), es schrieb es nur nie
 * jemand: auf graph-view-edit feuerte VR-01 für ALLE 14 TEST-Knoten, während die Suite
 * dort 537/537 grün lief.
 *
 * Die teure Folge steht in einem ausgelieferten Dokument: die VCRM
 * (`docs/views/testmatrix.md`) zeigte für jeden REQ ein `✓`, und dieses Häkchen bedeutet
 * ausschließlich „es existiert eine verify-Kante" — nicht „ein Test lief und bestand".
 * Ein Prüfer, der es als Verifikationsnachweis liest, liest es falsch.
 *
 * Zwei Regeln, an denen hier nichts weich wird:
 *   1. **Nie still verwerfen.** Eine Runner-Datei ohne passenden `testRefs`-Eintrag erscheint als
 *      `unresolved` — dieselbe Regel wie bei `graph_tests`.
 *   2. **Kein Default auf grün.** Ein TEST ohne Ergebnis ist `not-run`, weder bestanden
 *      noch weggelassen.
 *
 * ÜBERSCHREIBEN, nicht stapeln (Entscheidung 2026-08-12): ein neuer Lauf ersetzt das
 * Ergebnis; wer den alten Stand sehen will, geht über die Historie zurück (Audit-Trail /
 * `graph_timetravel`, CR-GC-311) — dort steht jede Ingest-Mutation mit ihrer
 * graphVersion. Deshalb trägt der Knoten KEINEN eigenen Lauf-Stempel. Ein Evidenzfeld am
 * TEST braucht ein Ontologie-Feld und ist bewusst nicht Teil dieses CR.
 *
 * graphcode führt nichts aus: hier kommt das Ergebnis eines fremden Laufs an.
 *
 * @author andreas@siglochconsulting
 */

import type { Graph, GraphNode } from '@sigloch/graph-api-core';
import { z } from 'zod/v4';
import { TestResult, readTestRefs } from '@sigloch/contracts/se';

/** Das Ergebnis eines Laufs, wie die Ontologie es kennt. */
export type TestResultValue = (typeof TestResult.options)[number];

/** Die Attribute eines TEST-Knotens, aus denen sein Ergebnis folgt (`testRefs`, Altbestand `testResult`). */
export const TestErgebnisAnfrageSchema = z.record(z.string(), z.unknown());
/** Das Ergebnis einer Abnahme: das eines Laufs oder `not-run`. */
export const TestErgebnisSchema = z.enum([...TestResult.options, 'not-run']);
export type TestErgebnis = z.infer<typeof TestErgebnisSchema>;

/** Eine Datei aus dem Runner-Report, auf das Nötigste reduziert. */
export interface RunnerFileResult {
  /** Repo-relativer Pfad der Testdatei, wie der Runner ihn meldet. */
  file: string;
  result: TestResultValue;
  /** Werkzeug des Laufs; der vitest-Report setzt es nicht, dort gilt vitest (CR-GC-901). */
  tool?: string;
  /** Repo-relativer Pfad zum Lauf-Artefakt, z. B. das Protokoll eines Tests von Hand (CR-GC-964). */
  evidence?: string;
}

/** Was der Ingest je TEST-Knoten zu schreiben hat. */
export const TestResultAssignmentSchema = z.object({
  testUid: z.string().min(1),
  file: z.string().min(1),
  result: TestResult,
  evidence: z.string().min(1).optional(),
});
export type TestResultAssignment = z.infer<typeof TestResultAssignmentSchema>;

/** Eine neue Bindung: die Datei nennt die TEST-uid im Kopf und traegt noch keine (CR-GC-901). */
export const TestRefBindingSchema = TestResultAssignmentSchema.extend({ tool: z.string().min(1) });
export type TestRefBinding = z.infer<typeof TestRefBindingSchema>;

/**
 * Der Zugang des Ingest zur Datei selbst (CR-GC-901). Rein bleibt `planIngest` trotzdem: es
 * bekommt Funktionen, keinen Dateisystem-Zugriff.
 *   - `relativ`: der repo-relative Pfad, oder undefined, wenn die Datei ausserhalb des Repos liegt.
 *   - `lies`: der Inhalt, oder undefined, wenn die Datei nicht lesbar ist.
 *   - `tool`: das Werkzeug des Laufs (vitest beim Report), noetig fuer den testRefs-Eintrag.
 */
export interface KopfZugang {
  relativ(file: string): string | undefined;
  lies(relFile: string): string | undefined;
  tool(entry: RunnerFileResult): string | undefined;
  /** CR-GC-1194: die Zahl der lebenden Faelle der Datei (it/test ohne skip/todo); undefined, wenn sie fehlt. */
  lebendeFaelle(relFile: string): number | undefined;
}

export interface IngestPlan {
  assignments: TestResultAssignment[];
  /** Ungebundene Dateien, deren Kopf eine TEST-uid nennt — der Ingest bindet sie (CR-GC-901). */
  bindings: TestRefBinding[];
  /** Runner-Dateien ohne passenden `testRefs`-Eintrag — gemeldet, nie still verworfen. */
  unresolved: Array<{ file: string; reason: string }>;
}

/**
 * Normalisiert einen Pfad für den Vergleich Runner ↔ `testRefs[].file`.
 *
 * Der Runner meldet je nach Aufruf absolut oder mit `./`-Präfix, der Graph hält den
 * repo-relativen Pfad. Verglichen wird deshalb auf dem gemeinsamen Suffix — aber NUR
 * auf ganzen Segmenten, damit `atests/foo.test.ts` nicht als `tests/foo.test.ts` gilt.
 */
function normalizePath(path: string): string {
  return path.replace(/\\/g, '/').replace(/^\.\//, '');
}

/** true, wenn beide Pfade auf dieselbe Datei zeigen (Segment-Suffix-Vergleich). */
export function samePath(a: string, b: string): boolean {
  const x = normalizePath(a);
  const y = normalizePath(b);
  if (x === y) return true;
  const shorter = x.length <= y.length ? x : y;
  const longer = x.length <= y.length ? y : x;
  return longer.endsWith(`/${shorter}`);
}

/** Alle `testRefs`-Dateien eines Knotens — leer, wenn er keine gültige Bindung trägt. */
function testRefFiles(node: GraphNode): string[] {
  const read = readTestRefs(node.attributes);
  return read.state === 'bound' ? read.value.map((r) => r.file) : [];
}

/**
 * Runner-Ergebnis → Schreibplan.
 *
 * Zugeordnet wird über `testRefs[].file`, NICHT über Namensraten: ein TEST-Knoten, der auf
 * eine Datei zeigt, bekommt deren Ergebnis. Zeigen mehrere Knoten auf dieselbe Datei,
 * bekommen alle dasselbe Ergebnis (1:n ist zulässig — ein File verifiziert mehrere REQ).
 */
/**
 * Die TEST-uids im Kopf einer Testdatei (CR-GC-901) — rein, Text rein, uids raus (eindeutig,
 * in Reihenfolge). Kopf = die Zeilen vor der ersten Codezeile: Leerzeilen und Kommentare
 * (`//`, `/*`, `*`, `#`). Eine uid im Rumpf zaehlt nicht: dort nennt ein Test fremde Knoten als Daten.
 */
export function testUidsImKopf(text: string): string[] {
  const uids: string[] = [];
  for (const zeile of text.split('\n')) {
    const z = zeile.trim();
    if (z !== '' && !/^(\/\/|\/\*|\*|#)/.test(z)) break;
    for (const m of z.matchAll(/(?<![\w-])TEST-[A-Za-z0-9][\w-]*/g)) if (!uids.includes(m[0])) uids.push(m[0]);
  }
  return uids;
}

const OHNE_BINDUNG = 'no TEST node carries a testRefs entry pointing at this file';

/**
 * CR-GC-901: eine Datei ohne Bindung wird gebunden, wenn ihr Kopf GENAU EINE TEST-uid dieses
 * Modells nennt. Sonst bleibt sie `unresolved`, und der Grund sagt, was fehlt — so bindet der
 * Lauf selbst, statt dass der Agent nachtraeglich einen Schreibzug macht.
 */
function bindeUeberKopf(
  tests: GraphNode[],
  entry: RunnerFileResult,
  kopf: KopfZugang,
): { binding: TestRefBinding } | { reason: string } {
  const rel = kopf.relativ(entry.file);
  if (rel === undefined) return { reason: `${OHNE_BINDUNG}; the file lies outside the repo` };
  const text = kopf.lies(rel);
  if (text === undefined) return { reason: `${OHNE_BINDUNG}; the file is not readable at ${rel}` };
  const uids = testUidsImKopf(text);
  if (uids.length === 0) {
    return { reason: `${OHNE_BINDUNG}, and its head names no TEST uid — name the TEST in the file's head comment, then ingest again` };
  }
  // Nur TEST-Knoten dieses Modells zaehlen: Prosa wie "eine TEST-uid" im Kopf macht nichts mehrdeutig.
  const treffer = tests.filter((t) => uids.includes(t.uid));
  if (treffer.length === 0) {
    return { reason: `${OHNE_BINDUNG}; its head names ${uids.join(', ')}, which is no TEST in this model` };
  }
  if (treffer.length > 1) {
    return { reason: `${OHNE_BINDUNG}; its head names ${treffer.map((t) => t.uid).join(', ')} — a test file belongs to one TEST (R-29)` };
  }
  const test = treffer[0];
  const tool = kopf.tool(entry);
  if (!tool) return { reason: `${OHNE_BINDUNG}; its head names ${test.uid}, but the run gives no tool — pass results[].tool` };
  return { binding: { testUid: test.uid, file: rel, result: entry.result, tool, ...(entry.evidence ? { evidence: entry.evidence } : {}) } };
}

/**
 * CR-GC-1194: ein `passed` braucht eine Datei mit lebendem Fall. Der Grund der Ablehnung, sonst undefined;
 * `tool: manuell` ist ein Protokoll, keine Datei mit Faellen. Ausserhalb des Repos ist nichts zu pruefen.
 */
function keinLebenderFall(entry: RunnerFileResult, tool: string | undefined, kopf: KopfZugang): string | undefined {
  if (entry.result !== 'passed' || tool === 'manuell') return undefined;
  const rel = kopf.relativ(entry.file);
  if (rel === undefined) return undefined;
  const n = kopf.lebendeFaelle(rel);
  if (n === undefined) return `passed refused: file ${rel} is missing`;
  return n === 0 ? `passed refused: ${rel} has no live test case (only it.todo/it.skip)` : undefined;
}

export function planIngest(graph: Graph, files: RunnerFileResult[], kopf: KopfZugang): IngestPlan {
  const tests = graph.nodes.filter((n) => n.type === 'TEST');
  const assignments: TestResultAssignment[] = [];
  const bindings: TestRefBinding[] = [];
  const unresolved: IngestPlan['unresolved'] = [];
  // CR-GC-1052: ein Knoten mit ungueltigen testRefs bindet keine Datei — das ist etwas anderes als
  // "kein Knoten bindet sie". Wortlaut wie report.ts: `invalid testRefs: <Fehler>`, dazu die uid.
  const ungueltig = tests.flatMap((t) => {
    const read = readTestRefs(t.attributes);
    return read.state === 'invalid' ? [`${t.uid}: invalid testRefs: ${read.error}`] : [];
  });

  for (const entry of files) {
    // CR-GC-338: ein Knoten kann n Dateien binden — er passt, wenn IRGENDEINE davon
    // die gelaufene ist. Nur die erste zu pruefen liesse den Visual-Lauf einer Abnahme
    // als "no TEST node carries a binding" auflaufen, obwohl er gebunden ist.
    const matches = tests.filter((t) => testRefFiles(t).some((f) => samePath(f, entry.file)));
    if (matches.length === 0) {
      const b = bindeUeberKopf(tests, entry, kopf);
      const grund = 'binding' in b ? keinLebenderFall(entry, b.binding.tool, kopf) : undefined;
      if (grund !== undefined) unresolved.push({ file: entry.file, reason: grund });
      else if ('binding' in b) bindings.push(b.binding);
      else unresolved.push({ file: entry.file, reason: ungueltig.length > 0 ? ungueltig.join('; ') : b.reason });
      continue;
    }
    const manuell = matches.some((t) => {
      const read = readTestRefs(t.attributes);
      return read.state === 'bound' && read.value.some((r) => samePath(r.file, entry.file) && r.tool === 'manuell');
    });
    const grund = keinLebenderFall(entry, manuell ? 'manuell' : entry.tool, kopf);
    if (grund !== undefined) {
      unresolved.push({ file: entry.file, reason: grund });
      continue;
    }
    for (const t of matches) {
      assignments.push({ testUid: t.uid, file: entry.file, result: entry.result, ...(entry.evidence ? { evidence: entry.evidence } : {}) });
    }
  }

  return { assignments, bindings, unresolved };
}

/** Ein `testRefs`-Eintrag, dessen Ergebnis zurückgenommen wird. */
export const TestResultWithdrawalSchema = z.object({ testUid: z.string().min(1), file: z.string().min(1) });
export type TestResultWithdrawal = z.infer<typeof TestResultWithdrawalSchema>;

/**
 * Betroffene Tests → Rücknahmeplan (CR-GC-799).
 *
 * Zurückgenommen wird je `testRefs`-Eintrag, der ein Ergebnis trägt — außer `frisch` liefert im
 * selben Aufruf eines für diese Datei. Ein Eintrag ohne Ergebnis gilt als nicht bestanden
 * (FM-03, VR-01); die Rücknahme braucht deshalb keinen eigenen Zustand.
 */
export function planWithdrawal(graph: Graph, impactedTestUids: string[], frisch: RunnerFileResult[]): TestResultWithdrawal[] {
  const betroffen = new Set(impactedTestUids);
  const withdrawn: TestResultWithdrawal[] = [];
  for (const t of graph.nodes) {
    if (t.type !== 'TEST' || !betroffen.has(t.uid)) continue;
    const read = readTestRefs(t.attributes);
    if (read.state !== 'bound') continue;
    for (const r of read.value) {
      if (r.result === undefined) continue;
      if (frisch.some((f) => samePath(f.file, r.file))) continue;
      withdrawn.push({ testUid: t.uid, file: r.file });
    }
  }
  return withdrawn;
}

/**
 * Der vitest-JSON-Bericht (`--reporter=json`), wie ihn jeder Leser sieht (CR-GC-1186).
 *
 * `name` und `status` trägt jede Datei; Zeiten und Fälle fehlen in knappen Berichten und bleiben dann
 * `undefined` — nie 0, nie `passed`. Der Schlüssel `testResults` steht NUR hier: wer den Bericht liest,
 * ruft `leseVitestBericht` (Engstelle „Vitest-Bericht lesen", `tests/engpass-ein-leser.test.ts`).
 */
export const VitestBerichtSchema = z.object({
  testResults: z.array(
    z.object({
      name: z.string(),
      status: z.string(),
      startTime: z.number().optional(),
      endTime: z.number().optional(),
      assertionResults: z.array(z.object({ status: z.string().optional() })).optional(),
    }),
  ),
});

/** Der Text des vitest-Berichts (JSON), wie `vitest --reporter=json` ihn schreibt; Eingang des Lesers (CR-GC-1186). */
export const VitestBerichtTextSchema = z.string();

/** Eine Testdatei des Berichts: Datei-Status, Status je Fall und Laufzeit (nur wenn Start und Ende da sind). */
export const VitestDateiSchema = z.object({
  name: z.string(),
  status: z.string(),
  faelle: z.array(z.string().optional()),
  dauerMs: z.number().optional(),
});
export type VitestDatei = z.infer<typeof VitestDateiSchema>;

/** Die Dateien des Berichts: Ausgang des Lesers. */
export const VitestDateienSchema = z.array(VitestDateiSchema);

/**
 * Der eine Leser des vitest-Berichts. Kein JSON, ohne Feld `testResults` oder mit einer Datei ohne
 * `name`/`status` scheitert er laut — ein Bericht, den niemand lesen kann, ist kein leerer Bericht.
 */
export function leseVitestBericht(raw: z.infer<typeof VitestBerichtTextSchema>): z.infer<typeof VitestDateienSchema> {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (err) {
    throw new Error(`leseVitestBericht: not valid JSON — ${err instanceof Error ? err.message : String(err)}`);
  }
  const bericht = VitestBerichtSchema.safeParse(json);
  if (!bericht.success) {
    throw new Error(`leseVitestBericht: not a vitest \`--reporter=json\` report (\`testResults\` with name and status per file) — ${bericht.error.message}`);
  }
  return bericht.data.testResults.map((t) => ({
    name: t.name,
    status: t.status,
    faelle: (t.assertionResults ?? []).map((c) => c.status),
    ...(t.startTime !== undefined && t.endTime !== undefined ? { dauerMs: Math.max(0, t.endTime - t.startTime) } : {}),
  }));
}

/**
 * vitest `--reporter=json` → `RunnerFileResult[]`.
 *
 * Datei-Status-Abbildung: `passed`/`failed` direkt; eine Datei, deren Fälle alle
 * übersprungen wurden, ist `skipped`. Alles andere ist `pending` — nicht `passed`.
 * Ein unbekannter Status darf nie nach grün aufgerundet werden.
 */
export function parseVitestJson(raw: string): RunnerFileResult[] {
  return leseVitestBericht(raw).map((file) => {
    let result: TestResultValue;
    if (file.status === 'passed') result = 'passed';
    else if (file.status === 'failed') result = 'failed';
    else if (file.faelle.length > 0 && file.faelle.every((c) => c === 'skipped' || c === 'pending')) result = 'skipped';
    else result = 'pending';
    return { file: file.name, result };
  });
}

/**
 * Eine TEST-Zeile im Prüfreport.
 *
 * `result`: `not-run`, solange kein Lauf ein Ergebnis geschrieben hat — nie ein Default auf grün.
 * CR-GC-338/CR-SM-231b: das Ergebnis haengt PRO EINTRAG. Die Abnahme gilt als bestanden,
 * wenn JEDER Eintrag `passed` ist — "irgendeiner gruen" liesse einen gruenen Unit-Lauf
 * einen roten Visual-Lauf verdecken. Ein Eintrag ohne Ergebnis ist nicht bestanden.
 */
export const TestReportRowSchema = z.object({
  testUid: z.string(),
  testName: z.string(),
  /** Die gebundenen Dateien — leer bei konzeptionellem TEST. */
  testRefs: z.array(z.string()),
  result: TestErgebnisSchema,
});
export type TestReportRow = z.infer<typeof TestReportRowSchema>;

/** Eine REQ-Zeile im Prüfreport: Kante vorhanden ist nicht dasselbe wie bestanden. */
export const RequirementVerificationSchema = z.object({
  reqUid: z.string(),
  reqName: z.string(),
  /** Es existiert mindestens eine verify-Kante. Sagt NICHTS über einen Lauf aus. */
  hasVerifyTrace: z.boolean(),
  /** Jeder verifizierende TEST bestand — nur dann ist Verifikation belegt. */
  passed: z.boolean(),
  tests: z.array(TestReportRowSchema),
});
export type RequirementVerification = z.infer<typeof RequirementVerificationSchema>;

export const VerificationReportSchema = z.object({
  requirements: z.array(RequirementVerificationSchema),
  summary: z.object({
    requirements: z.number(),
    /** REQ mit verify-Kante — der Wert, den die VCRM bisher als „verified" zeigte. */
    withVerifyTrace: z.number(),
    /** REQ, deren TESTs alle bestanden haben — der Wert, der Verifikation BELEGT. */
    passed: z.number(),
    /** REQ mit Kante, aber ohne einen einzigen Lauf. Die Lücke, um die es geht. */
    neverRun: z.number(),
    failed: z.number(),
  }),
});
export type VerificationReport = z.infer<typeof VerificationReportSchema>;

/**
 * Das Ergebnis einer Abnahme ueber ALLE ihre Eintraege — oder `not-run`.
 *
 * CR-SM-231b: `testResult` haengt nicht mehr am Knoten, sondern je `testRefs`-Eintrag.
 * Aggregation hier ist bewusst streng: **jeder** Eintrag muss `passed` sein. Sonst gilt das
 * schlechteste vorliegende Ergebnis; fehlt eines, ist die Abnahme `not-run` — nicht gelaufen
 * ist nicht gruen.
 */
export function resultOf(attributes: z.infer<typeof TestErgebnisAnfrageSchema>): TestErgebnis {
  const refs = readTestRefs(attributes);
  if (refs.state === 'bound') {
    const results = refs.value.map((r) => r.result);
    if (results.some((r) => r === undefined)) return 'not-run';
    if (results.some((r) => r === 'failed')) return 'failed';
    if (results.some((r) => r === 'skipped')) return 'skipped';
    if (results.some((r) => r === 'pending')) return 'pending';
    return 'passed';
  }
  const parsed = TestResult.safeParse(attributes.testResult);
  return parsed.success ? parsed.data : 'not-run';
}

/**
 * Projektion REQ × TEST × Ergebnis.
 *
 * `passed` verlangt: mindestens eine verify-Kante UND jeder verifizierende TEST steht
 * auf `passed`. Ein TEST ohne Lauf zieht den REQ NICHT nach grün — genau die
 * Verwechslung, wegen der die VCRM 72 von 72 REQ als verifiziert auswies.
 */
export function verificationReport(graph: Graph): VerificationReport {
  const byUid = new Map(graph.nodes.map((n) => [n.uid, n]));
  const verifiers = new Map<string, string[]>(); // REQ-uid → TEST-uids
  for (const e of graph.edges) {
    if (e.edgeType !== 'verify') continue;
    const list = verifiers.get(e.targetId);
    if (list) list.push(e.sourceId);
    else verifiers.set(e.targetId, [e.sourceId]);
  }

  const requirements: RequirementVerification[] = [];
  for (const req of graph.nodes.filter((n) => n.type === 'REQ')) {
    const testUids = verifiers.get(req.uid) ?? [];
    const tests: TestReportRow[] = [];
    for (const uid of testUids) {
      const node = byUid.get(uid);
      if (!node) continue;
      tests.push({
        testUid: uid,
        testName: node.name,
        testRefs: testRefFiles(node),
        result: resultOf(node.attributes),
      });
    }
    requirements.push({
      reqUid: req.uid,
      reqName: req.name,
      hasVerifyTrace: tests.length > 0,
      passed: tests.length > 0 && tests.every((t) => t.result === 'passed'),
      tests,
    });
  }

  return {
    requirements,
    summary: fasseZusammen(requirements),
  };
}

/**
 * Die Kopfzahlen ueber GENAU die Zeilen, die die Antwort traegt (CR-GC-613).
 *
 * Ausgelagert, weil `graph_test_report` seine Antwort auf die Arbeitsmenge der Sitzung schneidet
 * und die Kopfzahlen dann ueber die geschnittene Menge gelten muessen. Eine Zusammenfassung ueber
 * 81 REQ neben 10 gelieferten Zeilen waeren zwei Wahrheiten in einer Antwort.
 */
export function fasseZusammen(requirements: readonly RequirementVerification[]): VerificationReport['summary'] {
  return {
    requirements: requirements.length,
    withVerifyTrace: requirements.filter((r) => r.hasVerifyTrace).length,
    passed: requirements.filter((r) => r.passed).length,
    neverRun: requirements.filter((r) => r.hasVerifyTrace && r.tests.every((t) => t.result === 'not-run')).length,
    failed: requirements.filter((r) => r.tests.some((t) => t.result === 'failed')).length,
  };
}
