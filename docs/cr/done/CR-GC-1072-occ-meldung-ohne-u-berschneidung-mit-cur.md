# CR-GC-1072: OCC-Meldung: ohne Überschneidung mit currentVersion erneut senden; changedUids mit Nachbarn gelöschter Knoten

**Erstellt:** 2026-12-03
**Item:** bok/items/ITEM-2026-1854.json (Lane: code)

---

## Root Cause

Die OCC-Meldung in `src/surface/tool-context.ts` (`occReject`, Zeile 537–541) sagt „Re-read …, reconcile with the
staleDelta, retry". Die Antwort trägt den neuen Stand aber schon: `staleDelta.currentVersion` und `changedUids`.
Ein Agent ohne Überschneidung mit `changedUids` könnte daher ohne neues Lesen erneut senden.
Das ist heute nicht sicher: `batchUids` (Zeile 476–499) liest nur die Befehle des Gate-Protokolls.
Bei `delete-node` nennt es nur den gelöschten Knoten, nicht die Nachbarn, deren Kanten mit gelöscht wurden.
Bei `merge-nodes` nennt es nur Quelle und Ziel, nicht die Knoten an den umgehängten Kanten.
Das Delta beim Anwenden kennt diese Kanten (`src/kernel/apply-commands.ts:95-104`, `delta.deleteEdges`).

Beleg aus der Messung (aise-bok `docs/pflege/berichte/regeln-2026-W48.md`, Block 3): 24 OCC-Ablehnungen des Aufrufers `mcp-client`
seit 2026-09-01 im Gate-Protokoll von graphcode und energymanager; jede kostete einen Aufruf und ein neues Lesen.

## Solution

1. Das Gate-Protokoll hält je angewandtem Batch die berührten UIDs aus dem Delta fest, mit beiden Enden jeder gelöschten
   oder umgehängten Kante. `occReject` liest sie dort, statt sie aus den Befehlen nachzurechnen; `batchUids` entfällt.
   Alte Einträge ohne das Feld: siehe „Altbestand".
2. Die Meldung sagt: Ohne Überschneidung deines Batches mit `changedUids` sende ihn mit `baseVersion = currentVersion`
   erneut; bei Überschneidung lies diese Knoten neu. Ein Batch, der auf einem gelesenen Fehlen oder Wert beruht, liest neu.
3. Die Beschreibung von `baseVersion` in `src/surface/write.ts:69-72` sagt dasselbe.

Der Vertrag `StaleDeltaEntrySchema` (contracts, `harness/index.ts:166-173`) bleibt; nur sein Inhalt wird vollständig.
Seine Beschreibung „Elements this batch touched" passt schon.

## Impact

`src/surface/tool-context.ts`, `src/surface/write.ts`, die Audit-Schreibstelle und ihre Tests. Danach gleicht aise-bok den
FAQ-Eintrag `gate-ergebnis-batch` Nr. 7 an: Die Ausnahme „ein Fremder hat einen Nachbarn gelöscht" entfällt.

## Akzeptanz

1. Ein Test löscht Knoten N mit Kante X–N in Batch 1, sendet Batch 2 auf X mit alter `baseVersion`: `changedUids` enthält X.
2. Ein Test mit `merge-nodes`: `changedUids` enthält die Knoten an den umgehängten Kanten.
3. Ein Test liest die Meldung: Sie nennt `currentVersion` und den Fall ohne Überschneidung.
4. Ein erneutes Senden mit `baseVersion = currentVersion` wird angenommen.

## Altbestand (Entscheidung des Autors, 2026-12-03)

Alte Gate-Protokoll-Einträge tragen das neue Feld nicht. Fehlt es in einem Eintrag des Bereichs, sagt die Meldung „re-read"
wie heute (Variante B). Verworfen: Variante A, für alte Einträge aus den Befehlen nachrechnen; sie wäre ein zweiter Weg und
bliebe bei gelöschten Nachbarn ungenau.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Was sagt die OCC-Meldung, wenn ein Eintrag im Bereich die berührten Knoten nicht trägt? | „re-read" wie heute; kein Nachrechnen aus den Befehlen | Kein zweiter Weg; Nachrechnen bliebe bei gelöschten Nachbarn ungenau (Autor, 2026-12-03) |

---

## Im Bau entschieden

| Frage | Festlegung | Begründung |
|---|---|---|
| Woher kommen die berührten UIDs? | Aus dem Paar vorher/nachher, das das Gate herausgibt (`mutateWithStates`); `recordAudit` rechnet sie und schreibt sie als lokalen Stempel `touchedUids` an den angewandten Eintrag. | CLAUDE.md: wer über einen Zug berichtet, rechnet aus dem Paar (CR-GC-778). Das Paar enthält gelöschte Nachbarkanten und umgehängte Kanten von merge-nodes. `AuditEntrySchema` und `StaleDeltaEntrySchema` bleiben unverändert. |
| Welche Schreibwege tragen das Feld? | graph_mutate und graph_merge (`replayBranchLog` reicht das Paar an `onBatchResult`). | Beide schreiben Batches anderer Sitzungen in das Protokoll. |
| graph_test_ingest | Bleibt ohne Feld; ein Ingest-Eintrag im Bereich ergibt „re-read“ wie heute. Folge-CR nötig. | Dateigrenze von 10; der Schnitt bleibt für sich grün und ist kein zweiter Weg. |
| Eintrag ohne Feld (Altbestand, Variante B) | Er trägt `changedUids: []`; die Meldung sagt „re-read“ und nennt, wie viele Batches keine berührten Elemente tragen. | Entscheidung des Autors (Variante B); die Zahl zeigt, warum die Meldung nicht den kurzen Weg nennt. |
| Angewandter Zug ohne Mutation | Trägt `touchedUids: []`. | Er teilt die Version mit dem Vorgänger; ohne Feld zwänge er die Meldung zu Unrecht auf „re-read“. |
| Vertragstest `SCHEMA-mutate-input` | Mit `graphcode vertragstest SCHEMA-mutate-input` neu erzeugt; der Diff ist der Fingerabdruck der neuen Beschreibung von `baseVersion`. | se-bau Punkt 7: ein geändertes SCHEMA bekommt die Datei neu, nicht von Hand. |
| Träger im Modell | Neue `REQ-occ-delta-vollstaendig` (Kind von `REQ-audit-trail`), Erfüller `FUNC-tool-context`, Nachweis `TEST-occ-delta` mit `tests/occ-delta.test.ts`. | Vorher fand `graph_tests` für `FUNC-tool-context` den OCC-Test nicht: `TEST-occ` verifiziert nur `REQ-single-write-door` und `REQ-auto-persist-merge`, deren Erfüller nicht `tool-context.ts` ist. Unter `REQ-single-write-door` meldete RD-02 einen direkten Erfüller am Elternteil. |

---

## Umfang laut `graph_impact`

Kein Schnitt aus dem Modell beim Anlegen: kein Knoten bindet `occReject` oder `batchUids`, denn beide sind innere Funktionen von `createToolContext`.
`src/surface/tool-context.ts` trägt `FUNC-tool-context` (realRef `createToolContext`), `src/surface/write.ts` trägt `FUNC-graph-mutate-tool` (`mutiereAmGate`) und `FUNC-graph-merge-tool`.
`graph_tests` mit `FUNC-tool-context` wählte vor dem CR 11 Testdateien, aber nicht `tests/mcp.occ.test.ts`. Nach dem Modellzug wählt es `tests/occ-delta.test.ts` über `REQ-occ-delta-vollstaendig`.
Gelöscht wird nur die innere Funktion `batchUids`; sie hat keinen Knoten, `graph_impact` entfällt.
