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

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
