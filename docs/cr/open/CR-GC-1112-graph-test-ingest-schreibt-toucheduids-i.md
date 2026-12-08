# CR-GC-1112: graph_test_ingest schreibt touchedUids ins Gate-Protokoll

**Erstellt:** 2026-12-08
**Bezug:** CR-GC-1072 (Folge-CR, Dateigrenze)

---

## Root Cause

CR-GC-1072 schreibt `touchedUids` an jeden angewandten Eintrag von graph_mutate und graph_merge. Der dritte Schreibweg,
`graph_test_ingest` (`src/projections/testreport.ts`, Zeile 221–223), ruft `harness.mutate` und `recordAudit` ohne das Paar
vorher/nachher. Sein Eintrag trägt das Feld nicht. Liegt er im Bereich einer OCC-Ablehnung, sagt die Meldung „re-read“
(Variante B aus CR-GC-1072), obwohl der Batch die Elemente des Schreibers nicht berührt hat.
`verify:code` meldet nach jedem Lauf über diesen Weg; ein Agent, der zwischen Lesen und Schreiben Tests fährt, bekommt
deshalb fast immer „re-read“.

## Solution

1. `graph_test_ingest` ruft `harness.mutateWithStates` und gibt `states` im Stempel an `recordAudit`, wie graph_mutate.
2. Die Signatur von `recordAudit` im Werkzeugvertrag des Kernels (`src/kernel/tool-contract.ts`) nimmt den Stempel, falls
   der Ingest ihn über diesen Vertrag sieht.

## Impact

`src/projections/testreport.ts`, ggf. `src/kernel/tool-contract.ts`, ein Test. Kein Vertrag von contracts oder graph-api-core.

## Akzeptanz

1. Ein Test meldet über `graph_test_ingest` ein Ergebnis an TEST T; der Audit-Eintrag trägt `touchedUids` mit T.
2. Ein Batch mit alter baseVersion auf ein anderes Element bekommt danach die Meldung ohne „re-read“, mit dem Fall ohne
   Überschneidung; `changedUids` enthält T.

---

## Entscheidungen

keine.

## Im Bau entschieden

| Frage | Festlegung | Begründung |
|---|---|---|
| Träger im Modell | Neue `REQ-ingest-beruehrte-elemente` (Kind von `REQ-audit-trail`), Erfüller `FUNC-test-ingest`, Nachweis `TEST-ingest-beruehrte-elemente` mit `tests/testreport.touched-uids.test.ts`. | Der Test gehört dem Ingest-Weg; so wählt `graph_tests` für `FUNC-test-ingest` ihn. Unter `REQ-occ-delta-vollstaendig` meldete RD-02 einen direkten Erfüller am Elternteil. |
| Signatur am Port | `ToolPort.recordAudit` (`src/kernel/tool-contract.ts`) nimmt den optionalen Stempel `{ states }`; `ToolContext` trägt ihn schon seit CR-GC-1072. | Der Ingest sieht `recordAudit` nur über den Port; Kernel importiert Kernel, die Schichtrichtung bleibt. |
| Rücknahme ohne Ergebnis (`withdraw`) | Auch dieser Eintrag trägt `touchedUids` mit den zurückgenommenen TESTs. | Der Batch ändert diese Knoten; eine Ablehnung soll sie nennen. |

---

## Umfang laut `graph_impact`

Wurzel `FUNC-test-ingest` (realRef `src/projections/testreport.ts#graph_test_ingest`). Er erfüllt vier REQs (`REQ-ingest-je-testref`,
`REQ-test-result-withdrawn-on-change`, `REQ-test-von-hand-ergebnis`, `REQ-testref-kopf-bindung`) und schreibt über
`FLOW-audit-entry-test-ingest` an `FUNC-tool-context`. `graph_tests` mit `FUNC-test-ingest` wählte vor dem CR 16 Testdateien;
dazu kommt jetzt `tests/testreport.touched-uids.test.ts`. Nichts wird gelöscht.
