# CR-GC-1043: Modell-Spur haengt unter Last: Worker blockiert in nativem Warten bei offenem Kuzu-Store (rewind, metrics, auto-export); dazu zeitabhaengiger Test auto-export coalesced

**Erstellt:** 2026-12-01
**Item:** bok/items/ITEM-2026-871.json (Lane: code)

---

Dieselbe Erscheinung wie ITEM-2026-138 und ITEM-2026-1172. Reproduziert 2026-11-02: tests/mutate.merge-dedupe plus tests/mcp.context, 6 parallel. Mit 18 Threads 1 Haenger in 750 Laeufen, mit 1 Thread 0 in 600; das ist kein Beweis. Stack des haengenden Workers: Haupt-JS-Thread steckt in WASM und pollt, alle 17 Kuzu-Threads warten in v8 FutexEmulation::WaitSync (Runtime_WasmI32AtomicWait). Der synchrone Aufruf blockiert den JS-Thread, deshalb kann kein JS-Timeout feuern. Vermutung: verlorenes Wecken zwischen Scheduler und Workern in kuzu-wasm 0.11.3; nicht belegt. Kein Zusammenhang mit Pool-Groesse 8 nachgewiesen: 1800 Oeffnen/Schliessen-Zyklen liefen ohne Haenger. Offen, bis ein Lauf ueber mindestens 3000 Dateien mit 1 Thread ohne Haenger durch ist oder ein Haenger mit 1 Thread vorliegt.

## Weiterer Fall (aufgegangen, 01.12.)

- **ITEM-2026-763:** Testlauf haengt sporadisch ohne Last: ein vitest-Worker bleibt mit offenem Kuzu-Store stehen (2026-10-05 verify:model 33 min, 2026-10-06 verify:full in tests/mcp.context.test.ts 16 min); allein laeuft die Datei in 3 s gruen

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Mit wie vielen Threads läuft der Kuzu-Store? | Mit einem, als Invariante an einer Stelle in graph-api-core (CR-SM-429); graphcode setzt keinen zweiten Wert | 3800 Läufe mit 1 Thread ohne Hänger, mit Standard 1 Hänger in 600; 1 Thread ist zudem schneller (2,2 s gegen 3,6 s je Lauf) |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.

---

## Ergebnis (2026-12-01)

**Root Cause (belegt bis zur Schwelle):** Der Hänger tritt bei der Kuzu-Thread-Zahl der Maschine auf (Standard `0` = 18 Kerne) und nicht bei 1 Thread. kuzu-wasm 0.11.3 wartet dann im JS-Thread im WASM, alle Kuzu-Threads stehen in `FutexEmulation::WaitSync`. Warum das Wecken verloren geht, ist nicht belegt.

**Thread-Zahl:** Die Invariante besteht schon. `MAX_NUM_THREADS = 1` steht in `@sigloch/graph-api-core` 6.1.0 (`src/kuzu/graph-cypher-engine.ts`, CR-SM-429, ITEM-2026-1174), der Test `kuzu-adapter.test.ts` liest `CALL current_setting('threads')` und erwartet `1`. graphcode setzt die Zahl nirgends und hängt mit `^6.1.0` daran; ein zweiter Ort wäre ein paralleler Pfad. Dieser CR ändert dort nichts.

**kuzu-wasm:** 0.11.3 (2025-10-10) ist die neueste Version; es folgt keine neuere. Die Websuche fand weder Issue noch Changelog-Eintrag zu einem Deadlock; das Kuzu-Repo ist archiviert. Von oben kommt kein Fix.

**Messung** (je Lauf: `vitest run` einer der Dateien `tests/mutate.merge-dedupe.test.ts` / `tests/mcp.context.test.ts` im Wechsel, 6 parallel, Hänger = Lauf über 60 s, dann `sample` und Abbruch; 18 Kerne, Last durch zwei Fremdagenten schwankend):

| Threads | Dateiläufe | Hänger | andere Fehlschläge |
|---|---|---|---|
| 1 | 3200 (+600 im Preisvergleich) = 3800 | 0 | 0 |
| 0 (Standard, 18 Kerne) | 600 | 1 (Lauf 157, `mcp.context`, Stack wie im Befund: 26 Threads im Worker, 27 Zeilen `WaitSync`, 42 Treffer `WasmI32AtomicWait`) | 1 (`memory access out of bounds`, `mcp.context`) |

Damit gilt das Offen-Kriterium als erfüllt: 3200 Läufe über 2 Dateien mit 1 Thread ohne Hänger, und der Hänger tritt mit Standard-Threads in 300 bis 600 Läufen auf (frühere Messung: 1 in 750). 1 Thread ist belegt hängerfrei, nicht bewiesen hängerfrei.

**Laufzeitpreis:** keiner, 1 Thread ist schneller. 300 Läufe dauern mit 1 Thread 115 s und 110 s, mit Standard-Threads 174 s und 188 s (Mittel je Lauf 2,2 s gegen 3,6 s, 6 parallel).

**Zeitabhängiger Test:** `coalesced` stand schon auf gefälschter Uhr (ITEM-2026-968, 4abc6e21). Zeitabhängig waren noch vier Geschwister in `tests/auto-export.test.ts`: `exportiert nach einer Mutation`, `single-flight`, `ein fehlgeschlagener Export` (`sleep(Fenster * 2..4)`, dann Zähler prüfen) und `kein Export ohne echte Änderung`. Alle laufen jetzt mit `mitFalscherUhr` (nur `setTimeout`/`clearTimeout` gefälscht) und warten auf das Promise des Exports, nicht auf Zeit. Rot-Nachweis am Produktcode `src/projections/auto-export.ts`: ohne `clearTimeout` in `schedule` fällt `coalesced`; ohne `running`-Prüfung fällt `single-flight`; ohne `mutations === 0`-Prüfung fällt `kein Export ohne echte Änderung`; ohne `onError` fällt `fehlgeschlagener Export`. 24 Läufe der Datei, je 12 parallel: 24 grün.

**Offen:** nichts am Code. Der CR bleibt offen, bis der Koordinator über die Schließung entscheidet; ein Update von graph-api-core unter 6.1.0 hebt die Invariante auf und bringt den Hänger zurück.
