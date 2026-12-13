# CR-GC-1134: T-V4: Vertraege fuer graph_test_report, Auswertung und Modus-Automaten

**Erstellt:** 2026-12-13

---

Entscheidung des Auftraggebers am 2026-12-13: Die Funktionen der Grenzmenge, denen ein Vertrag fehlt, bekommen ihn; zuerst das Werkzeug `graph_test_report`. Der CR darf über 10 Dateien gehen.

---

## Befund

CR-GC-1132 ließ sechs Funktionen offen. Vier davon scheitern an einem fehlenden Zod-Vertrag:

| Funktion | Was fehlt |
|---|---|
| `graph_test_report` (Aufrufer von `mitGetragenenReq` und `schneide`) | Das Werkzeug hat keine FUNC. Seine Antwort `VerificationReport & { graphVersion, umfang }` ist ein TS-Typ; `GraphTestReportInputSchema` ist nicht exportiert. |
| `evaluateAll` | Das Ergebnis `Evaluation` ist ein TS-Typ. |
| `extractModeMachines` | Das Ergebnis `ModeMachineExtraction` ist ein TS-Interface. |
| `modeMachineOf` | Das Ergebnis heißt `ModeMachineOfSchema`, ist aber ein TS-Interface. |

## Auftrag

1. **Prüfbericht.** `RequirementVerification` und `VerificationReport` in `src/projections/verification-report.ts` werden Zod-Schemas; die Typen werden `z.infer`.
2. **Werkzeug.** `src/projections/testreport.ts` exportiert `GraphTestReportInputSchema` und ein neues `GraphTestReportAnswerSchema` (Prüfbericht, `graphVersion`, `umfang` nach `UmfangSchema`). Der Handler von `graph_test_report` parst seine Antwort beim Erzeugen, wie `graph_test_ingest` es tut.
3. **Auswertung.** `Evaluation` in `src/kernel/evaluation.ts` wird ein Zod-Schema `EvaluationSchema`, gebaut aus `FindingSchema`, `ModeMachineCoverageSchema` und den vorhandenen Formen; kein neuer Parse-Aufruf.
4. **Modus-Automaten.** `ModeMachineExtraction` wird `ModeMachineExtractionSchema`. Das Interface `ModeMachineOfSchema` wird ein echtes Zod-Schema gleichen Namens; der Typ dazu heißt `ModeMachineOf`, und jede Verwendung zieht um. Kein neuer Parse-Aufruf.
5. Kein `z.custom`, kein `superRefine`, kein `transform`. Jedes Schema hat `z.` oder einen Zod-Wert derselben Datei an der Wurzel (`z.object({ ...X.shape })` statt `X.extend` auf einem importierten Wert), sonst erkennt RC-08 es nicht. Lässt sich ein Typ so nicht ausdrücken, bleibt er TS; der Bericht nennt ihn.

Nach dem Zusammenführen legt der Koordinator SCHEMA, Vertragstests, die FUNC für `graph_test_report`, `mitGetragenenReq`, `evaluateAll`, `extractModeMachines` und `modeMachineOf` mit je einer REQ an.

## Akzeptanz

1. `npx tsc --noEmit` läuft ohne Fehler.
2. Ein Testfall in `tests/testreport.test.ts`, der vor der Änderung rot war: Die Antwort von `graph_test_report` besteht `GraphTestReportAnswerSchema.parse`.
3. Die Tests, die eine der geänderten Dateien laden, sind grün.
4. Nach dem Modellzug nennt `node scripts/grenzmenge.mjs` keine der fünf Funktionen mehr als fehlend.

## Abgrenzung

- Außer dem Parse in `graph_test_report` ändert sich kein Verhalten.
- `toOntologyGraph` und `writeSnapshotStamp` brauchen keinen Code; sie folgen im Modellzug dieses CR.

## Dateien

`src/projections/verification-report.ts`, `src/projections/testreport.ts`, `src/kernel/evaluation.ts`, `src/kernel/mode-machines.ts`, Verwender von `ModeMachineOfSchema` (`src/surface/read.ts` und weitere laut `tsc`), `tests/testreport.test.ts`; nach dem Zusammenführen `docs/graph/graphcode.graph.json`, Vertragstests unter `tests/vertrag/`, `scripts/model-test-set.json`, `tests/typbindung/bindungen.ts`.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
