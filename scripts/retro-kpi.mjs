#!/usr/bin/env node
// retro-kpi — post-project KPI evaluator (CR-GC-212).
//
// Computes the 6 standard KPIs (docs/messung/kennzahlen.md) from a session-data JSON the agent
// assembles during the retro: graph-vs-grep tool usage (transcript), graphcode audit-stats
// (applied/rejected), findings (graph_readiness stages) start→end, git net-LOC, plan conformance,
// and R-19/R-20 binding coverage at close. The agent reads `graphcode audit-*` / graph_readiness
// over MCP (no 2nd DB handle here — this runner only reads the JSON + git).
//
// Logic (computeKpis / renderKpiTable) is exported + unit-tested; the main block
// reads ./retro-session.json (or argv[2]), auto-fills git net-LOC, and prints the table.
//
// Usage: node scripts/retro-kpi.mjs [session.json]
//        node scripts/retro-kpi.mjs --protokoll <sitzung.jsonl> [...]   (Kennzahlen je Sitzung, CR-GC-897)
//        node scripts/retro-kpi.mjs --verlauf [<repo>]   (Verstoesse ueber alle committeten Graph-Staende, CR-GC-914)
// @author andreas@siglochconsulting
import { readFileSync, existsSync } from 'node:fs';
import { execSync, execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

/** Round to 2 decimals for deterministic, comparable KPI values. */
const r2 = (n) => Math.round(n * 100) / 100;

/**
 * Compute the 6 KPIs from session data. Pure — every input is supplied by the caller
 * (the agent reads the audit + readiness tools over MCP, the transcript for tool counts, git for LOC).
 *
 * `s` shape: `{ toolUsage:{graphCalls,grepGlobDocReads,mutate?,impact?,expand?,rulesEvaluate?},`
 * `audit:{applied,rejected}, findings:{start,end}, git:{netLoc,tokens?},`
 * `plan:{dependsOnViolations}, binding:{coveragePct} }`.
 */
export function computeKpis(s) {
  const grep = Math.max(1, s.toolUsage.grepGlobDocReads ?? 0);
  return {
    // KPI 1 — Graph-vs-Grep ratio. No threshold (Leitlinie T-E1): every search the graph could
    // have answered is reported as potential, not judged.
    graphVsGrepRatio: r2((s.toolUsage.graphCalls ?? 0) / grep),
    // KPI 2 — tool usage counts (no target; a usage profile).
    toolUsage: {
      mutate: s.toolUsage.mutate ?? 0,
      impact: s.toolUsage.impact ?? 0,
      expand: s.toolUsage.expand ?? 0,
      rulesEvaluate: s.toolUsage.rulesEvaluate ?? 0,
    },
    // KPI 3 — tokens per net LOC. Target ↓. null if tokens not captured (transcript follow-up).
    tokenPerLoc: s.git.tokens != null && s.git.netLoc > 0 ? r2(s.git.tokens / s.git.netLoc) : null,
    // KPI 4 — plan conformance: # CRs violating depends-on order. Target 0.
    planConformance: s.plan.dependsOnViolations,
    // KPI 5 — gate health: applied÷rejected + findings delta start→end (sum of `graph_readiness.stages`).
    gateHealth: {
      appliedRejectedRatio: r2((s.audit.applied ?? 0) / Math.max(1, s.audit.rejected ?? 0)),
      findingsDelta: (s.findings.end ?? 0) - (s.findings.start ?? 0),
    },
    // KPI 6 — binding coverage: R-19/R-20 (testRef/codeRef) at close. Target 100%.
    bindingCoverage: s.binding.coveragePct,
  };
}

// ---------------------------------------------------------------------------
// KPI 1 aus dem Sitzungsprotokoll (CR-GC-639)
// ---------------------------------------------------------------------------
//
// Bis CR-GC-639 zaehlte hier niemand: `computeKpis` bekam `toolUsage` von Hand, waehrend der Retro.
// `rig/referenz-change/messen.mjs` zaehlte dann selbst — mit EIGENER Definition (nur Lesezugriffe,
// ohne Doc-Reads). Zwei Definitionen derselben Kennzahl laufen auseinander, ohne dass es jemand
// merkt. Diese EINE Zaehlung folgt `docs/messung/kennzahlen.md`:
//
//   KPI 1 = graph_*-Aufrufe ÷ (Grep + Glob + Doc-Read)
//
// „Grep" umfasst auch `grep`/`find`/`rg` in einem Bash-Aufruf — in Claude-Code-Sitzungen laeuft
// die Suche fast immer ueber Bash, das dedizierte Grep-Werkzeug zaehlte am Referenz-Change 0.
// „Doc-Read" ist das Lesen der AUSGABEN, die GRAPHCODE.md ausdruecklich verbietet:
// `docs/graph/`, `docs/views/`, `.graphcode/` — nicht das Lesen von Quelltext.

const IST_GRAPH = (name) => typeof name === 'string' && name.startsWith('mcp__graphcode__');
const GRAPH_SCHREIBT = new Set(['graph_mutate', 'graph_merge', 'graph_reseed', 'graph_realize', 'graph_export', 'graph_test_ingest']);
const kurz = (name) => name.replace(/^mcp__graphcode__/, '');
const AUSGABE_PFAD = /(^|[\s'"/])(docs\/graph\/|docs\/views\/|\.graphcode\/)/;
/**
 * Die Befehle, die ein Bash-Aufruf wirklich AUSFUEHRT — je Pipeline der Kopf.
 *
 * Gezaehlt werden darf nur, was laeuft, nicht was als Text in einem Befehl steht. Zwei gemessene
 * Fehlzaehlungen haben das erzwungen:
 *   - `npm test | grep FAIL` — der grep NACH der Pipe filtert eine Ausgabe und fragt nichts ueber den
 *     Code (29 von 188 greps in der Sitzung, aus der diese Zaehlung stammt).
 *   - Heredocs, die Dateien schreiben und `npm test` nur ERWAEHNEN — an CR-GC-639 selbst 7 von 8
 *     gezaehlten „Volllaeufen".
 * Also: Heredoc-Rumpf weg, `echo`/`printf`-Argumente zaehlen nicht, dann je Segment (`&&`, `||`, `;`,
 * Zeilenumbruch) der Kopf der Pipeline, ohne vorangestelltes `env -u X` und `VAR=wert`.
 */
export function befehlsKoepfe(cmd) {
  const ohneHeredoc = cmd.replace(/<<-?\s*['"]?(\w+)['"]?[^\n]*\n[\s\S]*?\n\1[ \t]*(?=\n|$)/g, '');
  return pipelineKoepfe(ohneHeredoc)
    .map((kopf) => kopf.replace(/^env(\s+-u\s+\S+|\s+\w+=\S*)*\s+/, '').replace(/^(\w+=\S*\s+)+/, ''))
    .filter((kopf) => kopf && !/^(echo|printf)\b/.test(kopf));
}

/**
 * Exit-Codes, die ein Verb als ANTWORT gibt, nicht als Fehler (CR-GC-1110). `graphcode status` endet mit 1, wenn Host oder
 * Dashboard nicht laufen (`src/cli.ts`, `statusIsHealthy`): So fragt ein Skript den Zustand ab. Ein Werkzeugbericht, der
 * jeden Exit ungleich 0 als Fehler zaehlt, zaehlt sonst eine richtige Antwort als Fehler des Werkzeugs.
 * `kopf` ist ein Kopf aus `befehlsKoepfe`; `tests/exit-antwort.test.ts` haelt die Liste an cli.ts.
 */
const ANTWORT_CODES = [{ verb: /^(npx\s+)?graphcode\s+status\b/, codes: [1] }];
export function exitIstAntwort(kopf, code) {
  return ANTWORT_CODES.some((a) => a.verb.test(String(kopf).trim()) && a.codes.includes(code));
}

/**
 * Zerlegt an `&&`, `||`, `;`, Zeilenumbruch und nimmt je Segment den Teil vor der ersten Pipe —
 * aber nur an Trennern AUSSERHALB von Anfuehrungszeichen. Gemessener Anlass: `grep -E "a|b" datei`
 * wurde an dem `|` im Muster zerschnitten, und der Dateiname dahinter ging verloren.
 */
function pipelineKoepfe(cmd) {
  const koepfe = [];
  let seg = '', quote = null, inPipe = false;
  const ende = () => { koepfe.push(seg.trim()); seg = ''; inPipe = false; };
  for (let i = 0; i < cmd.length; i++) {
    const c = cmd[i], n = cmd[i + 1];
    if (quote) { if (c === quote) quote = null; if (!inPipe) seg += c; continue; }
    if (c === '"' || c === "'") { quote = c; if (!inPipe) seg += c; continue; }
    if ((c === '&' && n === '&') || (c === '|' && n === '|')) { ende(); i++; continue; }
    if (c === ';' || c === '\n') { ende(); continue; }
    if (c === '|') { inPipe = true; continue; }
    if (!inPipe) seg += c;
  }
  ende();
  return koepfe.filter(Boolean);
}

/**
 * Eine SUCHE fragt das Repo. Ein grep ueber die Ausgabedatei eines Testlaufs in /tmp liest ein Log —
 * das ist keine Frage, die der Graph haette beantworten koennen (am Referenz-Change 6 von 33).
 */
const istSuche = (koepfe) =>
  koepfe.some((k) => /^(grep|find|rg|git\s+grep)\s/.test(k) && !/(^|\s|["'])(\/private)?\/tmp\//.test(k));

/** Alle tool_use-Bloecke eines Protokollausschnitts, in Reihenfolge. */
function werkzeugAufrufe(saetze) {
  const out = [];
  for (const d of saetze) {
    const c = d?.message?.content;
    if (!Array.isArray(c)) continue;
    for (const b of c) if (b?.type === 'tool_use') out.push(b);
  }
  return out;
}

/**
 * Der Ausschnitt eines Protokolls, der zu EINEM CR gehoert: ab dem ersten Satz, der die CR-ID
 * nennt (meist die Ausgabe von `aise dispatch prepare`), bis zu dem Satz, der ihn nach
 * `docs/cr/done/` verschiebt — oder bis zum Ende, solange er offen ist (der Hook laeuft direkt
 * nach dem Abschluss, da IST das Ende der Abschluss). Ohne das Ende zaehlte ein frueh
 * geschlossener CR rueckwirkend alles mit, was die Sitzung danach tat — gemessen an CR-GC-630:
 * 19 Volllaeufe statt 3.
 *
 * Nennt kein Satz die ID, ist das Fenster LEER — nicht das ganze Protokoll: eine Messung ueber
 * die falsche Arbeit ist schlimmer als keine.
 */
export function fensterFuer(saetze, crId) {
  const texte = saetze.map((d) => JSON.stringify(d));
  const i = texte.findIndex((t) => t.includes(crId));
  if (i < 0) return [];
  const abschluss = texte.findIndex((t, k) => k > i && t.includes(`docs/cr/done/${crId}`));
  return saetze.slice(i, abschluss < 0 ? saetze.length : abschluss + 1);
}

/** Werkzeugnutzung im Format von `computeKpis(...).toolUsage`, plus drei ausgewiesene Extras. */
export function werkzeugNutzung(saetze) {
  const n = {
    graphCalls: 0, grepGlobDocReads: 0, mutate: 0, impact: 0, expand: 0, rulesEvaluate: 0,
    // Extras — nicht Teil von KPI 1, aber das, was man zum Deuten braucht:
    graphReads: 0,   // Schreiben hat keinen grep-Ersatz; wer nur schreibt, hat nicht GEFRAGT
    volllaeufe: 0,   // `npm test` — die volle Suite
    selektiv: 0,     // `npx vitest run <dateien>` — die Auswahl
  };
  for (const b of werkzeugAufrufe(saetze)) {
    const name = b.name ?? '';
    const input = b.input ?? {};
    if (IST_GRAPH(name)) {
      const k = kurz(name);
      n.graphCalls++;
      if (!GRAPH_SCHREIBT.has(k)) n.graphReads++;
      if (k === 'graph_mutate') n.mutate++;
      if (k === 'graph_impact') n.impact++;
      if (k === 'graph_expand') n.expand++;
      if (k === 'rules_evaluate' || k === 'rules_get_violations') n.rulesEvaluate++; // alte Transkripte nennen rules_evaluate
      continue;
    }
    if (name === 'Grep' || name === 'Glob') { n.grepGlobDocReads++; continue; }
    if (name === 'Read' && AUSGABE_PFAD.test(String(input.file_path ?? ''))) { n.grepGlobDocReads++; continue; }
    if (name === 'Bash') {
      const koepfe = befehlsKoepfe(String(input.command ?? ''));
      const liestAusgabe = koepfe.some((k) => /^(cat|sed|head|tail|less)\b/.test(k) && AUSGABE_PFAD.test(k));
      if (istSuche(koepfe) || liestAusgabe) n.grepGlobDocReads++;
      if (koepfe.some((k) => /^npm (test|run test)\b/.test(k))) n.volllaeufe++;
      if (koepfe.some((k) => /^npx vitest run\b/.test(k))) n.selektiv++;
    }
  }
  return n;
}

/** Ein Claude-Code-Protokoll (JSONL) lesen; eine abgeschnittene letzte Zeile wird uebergangen. */
export function leseProtokoll(pfad) {
  const saetze = [];
  for (const z of readFileSync(pfad, 'utf8').split('\n')) {
    if (!z.trim()) continue;
    try { saetze.push(JSON.parse(z)); } catch { /* Teilzeile am Ende einer laufenden Sitzung */ }
  }
  return saetze;
}

// ---------------------------------------------------------------------------
// Kennzahlen je Sitzung aus dem Protokoll (CR-GC-897..899)
// ---------------------------------------------------------------------------
//
// Ein ZUG ist eine Antwort des Modells: alle Protokollzeilen mit derselben `message.id`. Claude Code
// schreibt je Inhaltsblock eine Zeile; ohne das Zusammenfassen zaehlte ein Zug mit drei Aufrufen
// dreimal. Der KONTEXT eines Zuges ist alles, was das Modell in diesem Zug liest:
// input + cache_read + cache_creation.

const AENDERT = new Set(['Edit', 'Write', 'NotebookEdit', 'MultiEdit', 'mcp__graphcode__graph_mutate']);

/** Die Zuege eines Protokolls in Reihenfolge: Kontext, Ausgabe, Werkzeugaufrufe. */
export function zuege(saetze) {
  const byId = new Map();
  for (const d of saetze) {
    if (d?.type !== 'assistant' || d.isSidechain) continue;
    const m = d.message;
    if (!m?.id) continue;
    let z = byId.get(m.id);
    if (!z) {
      z = { kontext: 0, ausgabe: 0, aufrufe: [] };
      byId.set(m.id, z);
    }
    const u = m.usage ?? {};
    z.kontext = (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0);
    z.ausgabe = u.output_tokens ?? 0;
    for (const b of Array.isArray(m.content) ? m.content : []) {
      if (b?.type === 'tool_use') z.aufrufe.push({ name: b.name ?? '', input: b.input ?? {} });
    }
  }
  return [...byId.values()];
}

/**
 * CR-GC-897 — der Einstieg einer Sitzung: Zuege, Kontext und Token bis zur ersten Aenderung
 * (Edit/Write oder graph_mutate), dazu der Kontext je Zug ueber die ganze Sitzung.
 * Gemessen in immo-infra: 22..78 Zuege bis zur ersten Aenderung, Kontext dann 140..296 k.
 */
export function einstieg(saetze) {
  const zs = zuege(saetze);
  const i = zs.findIndex((z) => z.aufrufe.some((a) => AENDERT.has(a.name)));
  const bis = i < 0 ? zs : zs.slice(0, i + 1);
  return {
    zuege: zs.length,
    zuegeBisAenderung: i < 0 ? null : i + 1,
    kontextBeiAenderung: i < 0 ? null : zs[i].kontext,
    tokenBisAenderung: i < 0 ? null : bis.reduce((n, z) => n + z.kontext + z.ausgabe, 0),
    kontextJeZug: zs.length ? Math.round(zs.reduce((n, z) => n + z.kontext, 0) / zs.length) : 0,
  };
}

/** Was als „gleicher Aufruf" zaehlt: das Werkzeug, bei Bash das erste Wort des ersten Befehls. */
function aufrufArt(a) {
  if (a.name !== 'Bash') return a.name;
  const kopf = befehlsKoepfe(String(a.input?.command ?? ''))[0] ?? '';
  return `Bash:${kopf.split(/\s+/)[0]}`;
}

/**
 * CR-GC-898 — Zuege mit genau einem Werkzeugaufruf, und die Folgen aus 3+ gleichen Einzelaufrufen.
 * Gemessen in immo-infra: 1642 von 2174 Zuegen mit Werkzeugen (76 %) hatten genau einen Aufruf;
 * Folgen gleicher Einzelaufrufe (python3, grep, graph_mutate, ssh) kosteten rund 150 Zuege.
 * Jeder Zug liest den ganzen Kontext neu — darum zaehlt die Folge in Kontext-Token.
 */
export function einzelaufrufe(saetze) {
  const mitWerkzeug = zuege(saetze).filter((z) => z.aufrufe.length > 0);
  const einzeln = mitWerkzeug.filter((z) => z.aufrufe.length === 1);
  let folgen = 0, folgenZuege = 0, folgenKontext = 0;
  let lauf = [];
  const schliessen = () => {
    if (lauf.length >= 3) {
      folgen += 1;
      folgenZuege += lauf.length;
      folgenKontext += lauf.reduce((n, z) => n + z.kontext, 0);
    }
    lauf = [];
  };
  for (const z of mitWerkzeug) {
    const art = z.aufrufe.length === 1 ? aufrufArt(z.aufrufe[0]) : null;
    if (art === null || (lauf.length > 0 && aufrufArt(lauf[0].aufrufe[0]) !== art)) schliessen();
    if (art !== null) lauf.push(z);
  }
  schliessen();
  return {
    zuegeMitWerkzeug: mitWerkzeug.length,
    einzeln: einzeln.length,
    anteilEinzeln: mitWerkzeug.length ? Math.round((einzeln.length / mitWerkzeug.length) * 100) : 0,
    kontextEinzeln: einzeln.reduce((n, z) => n + z.kontext, 0),
    folgen,
    folgenZuege,
    folgenKontext,
  };
}

const FRAGEN = new Set(['graph_tests', 'graph_context', 'graph_impact', 'graph_expand']);
const TESTLAUF = /^(npm (test|run test)\b|npx vitest run\b|npm run verify:(code|full)\b)/;

/**
 * CR-GC-899 — wurde das Modell befragt, oder nur beschrieben? Fragen (graph_tests, graph_context,
 * graph_impact, graph_expand) gegen Schreibzuege (graph_mutate), und der Anteil der Testlaeufe, denen
 * ein graph_tests vorausging (seit dem vorigen Testlauf). `npm run verify:code` zaehlt als befragt —
 * es waehlt mit derselben Funktion wie graph_tests. Gemessen in immo-infra: 31 Fragen zu 124 Schreibzuegen.
 */
export function modellBefragt(saetze) {
  let fragen = 0, schreibzuege = 0, testlaeufe = 0, mitAuswahl = 0, gefragt = false;
  for (const z of zuege(saetze)) {
    for (const a of z.aufrufe) {
      const k = kurz(a.name);
      if (IST_GRAPH(a.name) && FRAGEN.has(k)) fragen += 1;
      if (k === 'graph_tests') gefragt = true;
      if (k === 'graph_mutate') schreibzuege += 1;
      if (a.name !== 'Bash') continue;
      for (const kopf of befehlsKoepfe(String(a.input?.command ?? ''))) {
        if (!TESTLAUF.test(kopf)) continue;
        testlaeufe += 1;
        if (gefragt || /^npm run verify:code\b/.test(kopf)) mitAuswahl += 1;
        gefragt = false;
      }
    }
  }
  return {
    fragen,
    schreibzuege,
    testlaeufe,
    testlaeufeMitAuswahl: mitAuswahl,
    anteilMitAuswahl: testlaeufe ? Math.round((mitAuswahl / testlaeufe) * 100) : 0,
  };
}

/** Die Kennzahlen einer Sitzung als Tabelle — eine Zeile je Kennzahl. */
export function renderSitzung(saetze) {
  const e = einstieg(saetze);
  const a = einzelaufrufe(saetze);
  const b = modellBefragt(saetze);
  const k = (n) => (n == null ? 'keine Aenderung' : `${Math.round(n / 1000)} k`);
  const rows = [
    ['Einstieg: Zuege bis zur ersten Aenderung', e.zuegeBisAenderung ?? 'keine Aenderung', '< 10'],
    ['Einstieg: Kontext bei der ersten Aenderung', k(e.kontextBeiAenderung), '< 100 k'],
    ['Einstieg: Token bis zur ersten Aenderung', k(e.tokenBisAenderung), '↓'],
    ['Kontext je Zug (Schnitt, ' + e.zuege + ' Zuege)', k(e.kontextJeZug), '↓'],
    [`Einzelaufrufe: Zuege mit genau einem Aufruf (von ${a.zuegeMitWerkzeug})`, `${a.einzeln} (${a.anteilEinzeln} %), ${k(a.kontextEinzeln)}`, '↓'],
    ['Einzelaufrufe: Folgen aus 3+ gleichen', `${a.folgen} Folgen, ${a.folgenZuege} Zuege, ${k(a.folgenKontext)}`, '0'],
    ['Modell befragt: Fragen zu Schreibzuegen', `${b.fragen}:${b.schreibzuege}`, '↑'],
    ['Modell befragt: Testlaeufe mit Auswahl aus dem Graphen', `${b.testlaeufeMitAuswahl} von ${b.testlaeufe} (${b.anteilMitAuswahl} %)`, '100 %'],
  ];
  return ['| Kennzahl | Wert | Ziel |', '|---|---|---|', ...rows.map((r) => `| ${r[0]} | ${r[1]} | ${r[2]} |`)].join('\n');
}

/** Render the KPI set as a markdown table. */
export function renderKpiTable(k) {
  const rows = [
    ['Graph-vs-Grep ratio', String(k.graphVsGrepRatio), '— (keine Schwelle, T-E1)'],
    ['Tool usage (mutate/impact/expand/rules)', `${k.toolUsage.mutate}/${k.toolUsage.impact}/${k.toolUsage.expand}/${k.toolUsage.rulesEvaluate}`, '—'],
    ['Tokens per net-LOC', k.tokenPerLoc == null ? 'n/a' : String(k.tokenPerLoc), '↓'],
    ['Plan conformance (depends-on violations)', String(k.planConformance), '0'],
    ['Gate health (applied÷rejected)', String(k.gateHealth.appliedRejectedRatio), '—'],
    ['Findings Δ (start→end)', String(k.gateHealth.findingsDelta), '↓'],
    ['Binding coverage (R-19/R-20)', `${k.bindingCoverage}%`, '100%'],
  ];
  return ['| KPI | Value | Target |', '|---|---|---|', ...rows.map((r) => `| ${r[0]} | ${r[1]} | ${r[2]} |`)].join('\n');
}

/** Net LOC from `git diff --shortstat` (insertions − deletions), 0 if unavailable. */
function gitNetLoc() {
  try {
    const out = execSync('git diff --shortstat HEAD', { encoding: 'utf8' });
    const ins = Number(/(\d+) insertion/.exec(out)?.[1] ?? 0);
    const del = Number(/(\d+) deletion/.exec(out)?.[1] ?? 0);
    return ins - del;
  } catch {
    return 0;
  }
}

// --- main: read the session JSON, auto-fill git net-LOC, print the table ---
// ── CR-GC-914 / CR-GC-946: Verlauf ueber alle committeten Graph-Staende ─────────────────────────
// Gerechnet wird beim Host-Paket (`verlaufFuerRepo` aus `dist/`) — dieselbe Rechnung wie
// `graph_readiness({verlauf})`: Marken, Befunde je Stufe (Plan eigene Stufe), Fehler, Steuerwert, Tests,
// Ketten. Jeder Stand mit dem HEUTIGEN Regelwerk und ohne Code-Abgleich (RC-Regeln braucht den Quellbaum).

/** Ab dieser relativen Aenderung der offenen Befunde gegen den Vorstand gilt ein Stand als Sprung. */
const SPRUNG_SCHWELLE = 0.1;

/** Jeder Stand, dessen offene Befunde um mehr als 10 % vom Vorstand abweichen. Rein. */
export function sprungListe(states) {
  return states.filter((s, i) => i > 0 && Math.abs(s.open - states[i - 1].open) > SPRUNG_SCHWELLE * Math.max(1, states[i - 1].open));
}

/** Alle committeten Staende von `repo` mit Commit-Betreff, dazu die Spruenge. */
export async function verlauf(repo) {
  const { verlaufFuerRepo } = await import(pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'index.js')).href);
  const h = verlaufFuerRepo({ repoRoot: repo });
  const betreff = (hash) => execFileSync('git', ['-C', repo, 'log', '-1', '--format=%s', hash], { encoding: 'utf8' }).trim();
  const states = h.states.map((s) => ({ ...s, betreff: betreff(s.hash) }));
  return { states, spruenge: sprungListe(states), skipped: h.skipped, measureMs: h.measureMs, skippedRules: h.skippedRules };
}

const stufe = (s, name) => s.stages.find((x) => x.name === name)?.findings ?? 0;
const zeile = (s) => {
  const plan = stufe(s, 'Plan');
  const marken = s.marks.filter((m) => m.reached).map((m) => m.id).join(' ') || '-';
  return `| ${s.ts.slice(0, 10)} | ${s.short} | ${s.elements} | ${s.errors} | ${marken} | ${s.open - plan} | ${plan} | ${s.open} | ${s.betreff} |`;
};

export function renderVerlauf(v) {
  const kopf = '| Datum | Commit | Elemente | Fehler | Marken | Befunde ohne Plan | Befunde Plan | alle | Betreff |\n|---|---|---|---|---|---|---|---|---|';
  return [
    `## Verlauf: ${v.states.length} Staende, gemessen in ${v.measureMs} ms` + (v.skipped ? `, ${v.skipped} nicht messbar` : '') +
      (v.skippedRules?.length ? ` (ohne ${v.skippedRules.join(', ')})` : ''),
    '',
    kopf,
    ...v.states.map(zeile),
    '',
    `## Spruenge (offene Befunde > ${SPRUNG_SCHWELLE * 100} % gegen den Vorstand): ${v.spruenge.length}`,
    '',
    kopf,
    ...v.spruenge.map(zeile),
  ].join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1] && process.argv[2] === '--verlauf') {
  console.log(renderVerlauf(await verlauf(process.argv[3] ?? process.cwd())));
} else if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1] && process.argv[2] === '--protokoll') {
  // CR-GC-897: die Kennzahlen je Sitzung, direkt aus einem oder mehreren Protokollen (JSONL).
  const pfade = process.argv.slice(3);
  if (pfade.length === 0) {
    console.error('retro-kpi --protokoll <sitzung.jsonl> [...]: mindestens ein Protokoll nennen.');
    process.exit(1);
  }
  for (const p of pfade) console.log(`### ${p}\n\n${renderSitzung(leseProtokoll(p))}\n`);
} else if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const path = process.argv[2] ?? 'retro-session.json';
  if (!existsSync(path)) {
    console.error(
      `retro-kpi: no session file at ${path}.\n` +
        'Assemble it during the retro (se-retro): toolUsage (transcript), audit (graphcode audit-stats), ' +
        'findings {start,end} (graph_readiness: sum of stages[].findings), git {netLoc,tokens}, plan {dependsOnViolations}, binding {coveragePct}.',
    );
    process.exit(1);
  }
  const session = JSON.parse(readFileSync(path, 'utf8'));
  if (session.git?.netLoc == null) session.git = { ...session.git, netLoc: gitNetLoc() };
  console.log(renderKpiTable(computeKpis(session)));
}
