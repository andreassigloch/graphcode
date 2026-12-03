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

## Umfang laut `graph_impact`

Kein Schnitt aus dem Modell: Im Export (graphVersion 1766) bindet keine uid und kein `realRef` `occReject` oder `batchUids`.
Auch `src/surface/tool-context.ts` und `src/surface/write.ts` bindet kein Knoten; vor der Arbeit `graph_tests` mit diesen Dateien als changeSet.
