---
name: se:top-level
version: 16
description: Cut the top level — SYS blackbox, use cases, architecture targets, then the triad (FUNC / FCHAIN + contracts / MOD + stack) at the width per level that RD-04 and RD-05 judge, recursing by blackbox decomposition until a FUNC carries a realRef
---

The top level is the base everything else rests on, and it does not fall out of rules. `se:close-violations` makes R-22 green by proposing *some* allocation; this skill decides whether the cut is *right*. Judgment work — run it deliberately, not as a cleanup pass.

## The doctrine: a level is a triad, not a stage

Every level of abstraction carries all three at once:

- **FUNC** — the blackboxes. What the thing does, not how.
- **FCHAIN** — the effect chain. The causal path through those blackboxes.
- **MOD + stack** — what implements them, and with which technology.

`SYS` is that same triad at maximum abstraction (one function, one deployment, one value path); an implemented `FUNC` with a `realRef` is the same triad at minimum. **You are done when the blackbox thinking has been held from the SYS node all the way down to the implemented function** — not when the rules are green.

### The shapes: three trees and one lattice

- `MOD -compose-> MOD` — **tree.** One module, one parent. `FUNC -allocate-> MOD` is already capped at `0..1` for the same reason: ownership is not shareable.
- `SYS -compose-> UC -compose-> FCHAIN` — **tree.**
- `FUNC -compose-> FUNC` — **tree.** This is what makes "the roots of the forest" well defined, and what gives the rollup an unambiguous target.
- `FCHAIN -compose-> FUNC` — **lattice.** Chains meet and join at shared functions. A FUNC in four chains is not a defect, it is the meet point.

The trees give every node one place to roll up to; the lattice is what gets rolled up *through*. **Nothing enforces the tree property today** — the cardinalities cap children, not parents, so a second compose parent silently turns a tree into a DAG and makes every rollup ambiguous. Check it before you trust a projection.

### Two recursion carriers — and only one of them makes a new chain

**`SYS` carries the coarse recursion.** A subsystem (`SYS -compose-> SYS`) has its **own** use cases (`SYS -compose-> UC`, cardinality `1..*`), its own chains, its own modules. A new SYS is a new **boundary**, so it brings a whole triad with it.

**`FUNC` carries the fine recursion.** Decomposing a blackbox (`FUNC -compose-> FUNC`) **refines the membership of the existing chain**. `FCHAIN -compose-> FUNC` knows no depth — a chain takes members at whatever granularity currently exists. The coarse view is a rollup of the fine one; `gve` renders it, you do not model it.

**The invariant: a new FCHAIN comes with a new SYS boundary, never from a FUNC decomposition.** Author a second chain for a decomposed function and you have modelled the same causal path twice.

### Sub use cases: is there a second effect chain?

**Every UC needs its own FCHAIN, at every level — no exemption.** R-30 lets a decomposed FUNC drop out of its chain because a blackbox is realized by its children. A UC is not a blackbox, it is a **verifiable claim**, and its verification runs through its chain. A UC without a chain cannot be checked, so a decomposed UC keeps its own.

> **The test: does the child bring its own, sufficiently disjoint effect chain?**

- **No → it is not a use case.** Variants that all travel the same pipeline are a **field in the contract**, not new UCs. An edit pipeline that pushes one edit order through checker, viewer and database is *one* use case whose SCHEMA carries 19 option values — never 19 use cases. Nineteen chains that are one chain is over-documentation: it buys nothing and makes the top level unreadable.
- **Yes → it is a use case,** and `UC -compose-> UC` does not exist yet. It was never removed (no `ENTFAELLT` note in `TRACE_PATTERNS`), so it is a gap, not a reversal. Until it lands, do **not** fake the parent link through naming or a shared chain — leave the variants as sibling UCs and record the intended parent in the CR, so the flat top level stays visibly wrong instead of quietly wrong.

**Exception: the same chain behind a plugin boundary.** A use case states what a person wants from the system, independent of how it is built. When several use cases run through the same chain because that chain crosses a plugin boundary (every application is a plugin behind one contract), they stay separate use cases if they differ in actor, goal or approval rule. The shared chain then shows good encapsulation, not a duplicate. Merging them into a contract field is wrong there (immo-infra: 9 of 11 use cases were merged into 2 and had to be restored).

**The shape when it is justified:** the parent's chain is the shared trunk, and each child's chain extends it by at least one distinguishing function. A child that adds no function of its own is not a use case.

**Disjointness holds at every level.** The chains are a lattice, so *overlap* is expected — a shared FUNC is the meet point. What is forbidden is *identity*: two sibling UCs whose chains have the same members describe the same behaviour twice. Compare the member sets yourself — **no rule does it for you.** AO-D03 (`DuplicatePathDetection`) is the nearest guard and it is dead: it looks for `FUNC -io-> FUNC`, a pair the grammar does not allow, so it has never fired on any family graph (ITEM-2026-170 §5.3).

_(Den Bereich zwischen den `inject`-Markern spielte der Executor-Loop in die Runden `seed:sys`, `arch` und `alloc` ein (CR-GC-558/559); der Executor ist mit CR-GC-775 ausgelagert, im Host liest die Marker niemand.)_

<!-- inject:start -->
## Order

**0 · SYS as a blackbox.** The system node, its ACTORs, and what crosses the boundary. Name the crossings here; do not discover them in phase 3. A SYS with no `compose` to a UC raises R-17; a REQ or a MOD below the SYS does not stand in for a use case (CR-SM-396).

**Operations belongs to the boundary.** Run `se-conops` here, *before* the use cases: configuration, credentials, user management and deployment become system-scoped non-functional REQs at this point. Their *functions* arrive much later (check 7) — but the constraints have to exist before anything is cut against them.

The top triad is anchored at the SYS node, but only two legs are edges: `SYS -compose-> UC` and `SYS -compose-> MOD`. **The top FUNC set is a projection**, not an edge — it is the roots of the `FUNC -compose-> FUNC` forest (every FUNC without a compose parent). That is deliberate and follows the family's own precedent: CR-SM-266 D2 deleted `MOD -io-> MOD` because a derivable relation asserted as an edge can drift from the truth, and a computed one cannot. Same rollup principle as the chains — read it, do not assert it.

**1 · UC + REQ.** What the system does for whom → `se:author-uc`, then `se:author-req` (REQ-with-test invariant). Requirements are what the FUNCs will have to satisfy — they precede the functions.

**2 · Architecture targets.** → `se:constraints`, **before any cut.** A target is a constraint: a non-functional REQ at a chain, a module or the system, with a test that checks it against the model ("chain X stays in one module", "module M is reached only through f"). Without it, a dry run tells you what moved, never whether the move broke something you wanted. With it, a cut that breaks the target turns its test red. **Read the set constraints before you cut:** `graph_metrics({ constraintCarriers: true })` names each one with its carrier. A constraint test that is red before the first cut names the elements the cut must create — cut so that it turns green.

**3 · The triad, level 1.** Strictly in this inner order:

1. **FUNC** — which blackboxes explain the use cases?
2. **FCHAIN** — the causal path per UC (`UC -compose-> FCHAIN -compose-> FUNC`).
3. **FLOW + SCHEMA** — the contracts, and **consolidate them**. `ACTOR -io-> FLOW -io-> FUNC`, `FUNC -io-> FLOW -io-> FUNC`; every FLOW carries exactly one SCHEMA (`FLOW -relation-> SCHEMA`, cardinality 1). One shared contract across many flows is a feature, not duplication. **Mark every flow `@sync sync` or `@sync async` here, while you cut the chain** (rule 7 below) — not later in `se-vorbereitung`. Without the mark the trigger of a chain cannot be derived; FC-06 reports the chain. A system outside the boundary that answers gets a request flow `async` and an answer flow `sync` at each function that calls it, each with its SCHEMA (`se:author-actor`, step 3). Access to a store of your own is a `sync` flow between two FUNCs with a SCHEMA.
4. **MOD + stack** — only now, and within the band per level that RD-04 (upper end) and RD-05 (lower end) judge, read from `decompositionBreadth`.

Step 4 after step 3 is empirical, not stylistic: CR-GC-436 tried allocation over unconsolidated edges and was a No-Go — optimizing a cut over unconsolidated contracts optimizes the wrong thing (ITEM-2026-170 §1).

**4 · Recurse — pick the carrier.** Decomposing a *function* stays inside this system: same UCs, same chains, refined membership. Splitting off a *subsystem* opens a new boundary: its own UCs, its own chains, its own modules — run phases 0–3 again for it. Either way, stop when a FUNC carries a `realRef`.

## The decomposition operation

Decomposing a function is one move, and getting it wrong is detectable:

> **The children replace the parent in the chain.** Add `FUNC -compose-> FUNC` for each child, move the parent's chain membership to its children (`FCHAIN -compose-> child`), and hand the parent's boundary flows to the **entry** and **exit** child.

- R-30 already exempts decomposed parents — a blackbox with children needs no chain of its own, because its children carry it.
- **IO-01 is the guard.** Leave the boundary flows on the parent and the chain splits into two components; IO-01 reports every member outside the largest one. Run it after every decomposition.

## Size: the answer to "too big" is a level, not a module

**The band per level lives in `decompositionBreadth`, not here:** RD-04 judges the upper end, RD-05 the lower end, and `graph_metrics` returns the policy they judged against. When modules each hold 14–26 FUNCs, every size threshold breaks (R-04, RD-04, MT-02) — the fix is a level *inside* the modules, never one more module (ITEM-2026-170 §3.4).

Coupling check after the cut: **CR-01** counts *distinct SCHEMA contracts per module pair* (threshold `crossingFlows.warning`, default 3) — not raw io edges. Two flows sharing one contract count once. Read the module rows from `graph_metrics`; it also returns the policy it judged against.

<!-- inject:end -->

_Warum hier keine feste Zahl mehr steht (CR-GC-629): diese Seite nannte an zwei Stellen eine Obergrenze je Ebene, während RD-04 gegen `decompositionBreadth: 9` urteilt. Kein Widerspruch — die genannte Zahl lag darunter —, aber eine Schwelle im Fließtext folgt keiner Policy: wandert die Policy, wandert der Text nicht mit. `tests/policy-herkunft.test.ts` hält das fest._

## Model the call path, not the data lineage

**Measured on graphcode's own model (CR-GC-832..838):** written from intent, about 40 % of the flows in 25 chains named a hop that no code makes. Every rule passed them. Only reading the code behind each flow found them. Eight rules prevent the classes found there:

1. **Every entry point is a FUNC.** That covers an MCP tool, a CLI verb, an npm script and a skill. An actor reaches only these. Wrong: the agent sends a flow to the kernel function that computes the impact. Right: agent → impact tool → kernel function.
2. **One FLOW is one hop between caller and callee.** It has one producer (IO-02). The answer goes back to the caller, not to whoever reads it last. Wrong: the gate's report flows straight to the agent. Right: gate → tool → agent.
3. **A store flow ends only at a function that reads the store.** A function that gets the graph as an argument receives it from its caller. Wrong: the store feeds the steer advisory, while in code the tool passes the graph in.
4. **One entry node per chain.** The trigger is the entry from which every member of the chain is reached. Several actors may start the same chain only at that entry node and with the same contract (SCHEMA); who started it is then a field in the contract. A second entry node or a second contract is a second chain: start-up, shutdown, a host and a health check are separate chains, and so are an MCP tool and a CLI verb that start the same work. An actor in the middle is allowed: the approver who sees a proposal and approves it receives a `sync` flow from the chain and feeds the next member. That member splits the chain into segments; the chain stays one. FC-06 reports four cases: a chain with no trigger, triggers at different members or contracts, an actor that only delivers in advance (`[predelivery]`: the function reads the data itself, so it is no actor flow), and a flow without `sync`. A receipt (`async` hand-over, `sync` back) triggers nothing; the chain runs on. A chain counts its members per FUNC: a start-up flow on a shared function appears in every chain that contains the function.
5. **A property is a functional REQ at the FUNC that carries it, not a chain.** "Runs without a model call" has no sequence. A chain for it lists functions that never call each other. Right: `REQ-gate-without-model-call` with `FUNC-apply-gate -satisfy->` it; a FUNC satisfies only functional REQs.
6. **The `realRef` names the symbol on the path, not a wrapper around it.**
7. **`sync` answers one question: does the consumer await the delivery before it answers or goes on?** Judge from the consumer's side, one value per flow. The carrier does not decide — return value, callback, message, signal, pressure or force: a callback the answer waits for is `sync`, an event the receiver handles on its own is `async`. Take the value from the description the member is realized in — code, schematic, protocol, datasheet, drawing, or a REQ that demands the behaviour. If none shows it, ask the author; without an author (headless) leave the flow unmarked and FC-06 reports it. Examples per domain: `se-vorbereitung`, step 3.
8. **One FLOW, one call site.** Note the file and symbol where the caller hands the content over. A flow whose call site you cannot name is a guess.

### The boundary rule

**If anything has a dependency that leaves a modelled blackbox, it is in the model: as a FUNC, with a contract at both ends. No shortcut.** A blackbox is a module or a function block; the edge of either one counts the same.

- **Every FUNC lies in exactly one block**, its direct `compose` parent. A leaf FUNC without a parent is a block of its own, so every call it makes or receives crosses a boundary. Give it a parent when you cut the level.
- **Both ends are FUNCs.** The called code has one, the caller lies in one, and a FLOW with a SCHEMA stands between them. RC-13 (`error`) reports a missing end and a missing FLOW. Code that only one block uses and that stays in its module needs no FUNC.
- **A wrapper does not cover its content.** A class or factory whose methods are modelled leaves its other code uncovered.
- **Shared mutable state is a FUNC with a contract**, even though no rule reports it: that FUNC owns the state, the others read and change it only through a FLOW. Example in graphcode: `_proxiedDepth` — two FUNCs in the same module, one sets it, one reads it, no call between them. Look for it yourself in file-level variables, class fields and files. The private cache of one FUNC does not count.
- **A type that leaves the boundary is a SCHEMA.** A constant is either local, or it stands in a configuration and whoever reads it has a FLOW to it.

**Over existing code, start bottom-up.** Run `se:import-code` first: it extracts one FLOW per resolved call. Group those calls into chains, then add the intent on top. A chain drawn from memory over existing code models what someone thinks the code does.

## The stack belongs in the model

A MOD without a stack is half a decision. The only legal place is `MOD -satisfy-> REQ` where the REQ carries `@kinds ["non-functional"]` — `functional` REQs belong to the FUNCs (`se:author-req`). Source the wording from `bok/docs/governance/STACKS.md`; do not restate it per repo.

## Domains: a module may mix mechanics, electronics and software

**A module may consist of any domains.** Split by domain only where you define and test the interface between the domains yourself: then one leaf MOD per domain, grouped in a MOD of MODs. Example: a control unit made of controller hardware (board) and controller software (firmware) — you specify the pins, the protocol and the timing between them.

**Inside an assembly you do not split.** What happens there between the domains is like a module-internal call in software: not modelled. Example: a servo drive made of motor, gearbox, housing, control electronics, linkage and end-position switches is one leaf MOD. Its FUNCs carry the requirements and tests at its boundary.

**A metric justifies neither merging nor splitting.** RD-05, CR-01 and cohesion reward merging; the domain question decides. A part of your own product is never an ACTOR (`se:author-actor`).

## Author the story first, mark the model second

**The pitch is a detector, not a generator.** It does not produce the architecture — the judgment of someone who knows the domain does. What it produces is the *visible gap* between what you claim and what you modelled, and no rule can see that gap. Every finding the second pass turned up on the first run of this skill was invisible to all 72 rules.

### Structure — four parts, in this order

1. **What it is worth.** The return, in the reader's terms. **Never frame it as a bet, a gamble or a wager** — an investor is not betting; they want a return and a clearly named added value. Open with what gets better, for whom, and against what it is measured.
2. **How it runs.** The mechanism, compressed. Every noun is a node.
3. **What it runs on.** The stack, as a short postscript. Boring is a feature — say so.
4. **What proves it.** One benchmark per load-bearing claim: the number that would settle it, whether that number exists today, and what it would take to get it. A claim with no benchmark is one you cannot defend in the second meeting. Name it unproven rather than dropping it — and never invent a percentage to fill the hole.

Part 4 is the one that gets skipped and the one that carries the credibility. Write it as a table: claim, benchmark, status.



Write the pitch in plain language with **no type annotations at all** — the way you would tell it to someone who will never see the graph. Benefit before mechanism, one honest number (and if there is no validated number, say so and name the experiment that would produce it), the stack as a postscript.

Only *then* make a **second pass** and mark each noun and verb with its element type. The order is not cosmetic. Annotating while you write bends the story toward the model you already have — you reach for a word because a node exists, not because the sentence needs it.

The second pass is an **audit**, not a transcription. Three things fall out of it that nothing else finds:

- **A word with no node** — the story promises something the model does not carry. The dangerous kind is a promise no REQ guards: nobody notices the day it silently stops being true.
- **A node with no word** — either it is not load-bearing, or the story is incomplete. Decide which; do not leave it.
- **A contradiction** — the story says one thing, the graph says another. Check *both* levels: a function can sit outside another function and still be allocated inside its module, and the module is the level that gets deployed and owned.

If the story is shorter than the model, the model has duplicates. If it is longer, the model has gaps. Both are findings, and both are cheaper to fix in a sentence than in a graph.

### The rhythm: one story, three to five corrections

Expect **iterations, not exploration**. The story is written once, then corrected by the person who knows the domain — three to five rounds is normal and healthy. Each correction produces exactly **one** model batch: correct the sentence, dry-run, apply, measure. Do not batch corrections together; the steer advisory is only readable one move at a time.

What wasted rounds on the first run, measured:

- **Cutting modules before the story existed.** The story then changed the cut, and the first cut was thrown away.
- **Counting connections without the ACTOR edges.** They were 7 of 16 lines, and the human alone held 6 of them. Count the actor edges *first* — in a system one person operates, they are the majority and they are the architecture.
- **Offering a simplification that contradicts a sentence in the pitch.** Check every proposal against the pitch text before you put it forward; if it removes something the pitch promises, it is the wrong simplification even when the metric likes it.

## Check questions — run all eight before you call the level done

1. **Does every UC tell its story with the top-level FUNCs alone?** If you have to name a sub-function, the level is too coarse.
2. **Are the use cases disjoint?** Compare the FUNC member sets of the sibling chains. Identical sets mean you documented one behaviour twice; a child chain that adds no function of its own means the child is a contract field, not a use case. Exception: use cases that differ in actor, goal or approval rule and share a chain across a plugin boundary stay separate (see *Sub use cases*).
3. **Does any block have two lives?** Not "is it in several chains" — the chains are a lattice, and a shared FUNC is the meet point, not a smell. The signals are: it satisfies REQs from **two different UCs**, it is fed by **two different actors**, and it runs on **two different cadences**. All three together mean two functions. Split it.
4. **Is every name active?** A block named for what it *holds* hides what it *decides*. UC and FCHAIN names state the actor's need as Verb + Object, without module, schema or technology words (`se:author-uc`, *The name states the need*).
5. **Which stack implements this MOD**, and does it exist as a `satisfy`-bound REQ?
6. **Does the code already exist?** Check the repo before modelling greenfield. A FUNC modelled as not-yet-built (no `realRef`) over existing code is a claim the code will break (ITEM-2026-170 D2).
7. **Close to the RD-04 limit under SYS? Something is off.** Every slot beyond what the cut needs requires a stated reason, because **operations is still coming**: user management, configuration, credentials, deployment, logging. Those land as their own top-level block at the very end, and a decomposition that already spent the slots RD-04 allows on features has nowhere to put them. Count the compose-forest roots, not the chain members, and budget before you spend the last slot.
8. **Does every flow have a call site?** For each FLOW between two FUNCs with a `realRef`, name the line where one calls the other. Without that line the flow is a claim, not a model.

## Boundaries

**Only the product is modelled (CR-GC-760).** Test rigs, simulated sources, test-data generators, demos, examples and spikes live in their own directories outside the product code and get no `MOD`: they are not part of the delivered system, and a module for them would sit under `SYS` as if they were. Tests still bind to their files through `testRefs`.

`graph_authoring_guide {type}` for the legal edges before you write. Several alternatives go through `graph_mutate` with `dryRun: true` and are compared; a single batch goes straight in — a rejection persists nothing. Read `steerAdvisory` (does the cut lower the distance to the rule thresholds?) and run the constraint tests from phase 2 against the cut. This skill **creates** the cut; the view `docs/views/architecture.md` renders it, `se-plan` sequences it, `se:close-violations` cleans up after it. No parallel path.
Pass `skill: "se:top-level"` on every `graph_mutate` call of this skill, so the audit counts the move under this skill.
