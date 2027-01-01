/**
 * T-B1 / T-B3 / T-B5 (CR-GC-341) — the process branch of the steering proof.
 *
 * Claim b) says graphcode steers a project through the SE process. `readiness.model.test.ts`
 * already proves the gate ORDER is a partition of the rule set, and
 * `generate.test.ts:228` proves a gate cannot be skipped on a reached threshold.
 * What was missing is the CONTROL LOOP: that applying the steering repeatedly walks
 * a graph forward without falling back and without circling.
 *
 *   T-B1  graph maturity      → the first mark not reached           (the ladder)
 *   T-B3  rounds in the loop  → monotone progress, no circling       (the ratchet)
 *   T-B5  defer              → focus moves, state does not           (control)
 *
 * No LLM: the actuator is the scripted, deliberately dumb `scriptedActor` from the
 * shared fixture. A stochastic actuator would make a red run unattributable — did
 * the controller mis-compute or did the model write badly? (CR-GC-340 §2.1.)
 *
 * SCOPE, STATED PLAINLY: the ratchet here is asserted on MONOTONICITY and
 * NON-CIRCLING over a bounded run, not on reaching `phase: 'handoff'`. Handoff
 * additionally requires all four phase gates to be rule-COMPLETE, i.e. an actuator
 * with a canonical repair for essentially every rule in the catalogue. That is a
 * property of the actuator, not of the controller under test, and faking it would
 * make this file measure its own fixture. Where the scripted actuator runs out, the
 * test says so by name instead of going quietly green.
 *
 * Real disk Kuzu (temp dir), no mocks.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { ALL_RULE_DEFS, Mark, MARK_STAGE } from '@sigloch/contracts/se';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { generationStep } from '../src/loop/generate.js';
import { STAGE_FOCUS_TYPES, RULE_CLAUSE } from '../src/loop/generate-klauseln.js';
import { computeMarks } from '../src/kernel/measure/readiness.js';
import { takeSteeringSnapshot } from '../src/kernel/measure/steering-snapshot.js';
import { ARCH_FIXTURE, makeSteeringConfig, parseFocusKey, scriptedActor, legeTestdateien } from './fixtures/steering-graphs.js';
import type { MutateCommand, RuleViolation } from '@sigloch/contracts/harness';

/** Round cap. Generous but finite: a controller that circles must fail, not hang. */
const MAX_ROUNDS = 30;

interface Round {
  round: number;
  phase: string;
  focusKey: string | null;
  ruleId: string | null;
  blockingErrors: number;
  /** Distinct rules with an open finding in the steering stream — the ratchet's scalar; SMALLER is better. */
  openRules: number;
  applied: boolean;
  /** true when the batch was accepted but changed nothing — stagnation. */
  noop: boolean;
}

const befund = (ruleId: string, severity: RuleViolation['severity']): RuleViolation => ({
  ruleId, severity, elementId: 'X-1', message: `${ruleId} (Fixture)`,
});

describe('T-B1 (CR-GC-341): the ladder is read off the measurement, not off prose', () => {
  // CR-GC-748: die Leiter sind die Marken, und ihre Reihenfolge ist die der Stufen (contracts
  // `MARK_STAGE`). `currentPhaseGate` — die eigene Rechnung „erstes unvollstaendiges Gate" — gibt es
  // nicht mehr; die erste nicht erreichte Marke IST die aktuelle. Tabellengetrieben ueber den Katalog:
  // je Marke eine Existenz-Regel ihrer Stufen, keine Regel-ID steht hier.
  const existenzVor = (mark: (typeof Mark.options)[number]) =>
    ALL_RULE_DEFS.find((r) => r.mark === mark && r.role === 'existence');
  const ersteOffene = (violations: RuleViolation[]) => computeMarks(violations).find((m) => !m.reached)?.id ?? null;

  it('walks the marks in stage order as the missing sets are added, one mark at a time', () => {
    const mitExistenz = Mark.options.filter((m) => existenzVor(m));
    expect(mitExistenz.length).toBeGreaterThan(1);
    // Alles offen: die aktuelle Marke ist die erste.
    let offen = mitExistenz.map((m) => befund(existenzVor(m)!.id, existenzVor(m)!.severity));
    expect(ersteOffene(offen)).toBe(mitExistenz[0]);
    // Der Reihe nach schliessen: die aktuelle Marke rueckt genau eine weiter, am Ende ist keine offen.
    for (const [i, mark] of mitExistenz.entries()) {
      offen = offen.filter((v) => v.ruleId !== existenzVor(mark)!.id);
      expect(ersteOffene(offen)).toBe(mitExistenz[i + 1] ?? null);
    }
    // Die Reihenfolge der Marken ist die ihrer Stufen.
    const stufen = Mark.options.map((m) => MARK_STAGE[m]);
    expect(stufen).toEqual([...stufen].sort((a, b) => a - b));
  });

  it('clearing a LATER mark first does not advance the current one', () => {
    const [erste, ...spaeter] = Mark.options.filter((m) => existenzVor(m));
    expect(spaeter.length).toBeGreaterThan(0);
    const nurErste = [befund(existenzVor(erste!)!.id, existenzVor(erste!)!.severity)];
    expect(ersteOffene(nurErste)).toBe(erste);
    // …und jede spaetere Marke bleibt mit offen: was eine fruehe haelt, haelt alle danach.
    expect(computeMarks(nurErste).every((m) => !m.reached)).toBe(true);
  });
});

describe('T-B3 / T-B5 (CR-GC-341): the ratchet, and the control that makes it readable', () => {
  let tmp: string;
  let harness: GraphCodeHarness;

  beforeEach(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-ratchet-'));
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') });
    harness = new GraphCodeHarness({ config: makeSteeringConfig(tmp), storage });
    await harness.initialize();
    await harness.importGraph(ARCH_FIXTURE);
  });

  afterEach(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  const step = (defer: string[] = []) =>
    generationStep({ graph: harness.getGraph(), policy: harness.getMetricPolicy(), intent: 'steering reference system', threshold: harness.getFocusThreshold(), defer });

  /** Run the loop, deferring any focus whose repair changed nothing (what the real driver does). */
  async function runLoop(): Promise<Round[]> {
    const trace: Round[] = [];
    const deferred: string[] = [];
    for (let round = 0; round < MAX_ROUNDS; round++) {
      const s = step(deferred);
      // CR-GC-748: the scalar comes from the same snapshot the step is cut from (the rule coverage
      // per phase it used to be read off is gone).
      const offen = new Set(takeSteeringSnapshot({ graph: harness.getGraph(), policy: harness.getMetricPolicy() }).violations.map((v) => v.rule_id)).size;
      const focus = s.focusKey ? parseFocusKey(s.focusKey) : null;

      if (s.phase === 'handoff' || !s.focusKey || !focus) {
        trace.push({ round, phase: s.phase, focusKey: s.focusKey, ruleId: null, blockingErrors: s.blockingErrors, openRules: offen, applied: false, noop: false });
        break;
      }

      const batch = scriptedActor(focus, round);
      if (!batch) {
        // The scripted actuator has no canonical repair for this rule. Recorded as
        // a stop, never as progress — see the scope note at the top of the file.
        trace.push({ round, phase: s.phase, focusKey: s.focusKey, ruleId: focus.ruleId, blockingErrors: s.blockingErrors, openRules: offen, applied: false, noop: false });
        break;
      }

      const before = harness.getGraph();
      const sizeBefore = before.nodes.length + before.edges.length;
      legeTestdateien(tmp, batch);
      const res = await harness.mutate({ commands: batch as MutateCommand[] });
      const after = harness.getGraph();
      const noop = res.success && after.nodes.length + after.edges.length === sizeBefore;

      trace.push({ round, phase: s.phase, focusKey: s.focusKey, ruleId: focus.ruleId, blockingErrors: s.blockingErrors, openRules: offen, applied: res.success, noop });

      if (!res.success) break;
      // Stagnation handling is the DRIVER's job, and `defer` is the published knob
      // for it (CR-GC-281): a finding the actuator could not actually move gets
      // stood down so the next-weakest one comes up.
      if (noop) deferred.push(s.focusKey);
    }
    return trace;
  }

  it('T-B3 — repeated steering never falls back: the set of open rules never grows and blocking errors never rise', async () => {
    const trace = await runLoop();

    /*
     * CR-GC-616: hier stand `toBeGreaterThan(3)` — eine EICHZAHL auf den Regelkatalog, nicht auf
     * den Regler. Mit UC-05/UC-06 (seit CR-SM-357 Schreibregel in `se:author-uc` statt Regel)
     * fielen dem Scriptor drei Runden Reparaturarbeit weg, und die Zahl wurde rot, ohne dass am
     * Gegenstand des Tests irgendetwas passiert waere.
     *
     * Zugesichert wird stattdessen, was die Scope-Notiz oben verspricht: der Lauf faellt nie
     * zurueck, er macht netto Fortschritt, und wo er endet, endet er NAMENTLICH — an einer Regel,
     * fuer die der Scriptor bewusst keine kanonische Reparatur hat.
     *
     * CR-GC-749: bis hierher war das R-21 (CR-SM-334 fuehrt Zweig 3 ausdruecklich als
     * NICHT-Operator). Seit der Schritt nach Stufe waehlt, kommt der Lauf zuerst an die Stufe
     * „Datenfluss": R-31 verlangt, dass eine Funktion verdrahtet ist (Eingang und Ausgang). Welcher
     * Datenfluss das ist, ist Modellierung — eine mechanische FLOW-Kante waere dort dasselbe wie bei
     * R-21: ein Test, wo die Modellierung fehlt. R-21 (Stufe „Test") erreicht der Lauf nicht mehr.
     * Davor liegen, in dieser Reihenfolge: R-18 (der Datenfluss ohne Vertrag — ein Fehler, er steht
     * vor jeder Stufe), UC-02, R-02, R-30.
     */
    expect(trace.length).toBeGreaterThan(1);
    const last = trace[trace.length - 1];
    expect(last.applied, `Lauf endete an ${last.ruleId}, aber mit angewandtem Batch`).toBe(false);
    expect(last.ruleId, 'der Scriptor lief an einer ANDEREN Regel aus — entscheiden, nicht uebernehmen').toBe('R-31');

    for (let i = 1; i < trace.length; i++) {
      expect(trace[i].openRules, `open rules rose at round ${trace[i].round}`).toBeLessThanOrEqual(trace[i - 1].openRules);
      expect(trace[i].blockingErrors, `blocking errors rose at round ${trace[i].round}`).toBeLessThanOrEqual(trace[i - 1].blockingErrors);
    }

    // Net progress, not merely "did not get worse" — measured on the open rules. Blocking errors
    // are Gate-Schuld only since CR-SM-353 (UC-01/UC-02 are warnings now). CR-GC-749: the fixture's
    // one pre-existing error (the data flow without a contract) is now the FIRST thing the step
    // asks for, so the count falls to zero instead of holding.
    expect(trace[trace.length - 1].openRules).toBeLessThan(trace[0].openRules);
    expect(trace[0].blockingErrors).toBeGreaterThan(0);
    expect(trace[trace.length - 1].blockingErrors).toBe(0);
    // And the rounds walk the stages forward — never an earlier one after a later one.
    const stufen = trace.filter((r) => r.ruleId !== null).map((r) => {
      const st = ALL_RULE_DEFS.find((d) => d.id === r.ruleId)!.stage;
      return st === 'immer' ? 0 : st;
    });
    expect(stufen).toEqual([...stufen].sort((a, b) => a - b));
  });

  it('T-B3 — the driver does not circle: a focus set is revisited at most once, and never after it is deferred', async () => {
    const trace = await runLoop();

    // A single revisit is legitimate and expected: the actuator may make a REAL
    // edit that still does not clear the finding (measured: a new ACTOR io edge
    // that leaves FC-01 open). Only the SECOND attempt is recognisable as
    // stagnation, and that is when defer fires. Circling would be unbounded
    // revisits — that is what must not happen.
    const visits = new Map<string, number>();
    for (const r of trace) {
      if (!r.focusKey) continue;
      visits.set(r.focusKey, (visits.get(r.focusKey) ?? 0) + 1);
    }
    const circling = [...visits.entries()].filter(([, n]) => n > 2).map(([k, n]) => `${k} x${n}`);
    expect(circling).toEqual([]);

    // And once a focus is stood down it stays down — otherwise defer would only
    // postpone the loop instead of breaking it out.
    for (const r of trace) {
      if (!r.noop || !r.focusKey) continue;
      const later = trace.filter((p) => p.round > r.round && p.focusKey === r.focusKey);
      expect(later, `deferred focus came back: ${r.focusKey}`).toEqual([]);
    }
  });

  it('T-B3 — every batch the loop produced was legal at the gate, or the loop stopped there', async () => {
    const trace = await runLoop();
    const acted = trace.filter((r) => r.ruleId !== null);
    // A rejected batch ends the run — so at most the LAST acted round may be a
    // rejection, never one in the middle (that would mean the loop ignored a block).
    const rejected = acted.filter((r) => !r.applied);
    for (const r of rejected) expect(r.round).toBe(acted[acted.length - 1].round);
  });

  it('T-B3 — the run reports where it ended, so a partial ratchet is never read as a full one', async () => {
    const trace = await runLoop();
    const last = trace[trace.length - 1];
    // Exactly one of: handoff reached, the round cap hit, or the scripted actuator
    // ran out on a named rule. Any of those is a legitimate outcome; silence is not.
    const reachedHandoff = last.phase === 'handoff';
    const hitCap = trace.length === MAX_ROUNDS;
    const actuatorOut = !reachedHandoff && !hitCap && last.ruleId !== null && !last.applied;
    expect(reachedHandoff || hitCap || actuatorOut).toBe(true);
    if (actuatorOut) {
      // Named, so the next person knows which repair to add rather than guessing.
      expect(typeof last.ruleId).toBe('string');
    }
  });

  it('T-B5 — defer moves the focus and NOTHING else: same violations, same readiness', async () => {
    const before = step();
    expect(before.focusKey).toBeTruthy();

    const after = step([before.focusKey!]);

    // The focus moved — that is what defer is for.
    expect(after.focusKey).not.toBe(before.focusKey);
    expect(after.prompt).not.toBe(before.prompt);

    // The STATE did not. A knob that reorders work must not alter the measurement,
    // or T-B3's monotonicity could be produced by deferring rather than by fixing.
    expect(after.blockingErrors).toBe(before.blockingErrors);
    expect(after.readiness).toEqual(before.readiness);

    // And the graph itself is untouched — generationStep is a pure measurement.
    expect(harness.getGraph().nodes.length).toBe(ARCH_FIXTURE.elements.length);
  });

  it('T-B5 — the focus types are the ones the focus stage declares, not free text', async () => {
    const s = step();
    // CR-GC-757: the head of the focus key is the NAME of the stage (the fixture helper still calls
    // the field `dimension`).
    const { dimension: stufe } = parseFocusKey(s.focusKey!);
    expect(stufe).toBe(s.focusStage);
    expect(STAGE_FOCUS_TYPES[stufe], `stage ${stufe} declares no focus types`).toBeDefined();
    // CR-GC-566: a rule clause declares its own types and wins over the stage —
    // otherwise the injected grammar covers types the instruction never asks for, and
    // misses the ones it does. Falls back to the stage when there is no clause.
    const regel = s.focusKey!.split(':')[1];
    expect(s.focusTypes).toEqual(RULE_CLAUSE[regel]?.types ?? STAGE_FOCUS_TYPES[stufe]);
  });

  it('T-B5 — deferring EVERYTHING does not dead-end the driver', async () => {
    // Documented behaviour (CR-GC-281): with all candidates stood down, defer is
    // ignored rather than leaving the loop with nothing to do.
    const keys: string[] = [];
    for (let i = 0; i < 12; i++) {
      const s = step(keys);
      if (!s.focusKey || keys.includes(s.focusKey)) break;
      keys.push(s.focusKey);
    }
    const exhausted = step(keys);
    expect(exhausted.focusKey).toBeTruthy();
    expect(exhausted.phase).toBe('expand');
  });
});
