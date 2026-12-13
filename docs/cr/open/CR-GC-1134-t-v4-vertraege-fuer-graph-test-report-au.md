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

## Ergebnis (2026-12-13, graphVersion 1972)

- Code: `TestReportRowSchema`, `RequirementVerificationSchema`, `VerificationReportSchema`, `GraphTestReportAnswerSchema`, `EvaluationSchema`, `ModeMachineExtractionSchema`, `ModeMachineFindingSchema` und `ModeMachineOfSchema` sind Zod; `GraphTestReportInputSchema` ist exportiert. Der Handler von `graph_test_report` parst seine Antwort. `npx tsc --noEmit` läuft ohne Fehler. Der neue Fall in `tests/testreport.test.ts` war vor dem Bau rot.
- Modell: fünf FUNC mit je einer REQ, sechs SCHEMA mit erzeugtem Vertragstest.

| Funktion | FUNC | REQ |
|---|---|---|
| Werkzeug `graph_test_report` | `FUNC-test-report` | `REQ-test-report-je-req` |
| `mitGetragenenReq` | `FUNC-arbeitsmenge-erweitern` | `REQ-arbeitsmenge-mit-req` |
| `evaluateAll` | `FUNC-evaluate-all` | `REQ-volle-auswertung` |
| `extractModeMachines` | `FUNC-extract-mode-machines` | `REQ-modus-automaten-lesen` |
| `modeMachineOf` | `FUNC-mode-machine-of` | `REQ-automat-am-schema` |

- Grenzmenge: FUNC 36 von 71, SCHEMA 39 von 44.
- Folgen: keine neue Warnung zu R-02, R-21, R-30, R-31, RD-06 oder RD-07. Der Steuerwert stieg von 17,00 auf 18,00; die schlechteste Stelle ist jetzt BW-02 an `FUNC-block-grounding` mit 76 Verträgen.

## Im Bau entschieden

- Typbindung: Die Typprüfung der Bindungsdatei (`npm run type-check`, CR-GC-1026) lehnt 14 neue FUNC ab, weil ihre Signatur nicht „ein Anfrage-Vertrag rein, ein Antwort-Vertrag raus" ist. Sie stehen in `tests/typbindung/altlast.json` (40 → 54 Einträge): `FUNC-arbeitsmenge-ableiten`, `-erweitern`, `-schneiden`, `FUNC-config-nachziehen`, `FUNC-evaluate-all`, `FUNC-extract-mode-machines`, `FUNC-fokusmenge-bilden`, `FUNC-graph-json-serialisieren`, `FUNC-group-violations`, `FUNC-hook-system`, `FUNC-intent-abdeckung`, `FUNC-mode-machine-of`, `FUNC-umbau-hinweis-ableiten`, `FUNC-vorschlag-als-batch`. Der erste Push (4776e6a7) war in CI deshalb rot; lokal lief nur `tsc --noEmit` ohne die Tests.
- `ImportCoverageSchema` und `CallCoverageSchema` bilden zwei Interfaces aus contracts in `evaluation.ts` nach, weil contracts dafür kein Zod-Schema hat. Sie haben kein SCHEMA im Modell. Ändert contracts die Form, meldet es `tsc`.
- `writeSnapshotStamp` ist nachgezogen: Anfrage-Vertrag `WriteSnapshotStampAnfrageSchema`, `FUNC-write-snapshot-stamp` mit `REQ-export-stempelt-snapshot`. Der Ausgang `FLOW-snapshot-stempel` steht als zehnter Eingang in `tests/constraint-ein-schreibweg.test.ts` (Entscheidung des Autors am 2026-12-13).
- `toOntologyGraph` ist nachgezogen: `SCHEMA-store-graph` bindet `GraphSchema` aus graph-api-core, `FUNC-to-ontology-graph` erfüllt `REQ-store-graph-als-ontologie`, geprüft von der neuen Datei `tests/to-ontology-graph.test.ts`. Die drei Fälle waren an der verfälschten Funktion rot.
- Die Konformanzprüfung meldete nach den Zügen Aufrufe ohne Fluss (RC-13) und zwei Flüsse ohne belegten Aufruf (RC-12). Nachgezogen sind die Anfrage-Flüsse an `FUNC-to-ontology-graph` aus `FUNC-check-code-conformance`, `FUNC-export-markdown`, `FUNC-take-steering-snapshot`, `FUNC-stand-verlauf`, `FUNC-typbindung-verb` und `FUNC-zug-bericht`, der Fluss von `FUNC-check-code-conformance` an `FUNC-extract-mode-machines` und die Übergabestelle `withConsultationTracking` an `FLOW-batch-anfrage` und `FLOW-batch-kommandos`.
- Offen bleibt RC-04: 35 SCHEMA sind an ihrer modellierten Schnittstelle nicht geparst (vorher 9). Die 26 neuen sind die Anfrage- und Antwort-Verträge aus CR-GC-1133, CR-GC-1134 und CR-GC-1138; ihre Daten bleiben im selben Prozess (FAQ `rc04-parse-an-der-grenze`, Punkt 4: kein erzwungener Parse, der Befund bleibt mit diesem Grund stehen).
- Stand danach (graphVersion 2009): FUNC der Grenzmenge 38 von 44, SCHEMA 40 von 44. Es fehlen `readBranchLog` und die fünf unklaren Funktionen sowie `AppliedDelta`, `HookData`, `AutoExportHandle` und `CallableRegistry`. Steuerwert 20,25; neu ist RD-04 an `FUNC-block-gate` (10 Kinder).

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Bekommt der Graph des Stores ein eigenes SCHEMA neben `SCHEMA-ontology-graph`? | Ja: `SCHEMA-store-graph`, gebunden an `GraphSchema` aus graph-api-core, mit erzeugtem Vertragstest. | Entscheidung des Auftraggebers am 2026-12-13. |
| Ist der Stempel des Snapshots ein Eingang des Stores? | Ja, als zehnter erlaubter Eingang; er ist kein Inhalt. | Entscheidung des Auftraggebers am 2026-12-13. |
| Darf ein Modellzug dem Store einen weiteren Eingang geben? | Nur mit Aufnahme in die Liste des Tests `tests/constraint-ein-schreibweg.test.ts` durch den Autor. Bis dahin bleibt die Funktion ohne Knoten. | Der Constraint „Ein Schreibweg" (CR-GC-851) ist eine Ratsche des Autors. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
