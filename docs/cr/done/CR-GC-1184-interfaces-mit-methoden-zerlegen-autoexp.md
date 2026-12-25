# CR-GC-1184: Interfaces mit Methoden zerlegen: AutoExportHandle, AppliedDelta, HookData

**Erstellt:** 2026-12-24
CR-GC-1175 (Folge-CR, Entscheidung des Autors 24.12.2026)

---

## Befund

T-V4 nennt drei Grenzsymbole, die Daten und Methoden mischen und nicht als Zod darstellbar sind (Einordnung CR-GC-1175):
`src/projections/auto-export.ts#AutoExportHandle` (`flush`, `cancel`), `src/kernel/hooks.ts#AppliedDelta` (Funktion `typeOf`;
`GraphDelta` hat in graph-api-core kein Zod-Schema, lokaler Nachbau `GraphDeltaSchema` in `graph-store.ts`) und `src/kernel/hooks.ts#HookData`
(trägt `AppliedDelta`).

## Ziel

Jedes der drei wird zerlegt (Entscheidung des Autors 24.12.2026, CR-GC-1175): die Daten als Zod-Schema mit SCHEMA und Vertragstest, die Methoden
als FUNC mit realRef, REQ, TEST. `AppliedDelta` und `HookData` nutzen das Zod-Schema von `GraphDelta` aus graph-api-core (CR-SM-533),
der lokale Nachbau in `graph-store.ts` entfällt.

## Umfang

`src/projections/auto-export.ts`, `src/kernel/hooks.ts`, `src/kernel/graph-store.ts` und ihre Aufrufer (vorher `graph_impact`/se-umbau),
je TEST eine Testdatei, Modell, erzeugte Vertragstests. Höchstens 10 Dateien; sonst teilen.

## Abnahme

1. `node scripts/grenzmenge.mjs` nennt die drei Symbole nicht mehr als fehlend.
2. `GraphDeltaSchema` gibt es nur noch in graph-api-core (`grep -rn GraphDeltaSchema src` leer).
3. Testspur `verify:code` grün, je geänderter Testdatei rot gesehen.

## Nicht in diesem CR

- Das Zod-Schema `GraphDelta` selbst (CR-SM-533, sigloch-modules); dieser CR startet nach dessen Einhängen.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wird eine Funktion, die ein Modul in seiner API anbietet, als FUNC modelliert, wenn in `src` kein Aufrufer sie ruft (nur Tests)? | Ja: jede Funktion der API ist eine FUNC mit REQ. Die Befunde ohne Aufrufer (R-30, R-31, MT-02) bleiben stehen. | Entscheidung des Autors (25.12.2026, an `cancel` des Auto-Export-Griffs): was die API anbietet, ist eine Funktion. Ein fehlender Aufrufer ist ein Befund, kein Grund, die Funktion im Modell wegzulassen. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- `AppliedDelta.typeOf` (Funktion) wird zum Feld `deletedTypes` (Record uid zu Typ, nur die gelöschten Knoten aus dem Stand vor dem Batch). Grund: `deltaToFormatE` fragt den Typ nur für `delta.deleteNodes`; ein Record der Gelöschten ist Daten und kleiner als die Typtabelle des ganzen Graphen je Zug. Die Abfrage als Funktion ist `typeOfDeleted` in `src/surface/emit.ts`.
- `AutoExportHandle`: Daten `hookId` als `AutoExportHandleSchema`; `flush` und `cancel` bleiben Schlüssel des Rückgabeobjekts von `registerAutoExport` (Hülle der FUNC), der Typ ist `z.infer<…> & { flush; cancel }`.
- `HookData` wird `HookDataSchema` (discriminatedUnion über `phase`) mit `MutateCommandSchema`/`MutateResultSchema` aus contracts; kein neuer Laufzeit-Parse im Gate, Prüfung im Vertragstest.
- `GraphDeltaSchema` kommt aus graph-api-core; der Nachbau in `graph-store.ts` ist entfernt. `GraphStore.commit` parst weiter damit (CR-GC-644). `grep GraphDeltaSchema src` zeigt deshalb noch Import und Aufruf in `graph-store.ts` und `hooks.ts`, aber keine Definition.
- `HookDataSchema`: Version als `z.number().int().nonnegative()`. Grund: der Zähler ist nie negativ; ohne Laufzeit-Parse im Gate prüft das nur der Vertragstest.
- Test `distribution` bleibt rot bis zum Publish von graph-api-core: die Registry-Version 6.1.2 hat `GraphDeltaSchema` noch nicht. Im Link-Modus erwartet (FAQ peer-floor-wann); den Floor auf die neue graph-api-core-Version setzt der Release-Zug.
- Modell: `SCHEMA-graph-delta` ist `external` (realRef in graph-api-core). Neu `SCHEMA-applied-delta`, `SCHEMA-hook-data`, `SCHEMA-auto-export-handle` mit Vertragstests aus `graphcode vertragstest`, ohne FLOW (die Flüsse an den drei Schemas hätten RC-04 ohne Parse und R-04/BW-02 gebracht). `flush` und `cancel` sind eigene FUNC (`FUNC-auto-export-flush`, `FUNC-auto-export-cancel`) mit REQ; `REQ-start-ohne-zug-snapshot-unveraendert` wechselt den Erfüller auf flush. `typeOfDeleted` ist `FUNC-type-of-deleted` mit REQ und `TEST-hooks-applied-delta`.
- `cancel` wird modelliert, obwohl in `src` nur Tests es rufen. Entscheidung des Autors: was die API anbietet, ist eine Funktion. Die Befunde R-30/R-31 an `FUNC-auto-export-cancel` und MT-02 an `MOD-projections` bleiben stehen.
- `typeOfDeleted` nimmt eine Anfrage `{ deletedTypes, uid }` (`TypeOfDeletedAnfrageSchema`) und gibt `TypeOfDeletedAntwortSchema` (`string | undefined`) zurück, statt zweier Argumente. Grund: `graphcode typbindung` bindet die Blatt-FUNC als ein Argument gegen das SCHEMA ihres Eingangs; der Fluss `FLOW-geloeschte-typen` trägt das Anfrage-SCHEMA statt `SCHEMA-applied-delta`, Antwort über `FLOW-typ-des-geloeschten` an `FUNC-emit-update-event`. Damit entfällt R-31 am Ausgang von `FUNC-type-of-deleted`.
- RC-13 am Commit: `flush` ruft `runExport`, eine Closure von `registerAutoExport`; den Export ruft also `FUNC-auto-export`. `FLOW-query-request-flush` (flush → graph-export) entfällt, neu `FLOW-export-sofort` (flush → auto-export, ohne Daten); `FUNC-auto-export` gehört jetzt auch zu `FCHAIN-session-end`. `serveStdio` registriert `flush` als Abräum-Schritt: neu `FLOW-flush-registrieren`. `FLOW-export-flush` bleibt bei `FUNC-session-shutdown` (Laufzeit-Aufrufer, sonst zerfällt die Kette), sein SCHEMA wird `SCHEMA-aufruf-ohne-daten` statt `SCHEMA-harness-handle`. R-04, BW-02 und CR-01 je +1 (das gemeinsame SCHEMA ohne Daten).
- Generator `vertragstest` verwarf für `SCHEMA-hook-data` einen Ablehnungsfall (`result.violations[].context` mit falschem Typ); 313 Fälle bleiben.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
