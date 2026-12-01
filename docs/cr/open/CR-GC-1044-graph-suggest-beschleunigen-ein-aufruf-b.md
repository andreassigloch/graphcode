# CR-GC-1044: graph_suggest beschleunigen: ein Aufruf blockiert den Host 4,3 bis 4,6 s (CR-GVE-401); der Agent ruft es bei offenem Befund von R-04, CR-01, BW-02, RD-04 nach jeder Modellaenderung (CR-GC-934)

**Erstellt:** 2026-12-01
**Item:** bok/items/ITEM-2026-1451.json (Lane: code)

---

_(kein Text — Befund/Zielbild hier ausarbeiten, BEVOR die Arbeit startet)_

## Root Cause, Solution, Impact

- **Root cause:** nicht gemessen. Bekannt ist nur die Summe: Ein Aufruf blockiert den Host 4,3 bis 4,6 s (CR-GVE-401). Seit CR-GC-934 ruft der Agent `graph_suggest` nach jeder Modelländerung, solange ein Befund von R-04, CR-01, BW-02 oder RD-04 offen ist. Im Rig lag die Runde bei 2000 Knoten bei 1,85 s für den Vorschlag (ITEM-2026-622, Executor eingefroren, nur als Vergleichswert).
- **Solution:** Erst messen, dann bauen. (1) Anteile je Schritt am Selbstmodell erheben (Regelauswertung, Kandidaten, Trockenlauf je Kandidat durchs Gate, Kennzahlen). (2) Den größten Anteil beheben; kein Cache, der einen alten Stand liefert, kein Timeout.
- **Impact:** Jede Modelländerung mit offenem Architekturbefund kostet heute rund 4,5 s Wartezeit für alle Sitzungen am Host.

## Messung (Umsetzer, 2026-12-01)

Selbstmodell `docs/graph/graphcode.graph.json` (1869 Elemente, 4658 Traces), Wegwerf-Store über `openMeasured`, Median aus 10 Aufrufen nach einem Warmlauf, 11 Kandidaten, davon 7 mit Edit. Ein Aufruf des Handlers `graph_suggest` (Default k=5, layer arch).

| Schritt | Ort | vorher ms | nachher ms |
|---|---|---|---|
| Kandidaten `suggestEdits` | `@sigloch/se-engine` (`node_modules/@sigloch/se-engine/dist/suggest.js:34`, aufgerufen `src/loop/suggest.ts` Zeile 268) | 1355 | 1422 |
| Trockenlauf durchs Gate, 7 Edits | `src/kernel/gate.ts` `run` | 1726 | 1077 |
| Berichte je Edit (Architekturmaß, Steuerwert, Kennzahlen, Arbeitsauftrag) | `src/kernel/measure/zug-bericht.ts` | 1993 | 1200 (davon 141 Stand davor einmal) |
| `loadGraph` nach jedem Edit | `src/kernel/graph-store.ts` | 609 | 0 (entfallen) |
| `evaluateRules` für `merkeSuggestAufruf` | `src/loop/suggest.ts` | 127 | 124 |
| Aufruf gesamt | | 5939 | 4068 |

Befund: Im Gate machen 14 volle Regelauswertungen (`Gate.evaluate`, je rund 140 ms) fast die ganze Zeit aus, davon 7 auf dem immer gleichen Stand davor. Die Berichte rechnen `evaluateAllRules`, ℝ⁶ und Kennzahlen des Stands davor ebenfalls je Edit neu.

Root cause: Jeder der 7 Probezüge rechnet den unveränderten Stand davor (Regelbasis im Gate, ℝ⁶, Steuerwert) neu und stellt danach die Arbeitskopie mit `loadGraph` wieder her.

Umbau: `Gate.basis()` und `Gate.probe()` (Regelbasis einmal, Arbeitskopie bleibt unberührt), `GraphCodeHarness.probeMany()`, `messeDavor()` in `zug-bericht.ts`. `graph_suggest` ruft sie einmal je Aufruf. Der Stand davor ist nur für genau den Graphen gültig, den er gemessen hat (Identitätsprüfung); es gibt keinen Cache über Aufrufe hinweg.

Akzeptanz: Gleichheit der Vorschläge ist durch `tests/suggest.gleiche-vorschlaege.test.ts` belegt (Reihenfolge als Festwert vor dem Umbau, Urteil je Edit gegen den unveränderten Weg von `graph_mutate`, Positivkontrolle rot gesehen). Die Grenze 1,0 s ist NICHT erreicht (4068 ms). Der größte Rest ist `suggestEdits` in `@sigloch/se-engine` mit 1422 ms (35 %); allein er liegt über der Grenze. Dafür ist ein CR im Repo sigloch-modules nötig.

## Akzeptanz

- [x] Messung vorher/nachher am Selbstmodell, Median aus 10 Aufrufen, Anteile je Schritt im CR.
- [ ] Host blockiert je Aufruf ≤ 1,0 s (Vorschlag, vom Autor zu bestätigen).
- [x] Gleiche Vorschläge in gleicher Reihenfolge vor und nach dem Umbau (Test).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
