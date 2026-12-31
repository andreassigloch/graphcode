---
name: se:close-violations
version: 11
description: Work the open findings of the governed graph down to zero — errors first, then warnings rule by rule; fix in the model, accept with a reason what the order leaves out, ask instead of inventing
---

Work the open findings of the live governed graph down to zero. graphcode computes the work list and the fix-context; you decide the semantic fit. **Done** means: `rules_get_violations` with `scope: "all"` reports no error and no open warning. A finding that its carrier has accepted with a reason is not open.

## The work list

`rules_get_violations` `{ "scope": "all", "detail": "grouped" }` — one group per rule: `stage`, `count`, `message`, `fixHint`, `elementIds`. Read `skipped` as well: a rule that was not evaluated has not passed.

Order — the groups arrive in it, take them from the top:
1. **Errors first** — they block every further write.
2. **Then by `stage`**, the number each group carries: the lowest first (`immer` = a rule over all elements, before stage 1). A fix at an early stage often clears findings at later ones; the reverse never happens.
3. Within one stage: the rule that fires most often.

**One rule per batch.** Fix the findings of one rule in one `graph_mutate` block, read the result, then take the next rule. A batch that mixes rules is harder to get through the gate and harder to repair when it is rejected.

## Three ways out of a finding — pick one, never a fourth

**1. Fix it in the model.** Follow the `fixHint`. For a missing trace, `rules_get_violations` `{ "scope": "all", "ruleId": "<id>", "detail": "full" }` carries `context.candidate_targets`, ranked by overlap — the top hit is usually right, but ranking is a hint, not truth: check that the edge makes semantic sense (does this TEST actually verify this REQ?).

```
## Edges
+ TEST-<slug> -verify-> REQ-<slug>
+ FUNC-<slug> -satisfy-> REQ-<other>
```

A duplicate (ND-01, ND-02) is a candidate, not a verdict. Check each pair. ND-01 (FUNC): merge when the functions do similar things and the same users need them; the result is one FUNC with one contract, and a few fields that not every user needs are fine. Keep them apart when the call is time-critical or the things do not belong together in the subject. Merge code and model in the same move, and name in the CR the contracts that fall away. ND-02 (SCHEMA) and FLOWs: merge only when the contract and the connection are the same (same SCHEMA, same producers and readers). A merge is `M <source> + <target>` under `## Merges`, SCHEMA in the same batch. No rule measures the similarity of FLOWs: ND-01 measures FUNC, ND-02 measures SCHEMA. Similar names are not enough; where one contract is computed from the other, or one is the request and one the answer, or the description names the split, leave both and say why. For FLOWs with different producers, the help text of IO-02 names the move.

**2. Accept it with a reason** — only what `graph_authoring_guide` lists as `enumValues` of `acceptedFindings`. Every other finding you fix in the model or put to the user. The reason says *why it is left out*, in the user's terms. The carrier is the element, or the system for a finding about the whole graph. The list is replaced on write — name every entry that should stay:

```
## Nodes
### SYS
~ SYS-<slug>
@acceptedFindings [{"ruleId":"AF-04","reason":"Fehlerbetrachtung ist in diesem Auftrag nicht beauftragt"}]
```

An accepted finding keeps showing in `rules_get_violations`; compare against `acceptedFindings` yourself before you call something open. The mark still counts an accepted finding — report it as accepted, not as gone. Architecture rules are never accepted — solve them in the model. If such a finding stays standing, write the reason into the `description` of its element; the warning keeps firing, and the next report need not explain it anew.

**3. Ask the user** — when the fix needs a value or a decision the order does not contain: a limit, a format, which of two structures is meant. One question, the options, what each one changes. Then continue with the next rule while you wait.

Never: invent a value to fill a field · add a trace only because it clears the finding · create a TEST without target, tool and pass/fail criterion · delete an element because a rule complains about it · start an analysis nobody asked for.

## Model only, unless the job says build

Do not write `realRef` or `testRefs` in a job that is about the model. The first binding starts the build: from then on every unbound function, test and schema reports, and the list you were closing grows instead.

## Loop

1. Work list.
2. Take the first rule in the order above; choose the way out per finding.
3. One `graph_mutate` block for that rule. If the gate rejects it, the result names the new error — repair the batch, do not route around it.
   Pass `skill: "se:close-violations"` on every `graph_mutate` call of this skill, so the audit counts the move under this skill.
4. Back to 1 until the list is empty, or only questions to the user remain.
5. Report in three lines: fixed, accepted (with the reasons), waiting for the user. Then `graph_export`.

**A REQ with no plausible verifying TEST is not well-formed** — author a real TEST with `se:author-req`, or flag the REQ for review. Never a fake trace, never a fake test.
