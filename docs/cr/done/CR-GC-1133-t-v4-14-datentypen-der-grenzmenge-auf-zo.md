# CR-GC-1133: T-V4: 14 Datentypen der Grenzmenge auf Zod umbauen

**Erstellt:** 2026-12-13

---

Entscheidung des Auftraggebers am 2026-12-13: Die 14 Datentypen der Grenzmenge, die heute reine TS-Typen sind, werden auf Zod umgebaut. Die vier Schnittstellen mit Methoden bleiben offen. Der CR darf über 10 Dateien gehen.

---

## Befund

`node scripts/grenzmenge.mjs` nennt 18 TS-Typen, die eine Modulgrenze kreuzen und kein SCHEMA haben. Ein SCHEMA bindet nur an ein Zod-Schema (RC-08). 14 davon sind Daten:

| Datei | Typen |
|---|---|
| `src/kernel/mode-machines.ts` | `ModeMachineCoverage` |
| `src/kernel/evaluation.ts` | `Finding`, `RuleCatalogs` |
| `src/kernel/gate-modus.ts` | `GateModus` |
| `src/kernel/gate.ts` | `GateOutcome` |
| `src/kernel/hooks.ts` | `AppliedDelta`, `HookData`, `HookResult` |
| `src/kernel/measure/working-set.ts` | `Umfang` |
| `src/loop/target-profile.ts` | `AnchorCoverage` |
| `src/projections/trajectory.ts` | `EditSource`, `MutationTrigger`, `RespondsToViolation`, `TrajectoryStamps` |

Vier sind Schnittstellen mit Methoden oder generische Abbildungen und bleiben TS: `ConformanceHarness`, `EvaluationHarness`, `AutoExportHandle`, `CallableRegistry`.

## Auftrag

1. Je Typ ein exportiertes Zod-Schema `XSchema` in derselben Datei; der Typ `X` wird `z.infer<typeof XSchema>`. Der Name `X` und jeder Import bleiben.
2. Das Schema baut auf vorhandenen Zod-Werten auf (`RuleViolationSchema`, `MutateResultSchema`, `GraphSchema` aus den Familienpaketen), statt sie nachzubauen.
3. Kein `z.custom`, kein `superRefine`, kein `transform`; `refine` nur in den drei Formen aus dem Skill se-bau. Ein Mitglied, das eine Funktion ist, ist `z.function()`.
4. Kein neuer Parse-Aufruf: Die Typen bleiben im selben Prozess (FAQ `rc04-parse-an-der-grenze`, Punkt 4). Das Verhalten zur Laufzeit ändert sich nicht.
5. Lässt sich ein Typ nicht ohne Verhaltensänderung oder ohne `z.custom` ausdrücken, bleibt er TS; der Abschlussbericht nennt ihn mit Grund.

Nach dem Zusammenführen legt der Koordinator je Schema ein SCHEMA mit erzeugtem Vertragstest an.

## Akzeptanz

1. `npx tsc --noEmit` läuft ohne Fehler.
2. `node scripts/grenzmenge.mjs` führt die umgebauten Typen als Zod-Schema.
3. Die Tests, die eine der geänderten Dateien laden, sind grün.
4. Nach dem Modellzug: je Schema ein grüner, gemeldeter Vertragstest; SCHEMA der Grenzmenge fehlen nur noch die vier Schnittstellen und die im Bericht genannten Typen.

## Abgrenzung

- Kein Parse an einer neuen Stelle, keine geänderte Signatur.
- Die vier Schnittstellen mit Methoden sind nicht Teil dieses CR.

## Dateien

Die acht Quelldateien der Tabelle, bei Bedarf `src/index.ts`; nach dem Zusammenführen `docs/graph/graphcode.graph.json`, bis zu 14 Dateien `tests/vertrag/SCHEMA-*.vertrag.test.ts`, `scripts/model-test-set.json`, `tests/typbindung/bindungen.ts`.

---

## Ergebnis (2026-12-13, graphVersion 1962)

- 12 von 14 Typen sind Zod-Schemas mit SCHEMA und erzeugtem Vertragstest. `npx tsc --noEmit` läuft ohne Fehler.
- `AppliedDelta` und `HookData` bleiben TS: `AppliedDelta` enthält `GraphDelta` aus graph-api-core, das kein Zod-Schema hat, und eine Funktion; `HookData` enthält `AppliedDelta`.
- SCHEMA der Grenzmenge: 39 von 44 im Modell. Es fehlen fünf: `AppliedDelta`, `HookData`, `EvaluationHarness`, `AutoExportHandle` und `CallableRegistry`.

## Im Bau entschieden

- Zwei Hilfsschemas kamen dazu, weil ein umgebauter Typ sie enthält: `RuleCatalogProvenanceSchema` und `CodeStateSchema`.
- `FindingSchema` ist `z.object` mit der Form von `RuleViolationSchema` und `source`; `GateOutcomeSchema` nutzt `z` aus `zod`. Grund: Der Extraktor der Konformanzprüfung erkennt ein Zod-Schema nur an der Wurzel `z` oder an einem Zod-Wert derselben Datei; RC-08 meldete beide in der ersten Fassung.
- In `gate.ts` hatte der Umbau zwei Typ-Importe aus graph-api-core zu Wert-Importen gemacht; das Laden der Datei ohne Bundler scheiterte. Die Importe tragen wieder `type`.

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wird ein reiner TS-Datentyp, der eine Modulgrenze kreuzt, auf Zod umgebaut, auch wenn ihn niemand parst? | Ja: Zod-Schema in derselben Datei, Typ per `z.infer`, SCHEMA mit erzeugtem Vertragstest, kein neuer Parse-Aufruf. Ein CR darf dabei über 10 Dateien gehen. | Entscheidung des Auftraggebers am 2026-12-13; FAQ `rc04-parse-an-der-grenze`, Punkt 4. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
