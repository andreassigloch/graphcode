# CR-GC-1044: graph_suggest beschleunigen: ein Aufruf blockiert den Host 4,3 bis 4,6 s (CR-GVE-401); der Agent ruft es bei offenem Befund von R-04, CR-01, BW-02, RD-04 nach jeder Modellaenderung (CR-GC-934)

**Erstellt:** 2026-12-01
**Item:** bok/items/ITEM-2026-1451.json (Lane: code)

---

_(kein Text — Befund/Zielbild hier ausarbeiten, BEVOR die Arbeit startet)_

## Root Cause, Solution, Impact

- **Root cause:** nicht gemessen. Bekannt ist nur die Summe: Ein Aufruf blockiert den Host 4,3 bis 4,6 s (CR-GVE-401). Seit CR-GC-934 ruft der Agent `graph_suggest` nach jeder Modelländerung, solange ein Befund von R-04, CR-01, BW-02 oder RD-04 offen ist. Im Rig lag die Runde bei 2000 Knoten bei 1,85 s für den Vorschlag (ITEM-2026-622, Executor eingefroren, nur als Vergleichswert).
- **Solution:** Erst messen, dann bauen. (1) Anteile je Schritt am Selbstmodell erheben (Regelauswertung, Kandidaten, Trockenlauf je Kandidat durchs Gate, Kennzahlen). (2) Den größten Anteil beheben; kein Cache, der einen alten Stand liefert, kein Timeout.
- **Impact:** Jede Modelländerung mit offenem Architekturbefund kostet heute rund 4,5 s Wartezeit für alle Sitzungen am Host.

## Akzeptanz

- [ ] Messung vorher/nachher am Selbstmodell, Median aus 10 Aufrufen, Anteile je Schritt im CR.
- [ ] Host blockiert je Aufruf ≤ 1,0 s (Vorschlag, vom Autor zu bestätigen).
- [ ] Gleiche Vorschläge in gleicher Reihenfolge vor und nach dem Umbau (Test).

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
