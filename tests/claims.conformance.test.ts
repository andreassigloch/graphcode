/**
 * T-D1 (CR-GC-340) — the published numbers are asserted against the LIVING source.
 *
 * `docs/articles/*.md` and `README.md` state how many element types, connection
 * types, legal connection patterns, engine rules and MCP tools graphcode has (the
 * readiness dimensions were part of that list until CR-GC-757 struck the dimension). Every one of those came out of a contracts version, and every
 * contracts bump can make them silently false — which is exactly what the claim
 * audit of 2026-08-15 found (37/66/22 written, 36/72/25 shipped).
 *
 * Same shape as the tool/skill counts CR-GC-205 already derives from the live
 * registry: no magic constant to bump, the source of truth IS the source.
 *
 * CONTRACT WITH THE PROSE (decided here, used by CR-GC-339's text sweep): each
 * number is written as `<digits> <canonical phrase>`, so the test matches a phrase
 * instead of parsing prose. Whitespace between the number and the phrase may include
 * a line break — the articles are hard-wrapped.
 *
 *   13 element types · 7 connection types · 36 legal connection patterns
 *   72 engine rules  · 25 MCP tools            (state of the 2026-08-15 audit)
 *
 * "engine rules" rather than plain "rules" on purpose: the audit found the word
 * "rules" doing duty for BOTH the rule catalogue and the legal trace patterns, two
 * paragraphs apart. One word, one meaning.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import {
  ELEMENT_DEFINITIONS,
  TraceType,
  TRACE_PATTERNS,
  ALL_RULE_DEFS,
} from '@sigloch/contracts/se';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import type { HarnessConfig } from '@sigloch/contracts/harness';

const REPO_ROOT = join(__dirname, '..');
const ARTICLES_DIR = join(REPO_ROOT, 'docs', 'articles');

/** Every published document whose numbers this test owns. */
function publishedDocs(): { rel: string; text: string }[] {
  const docs = readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => ({ rel: join('docs/articles', f), text: readFileSync(join(ARTICLES_DIR, f), 'utf8') }));
  docs.push({ rel: 'README.md', text: readFileSync(join(REPO_ROOT, 'README.md'), 'utf8') });
  return docs;
}

/** `<digits><whitespace><phrase>` — the phrase may sit on the next line. */
function claimPattern(phrase: string): RegExp {
  return new RegExp(String.raw`(\d+)\s+${phrase.replace(/ /g, String.raw`\s+`)}`, 'g');
}

/** Line number of a character offset, 1-based — so a failure names a place, not a file. */
function lineOf(text: string, index: number): number {
  return text.slice(0, index).split('\n').length;
}

interface Claim {
  /** The canonical phrase as it appears in the prose. */
  phrase: string;
  /** The living value, read from contracts or from the tool registry. */
  actual: () => number;
}

describe('T-D1 (CR-GC-340): every published count matches the living source', () => {
  let tmp: string;
  let harness: GraphCodeHarness;
  let toolCount: number;

  beforeAll(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-claims-'));
    mkdirSync(join(tmp, '.graphcode'), { recursive: true });
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, '.graphcode/kuzu') });
    const config: HarnessConfig = {
      repoRoot: tmp,
      scope: { workspaceId: 'claims-ws', systemId: 'graphcode' },
      consumerType: 'system',
      preCommitTimeout: 5000,
    };
    harness = new GraphCodeHarness({ config, storage });
    await harness.initialize();
    // The tool count IS the live registry — never a hardcoded list (CR-GC-205).
    toolCount = Object.keys(bindToolsToHarness({ harness })).length;
  });

  afterAll(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  const claims = (): Claim[] => [
    { phrase: 'element types', actual: () => Object.keys(ELEMENT_DEFINITIONS).length },
    { phrase: 'connection types', actual: () => TraceType.options.length },
    { phrase: 'legal connection patterns', actual: () => TRACE_PATTERNS.length },
    /*
     * CR-SM-305: NICHT `ALL_RULE_DEFS.length`. Der Katalog traegt seit contracts 10.1 auch die
     * Kongruenz-Regeln (Profil `conformance`, RC-*), und die laufen nicht im Regellauf des Modells —
     * sie brauchen `CodeFacts` und werden von `evaluateAllRules` gar nicht ausgefuehrt. Die Zahl,
     * die den Satz im Artikel wahr macht, ist die der Regeln, die am Modell melden koennen, nicht
     * die Katalogzahl.
     *
     * CR-GC-757: gezaehlt wird ueber das Profil — dieselbe Menge, die vorher „hat eine Dimension"
     * hiess (`RULE_TO_DIMENSION` gibt es nicht mehr). Die Phrase „readiness dimensions" ist mit
     * der Dimension entfallen: es gibt keine lebende Quelle mehr, gegen die sie zu pruefen waere.
     */
    { phrase: 'engine rules', actual: () => ALL_RULE_DEFS.filter((r) => r.profile !== 'conformance').length },
    { phrase: 'MCP tools', actual: () => toolCount },
  ];

  it('states each count correctly wherever it appears', () => {
    const docs = publishedDocs();
    const wrong: string[] = [];

    for (const claim of claims()) {
      const expected = claim.actual();
      for (const doc of docs) {
        for (const m of doc.text.matchAll(claimPattern(claim.phrase))) {
          const found = Number(m[1]);
          if (found !== expected) {
            wrong.push(`${doc.rel}:${lineOf(doc.text, m.index)} — "${claim.phrase}": text says ${found}, live source says ${expected}`);
          }
        }
      }
    }

    expect(wrong).toEqual([]);
  });

  it('actually finds every claim — a phrase nobody uses would pass vacuously', () => {
    const docs = publishedDocs();
    const unused = claims()
      .filter((c) => !docs.some((d) => claimPattern(c.phrase).test(d.text)))
      .map((c) => c.phrase);

    // If a text sweep renames a phrase, the count assertion above silently stops
    // checking it. This is the guard against that: every canonical phrase must be
    // in use somewhere in the published set.
    expect(unused).toEqual([]);
  });

  it('the canonical phrases are unambiguous — "rules" alone never carries a count', () => {
    // The audit found "37 rules (constraints)" two paragraphs above "66 rules",
    // meaning two different things. Any bare "<n> rules" is that ambiguity coming
    // back; the catalogue is "engine rules", the grammar is "legal connection
    // patterns".
    const offenders: string[] = [];
    for (const doc of publishedDocs()) {
      for (const m of doc.text.matchAll(/(\d+)\s+rules\b/g)) {
        const preceding = doc.text.slice(Math.max(0, m.index - 20), m.index + m[0].length);
        if (/engine\s+rules\b/.test(preceding)) continue;
        offenders.push(`${doc.rel}:${lineOf(doc.text, m.index)} — bare "${m[0]}" (use "engine rules" or name the other thing)`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('the five live values are the ones the audit recorded (canary for a contracts bump)', () => {
    // Not a second source of truth: this fails LOUDLY on a contracts bump so someone
    // re-reads the articles, instead of the prose drifting behind a green suite.
    // Update this list together with the text, never instead of it.
    expect(claims().map((c) => `${c.phrase}=${c.actual()}`)).toEqual([
      'element types=12',
      'connection types=6',
      // CR-SM-341 (contracts 10.7.0): Muster `CR -relation-> SCHEMA` kommt dazu — 31 -> 32.
      // Der Kanarienvogel hat gesungen und diesmal hat ihn der Konsumenten-Sweep gehoert:
      // drei Artikel nannten noch 31, alle drei nachgezogen (CR-SM-347 par. 5a).
      // Prior: CR-SM-317 (contracts 5.1, CR-GC-522): `TEST -verify-> SCHEMA`, 30 -> 31.
      'legal connection patterns=32',
      // CR-SM-294..297: 72 -> 63. Neun Regeln ohne Gegenstand oder mit doppelter Aussage sind
      // gestrichen (R-03/R-14/R-27, AO-D01, CA-01, FC-01, PH-01, RT-01, CR-R04). Die Liste stand
      // hier auf 73 und war damit schon VOR diesem Schnitt eine Zahl daneben — der Kanarienvogel
      // hat gesungen, nur hat ihn niemand gehoert. Prior: CR-SM-247 (R-28 entfaellt).
      // CR-SM-307 (contracts 20): IO-02 kommt dazu, eine scorende Regel (PDR/arch) — 63 -> 64.
      // CR-SM-311 (contracts 21): RD-05 kommt dazu, die Untergrenze der Breite (PDR/arch) — 64 -> 65.
      // CR-SM-319 (contracts 26, CR-GC-522): R-32 kommt dazu, Vertragstest je SCHEMA (TRR/ver) — 65 -> 66.
      // CR-SM-327 (contracts Regelkatalog 28.0.0, CR-GC-533): MT-04 kommt dazu, LCOM4 an der FUNC-Whitebox (PDR) — 66 -> 67.
      // CR-SM-355 (contracts Regelkatalog 31.0.0, CR-GC-607): TR-01 und IR-01 kommen dazu — die Task-Ausgaenge
      // von trade / irr (PDR) — 67 -> 69. Drei Artikel nannten 67, alle drei nachgezogen.
      // CR-SM-357 (contracts Regelkatalog 32.0.0, CR-GC-616): UC-05, UC-06 und RD-03 entfallen — 69 -> 66.
      // Die beiden UC-Regeln sind zur SCHREIBREGEL in se:author-uc geworden (sie feuerten in 14 von
      // 21 Graphen an fast jedem UC), RD-03 hatte keinen Leser und feuerte einmal in 21 Graphen.
      // Wieder drei Artikel, wieder alle drei nachgezogen.
      // CR-SM-390 (contracts Regelkatalog 35.0.0, CR-GC-743): CR-R05 (Blatt-REQ ohne Bauauftrag) entfaellt
      // ersatzlos — 68 -> 67. Zwei Artikel nannten 68, beide nachgezogen.
      // CR-SM-395 (contracts 11, Regelkatalog 39.0.0, CR-GC-748): R-33 (der Graph hat ein System) und R-34
      // (der Datenfluss hat ein Schema) kommen dazu, die Existenz-Regeln der Stufen 1 und 8 — 67 -> 69.
      // Zwei Artikel nannten 67, beide nachgezogen.
      // CR-SM-396 (Regelkatalog 40.0.0, CR-GC-753): R-34 entfaellt wieder — die Grammatik (R-18) lehnt den
      // Datenfluss ohne Schema schon beim Schreiben ab — 69 -> 68. Zwei Artikel nannten 69, beide nachgezogen.
      // CR-SM-399/400 (Regelkatalog 42/43, CR-GC-755): IR-01 und TR-01 entfallen — eine Entscheidung ist ein
      // erledigter Auftrag, kein Feld im Vermerk — 68 -> 66.
      // CR-SM-401 (Regelkatalog 44, CR-GC-757): die Dimension entfaellt; gezaehlt wird, was nicht das Profil
      // `conformance` traegt — dieselbe Menge, weiter 66. „readiness dimensions=8" ist ersatzlos gestrichen.
      // CR-SM-420 (Regelkatalog 49.2.0, CR-GC-873): FC-06 kommt dazu, die Kette hat EINEN Ausloeser — 66 -> 67.
      // Zwei Artikel nannten 66, beide nachgezogen.
      // CR-SM-440 (contracts 12.13.0, CR-GC-932): CR-R02 entfaellt — 68 -> 67. Zwei Artikel nannten 68,
      // beide nachgezogen.
      // CR-SM-435 (contracts 12.14.0, CR-GC-953): RD-06 kommt dazu, eine Anforderung hat genau einen Erfueller —
      // 67 -> 68. Zwei Artikel nannten 67, beide nachgezogen.
      // CR-SM-436 (contracts 12.15.0, CR-GC-955): RD-07 kommt dazu, eine Anforderung springt nicht ueber eine
      // Ebene — 68 -> 69. Zwei Artikel nannten 68, beide nachgezogen.
      // CR-SM-442 (contracts 12.16.0, CR-GC-967): CL-01 entfaellt — 69 -> 68. Zwei Artikel nannten 69,
      // beide nachgezogen.
      // CR-SM-514/515 (contracts 12.22.0, CR-GC-1119): RD-08 (die REQ hat eine Herkunft) und RD-09 (die
      // Herkunft passt zur Erfuellung) kommen dazu — 68 -> 70. Zwei Artikel nannten 68, beide nachgezogen.
      'engine rules=70',
      // CR-GC-561: 25 -> 24. `graph_next_step` ist weg — zweites Steuerungswerkzeug auf
      // derselben Messung, ohne Konsument. Der Kanarienvogel hat die drei Textstellen gefunden.
      // CR-GC-685B: 24 -> 23. `graph_realize` ist weg — Binden ist ein Format-E-Patch
      // (`~ FUNC-x` + `@realRef`) ueber graph_mutate, der Bindungsreport steht in dessen Ergebnis.
      // CR-GC-1074 (2026-12-03): 23 -> 22. `rules_evaluate` ist weg (CR-GC-1065); drei Textstellen
      // (README, Artikel 03, Artikel 05) nachgezogen.
      // CR-GC-1212: 23 -> 24. `graph_sicht` kommt dazu; README, Artikel 03 und 05 nachgezogen.
      'MCP tools=24',
    ]);
  });
});
