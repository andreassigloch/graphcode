# CR-GC-1111: graphVersion springt in neuem Arbeitsordner auf 0

**Erstellt:** 2026-12-08

---

Die graphVersion beginnt in einem neuen Arbeitsordner bei 0 und nicht beim Trailer des Snapshots, aus dem der Store befuellt wurde.

## Root Cause

`createToolContext` (`src/surface/tool-context.ts`, Zeile 216) setzte die Zaehlung aus `auditLog.latestVersion?.() ?? 0`. Die Quelle ist das Gate-Protokoll `.graphcode/audit.jsonl`. Ein neuer Arbeitsordner (git worktree) hat `.graphcode/` leer, also kein Protokoll. Den Trailer `graphVersion` in `docs/graph/<system>.graph.json` las niemand. Zweite Ursache: `registerAutoExport(...).flush()` (`src/projections/auto-export.ts`) exportiert beim Herunterfahren immer, auch ohne Modellzug. Der Export (`src/projections/export.ts`) stempelt `ctx.graphVersion()` als Trailer. Aus Version 0 wurde so beim ersten Herunterfahren `"graphVersion": 0` im committeten Snapshot (vorher 1848; `git diff` zeigt nur diese Zeile).

## Wirkung

- Die Version springt im Snapshot zurueck (1848 auf 0), sobald ein Arbeitsordner einen Server startet und beendet. Nach dem Einhaengen steht die kleine Zahl im Hauptzweig.
- OCC (`baseVersion`): jede Lesung im Arbeitsordner liefert eine Version unter dem Hauptzweig. Ein Agent, der eine Version aus dem Hauptzweig haelt, wird im Arbeitsordner als veraltet oder als zu neu behandelt.
- `graphcode merge` mit `sinceVersion`: das Protokoll des Strangs trug Versionen ab 1. Mit `sinceVersion: 0` (STRANG.md, „Einhaengen“) werden trotzdem alle Eintraege nachgespielt. Nach dem Umbau tragen sie Versionen ab Trailer + 1, `sinceVersion: 0` spielt weiter alle nach.
- `analysisFreshness.<artefakt>.graphVersion` am SYS ist ein Stempel mit der Version der Analyse. Die AF-Regeln liegen im Regelpaket (hier nicht gelesen); ein Vergleich gegen eine zu kleine aktuelle Version stimmt nicht mehr.
- Export-Marke (`EXPORT_PENDING.versionsBehind`, `src/kernel/export-pending-contract.ts`): zaehlt angewandte Batches seit dem letzten Export, ist nicht von der absoluten Version abhaengig und bleibt richtig.
- Messungen ueber `graphVersion` im Protokoll: Eintraege eines Arbeitsordners liegen unter denen des Hauptzweigs, Reihenfolgen und Zeitreihen ueber Ordner hinweg stimmen nicht.

## Loesung

1. Startwert aus einer Funktion: `readSnapshotVersion(repoRoot, systemId)` (`src/kernel/harness-import.ts`, neben `graphSnapshotRel`) liest den Trailer des Snapshots (0 ohne Datei oder Trailer). `createToolContext` startet bei `max(Protokoll.latestVersion, Trailer)`. Beide Quellen sind monoton; das Maximum nimmt keine zurueck. Die Vorlage des Proxys (`template: true`) hat keinen Harness und liest nichts.
2. Ein Start ohne Modellzug aendert den Snapshot nicht: `flush()` in `auto-export.ts` exportiert nur, wenn seit dem Start ein Batch angewandt wurde (`mutated`). Der Export beim Herunterfahren nach einem Zug bleibt unveraendert (CR-GC-392).
3. Kein zweiter Weg: die alte Zeile `versioned.latestVersion?.() ?? 0` als alleiniger Startwert entfaellt; der bedingungslose `runExport()` im `flush()` entfaellt.

## Akzeptanz

- Leeres `.graphcode/`, Snapshot mit Trailer N, Start (Seed, Bindung): `ctx.graphVersion() >= N`.
- Derselbe Start, dann `flush()`: Snapshot byteweise unveraendert.
- Der erste Zug danach ergibt N + 1.
- Beide ersten Faelle waren vor dem Umbau rot (Version 1, Trailer 0 nach flush), danach gruen.
- Volle Suite gruen, Typpruefung gruen.
- `graphcode merge` mit `sinceVersion: 0` spielt alle Eintraege eines Strang-Protokolls weiter nach: Versionen im Protokoll liegen ueber 0.

## Entscheidungen

| Frage | Festlegung | Begruendung |
|---|---|---|
| Woher beginnt die Version in einem Arbeitsordner ohne Protokoll? | Beim Trailer `graphVersion` des Snapshots, aus dem der Store befuellt wurde; mit Protokoll das Maximum aus beiden. | Auftrag des Autors 2026-12-08: Die Version ist ueber Arbeitsordner hinweg monoton. |
| Exportiert der Start ohne Modellzug? | Nein. Der Snapshot bleibt unveraendert. | Auftrag des Autors 2026-12-08. |

## Im Bau entschieden

- Quelle ist der Trailer, nicht eine Pruefmarke im Protokoll: `OperationsLog` gehoert dem Paket graph-api-core, ein Checkpoint liesse sich dort nur ueber `compact()` schreiben. Der Trailer steht ohnehin im Snapshot und wird vom Export mit jeder Version gesetzt.
- `max(...)` statt „Trailer, wenn kein Protokoll“: ein Protokoll mit hoeherer Version (Server lief nach dem letzten Export weiter) bleibt massgebend, ein Snapshot mit hoeherem Trailer (neuer Arbeitsordner, `git pull`) hebt den Start an. Eine Bedingung weniger.
- Fehlt der Snapshot oder der Trailer, gilt 0 (alte Snapshots vor CR-GC-300 tragen keinen Trailer). Eine Datei, die kein JSON ist, bricht den Start ab: der Seed liest dieselbe Datei und scheitert ebenso.
- Der Export beim Herunterfahren entfaellt nur ohne Zug. `mutated` wird mit dem ersten angewandten Batch gesetzt und nicht zurueckgesetzt; ein zweiter Export ohne neuen Zug ist harmlos und bleibt ein einziger Pfad.
- STRANG.md („Einhaengen“, `sinceVersion: 0`) bleibt richtig: die Eintraege des Strangs haben Versionen ab Trailer + 1 > 0. Kein Vorschlag an bok noetig. Ein engerer Wert (`sinceVersion = Trailer`) waere gleichwertig.

## Umfang

Code (3 Dateien):
- src/kernel/harness-import.ts
- src/surface/tool-context.ts
- src/projections/auto-export.ts

Tests (1 neu):
- tests/graph-version.start-from-snapshot.test.ts

Bestehend und mitgefahren: tests/auto-export.test.ts, tests/auto-export.shutdown-flush.test.ts, tests/mcp.occ.test.ts.

Modell: ohne Schreibzug aus diesem Lauf. Die Arbeitsvorbereitung ergaenzt die Beschreibung von `FUNC` zu `createToolContext` (Startwert aus Protokoll und Snapshot-Trailer) und bindet `TEST` fuer `tests/graph-version.start-from-snapshot.test.ts`.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
