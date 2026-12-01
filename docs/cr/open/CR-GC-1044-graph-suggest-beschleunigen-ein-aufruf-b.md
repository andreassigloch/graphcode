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

## Nachmessung nach CR-GC-1045 (2026-12-01)

Aufbau: Selbstmodell `docs/graph/graphcode.graph.json`, Wegwerf-Store über `openMeasured`, Handler `graph_suggest` (Default), Median aus 10 Aufrufen nach einem Warmlauf, 7 Kandidaten mit Edit. „vorher" = Commit 0f8c1811 (Umbau 1044, R6 noch in jedem Probezug), „nachher" = Commit 6ab568b8 (1045, R6 entfernt). Beide Stände im selben Zeitfenster hintereinander gefahren, zwei Durchgänge. Die Maschine war mit anderen Läufen belegt (Load 19 bis 20 auf der Maschine); gemessen ist CPU-Zeit des Prozesses (`process.cpuUsage`), nicht Wanduhr. Der zweite Durchgang war ruhiger und steht in der Tabelle; der erste (CPU-Zeit) unten daneben.

| Schritt | vorher ms (0f8c1811) | nachher ms (6ab568b8) | Durchgang 1: vorher / nachher |
|---|---|---|---|
| `suggestEdits` (se-engine), einzeln gemessen | 1639 | 1641 | 2641 / 2739 |
| Trockenlauf durchs Gate (`probeMany`, 7 Edits) | 1536 | 1508 | 2405 / 2429 |
| `evaluateRules` für `merkeSuggestAufruf` | 137 | 185 | 234 / 277 |
| `loadGraph` | 0 | 0 | 0 / 0 |
| Berichte je Edit und Rest des Handlers (Differenz) | 1445 | 1061 | 2499 / 1920 |
| Aufruf gesamt | 4757 | 4395 | 7779 / 7365 |

Lesart: Die absoluten Werte schwanken mit der Last (Durchgang 1 liegt um den Faktor 1,6 höher). Das Paar im selben Durchgang ist belastbar: die Berichte sinken um 384 ms (Durchgang 2) und 579 ms (Durchgang 1), der Aufruf gesamt um 362 und 414 ms. `suggestEdits` und Gate bleiben gleich. Die in der Messung oben genannten 4068 ms sind auf ruhiger Maschine entstanden und nicht mit diesen Werten vergleichbar.

Befund zu `suggestEdits` (CPU-Profil, `node --cpu-prof`, 6 Aufrufe, Werte je Aufruf gerundet; Profilzeit ist größer als die Tabellenwerte, die Anteile sind der Punkt):

- `fixFor` → `bestBySteer` (`fix-templates.js:517`, `operators.js:333`): rund 650 ms. Es prüft je Operator mehrere Umhängungen gegen den Steuerwert, jede mit voller Regelauswertung auf einer Kopie.
- `measure` → `metrics` (`suggest.js:36`, `metrics.js:56`): rund 430 ms (`betweenness` 240 ms, `detectCommunities` 120 ms). Sie liefert nur `delta`; graphcode verwirft `delta` (`src/loop/suggest.ts`, `({ delta: _sonde, ...rest })`). Das ist der klarste Ansatzpunkt: `delta` streichen oder nur auf Anforderung rechnen.
- `GraphIndex.build`/`push` (`@sigloch/contracts` `graph-index.js`): rund 600 ms inklusive über alle Aufrufer, davon `push` 475 ms Eigenzeit; jede Kandidaten-Kopie baut den Index neu.
- In den Regelauswertungen (Gate und se-engine gleichermaßen, Quelle `@sigloch/contracts`): `crShouldHaveMilestone` (`cr-quality-rules.js:136`) rund 440 ms und `similarity.build` (`similarity.js:56`) rund 420 ms je Aufruf, im Gate also je Probezug. Beides liegt in contracts, nicht in graphcode.

Umbau nach dem Befund (selber CR): `steerAdvisoryFrom` und `measureSteer` (`src/kernel/measure/fit-advisory.ts`) rufen `evaluateAllRules` mit der Teilmenge `STEER_RULES` (wie se-engine CR-SM-378). Der Bericht liefert nur `SteerAdvisory` (Score, worstAt), keinen Leser der vollen Violations-Liste; derselbe Bericht läuft auch in `graph_mutate` (`mitBericht`) und rechnet dort ebenso. Steuerwert gleich: `tests/steuerwert.gleich-nach-r6-entfernung.test.ts` und `tests/suggest.gleiche-vorschlaege.test.ts` grün; Rotkontrolle: ohne R-04 in der Teilmenge fällt der Steuerwert-Test.

Nachmessung nach dem Umbau, gleiche Messung, zwei Durchgänge hintereinander im selben Zeitfenster (CPU-Zeit, ms):

| Schritt | davor (6ab568b8) | danach (Teilmenge) |
|---|---|---|
| `suggestEdits` | 1597 / 1604 | 1634 / 1644 |
| Trockenlauf im Gate | 1526 / 1513 | 1543 / 1542 |
| `evaluateRules` | 138 / 135 | 206 / 180 |
| Berichte und Rest | 1077 / 1198 | 280 / 310 |
| Aufruf gesamt | 4338 / 4450 | 3663 / 3676 |

Item für den Rest in se-engine: ITEM-2026-1774 (CR-SM-465, `suggestEdits` 1422 ms). Die Befunde oben (delta, `bestBySteer`, Index je Kopie) gehören dort hinein.

## Akzeptanz

- [x] Messung vorher/nachher am Selbstmodell, Median aus 10 Aufrufen, Anteile je Schritt im CR.
- [x] Grenze 1,0 s: in graphcode nicht erreichbar; Rest liegt in se-engine, Item an sigloch-modules (Autor 01.12.). Item: ITEM-2026-1774 (CR-SM-465).
- [x] Gleiche Vorschläge in gleicher Reihenfolge vor und nach dem Umbau (Test).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Gilt die Grenze 1,0 s je graph_suggest-Aufruf in graphcode? | Nein; graphcode schließt mit dem gemessenen Stand, der Rest liegt in se-engine (CR-SM-465) | Autor 01.12.2026: nachmessen, dann se-engine-CR |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
