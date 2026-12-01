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

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
