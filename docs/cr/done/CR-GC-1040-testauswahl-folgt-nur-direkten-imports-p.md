# CR-GC-1040: Testauswahl folgt nur direkten Imports — preflight.ts waehlt die Executor-Tests nicht, die ihn ueber den Gate-Zugang pruefen

**Typ:** aus Item ITEM-2026-565 (finding)
**Erstellt:** 2026-12-01
**Item:** bok/items/ITEM-2026-565.json (Lane: code)

---

Beobachtet 2026-09-25 (CR-GC-660): 'verify-code' fuer src/loop/preflight.ts waehlt 1 Testdatei (executor.preflight.test.ts, nach dem Modell-Zug ueber den Graphen). Nicht gewaehlt werden tests/executor.test.ts und executor.bestofn.test.ts, die den Preflight ueber executor-gate.ts (bindGateClient → preflightBatch) mitpruefen — die Auswahl folgt nur DIREKTEN Imports der geaenderten Datei und den Graph-Kanten, nicht transitiven Importen. Eine Aenderung, die den Executor-Pfad bricht, faellt so erst in der vollen Suite auf. Frage: transitive Import-Huelle (begrenzt) oder Modell-Kante FUNC-gate-client → FUNC-preflight als Weg zur Abnahme des Gate-Zugangs?

## Root Cause, Solution, Impact

- **Root cause:** Was eine Testdatei transitiv lädt, ist nirgends erfasst; die Auswahl folgt nur direkten Imports.
- **Solution:** dasselbe Verfahren wie CR-GC-1034, für Quelldateien. Die Messung erfasst je Testdatei die geladenen Module, daraus wird die Auswahl. Das Ergebnis des Spikes ITEM-2026-1755 (sem, roam-code) vorher abwarten oder mitnehmen.
- **Impact:** Ein Bruch im Executor-Pfad fällt in `verify:code` auf, nicht erst in der vollen Suite.

## Weitere Fälle der lückenhaften Testauswahl (aufgegangen, 01.12.)

- **ITEM-2026-759:** Testauswahl verify:code verfehlt tests/generate.test.ts bei Aenderung an kernel/measure/readiness.ts (transitiver Import ueber Snapshot) - Schlupf in CR-GC-745, Folge auf 0/10; ausserdem zaehlt verify:full die im Link-Modus erwartet roten lockfile-sync/distribution als Schlupf
- **ITEM-2026-1184:** verify:code sieht Leser einer Fixture nicht: Diff an beispielgraphen/sigllm-v98 waehlte 2 statt 8 Testdateien (CR-GC-891)
- **ITEM-2026-1309:** Testauswahl: Skill-Aenderung waehlt die Tests des Skills nicht aus (verify:code fand bei CR-GC-863 2 von 5 Testdateien; Versions-Pins in skill-*.test.ts erst im Volllauf rot)
- **ITEM-2026-1310:** CODE-Spur übersieht geänderte .mjs-Skripte: kein Test ausgewählt, keine VOLL-Spur — Gemessen 2026-11-11 bei CR-GC-914: Änderung an scripts/retro-kpi.mjs, verify:code meldet '0 Quelldatei(en)' und wählt tests/retro-kpi.test.ts nicht aus, obwohl der Test das Skript direkt importiert. Root Cause: isSourceFile in src/projections/test-selection-audit.ts:33 akzeptiert nur .ts/.tsx; scripts/*.mjs zählen weder als Quelldatei noch lösen sie den Rückfall auf VOLL aus ('eine geänderte Quelldatei ohne Knoten'). Impact: Eine Spur meldet grün, weil sie weniger gesehen hat — genau der Fall, den CLAUDE.md ausschliesst. Vorschlag: .mjs/.js unter scripts/ (und bin/) als Quelldatei werten; Auswahl über den direkten Import wie bei .ts, ohne Treffer Rückfall auf VOLL.

Abnahme: Jeder der fünf Fälle (565 und diese vier) wählt nach dem CR die genannten Testdateien.

## Modellzug und Zielumgebung (02.12.2026, Stand 1702)

- Neu: `REQ-auswahl-folgt-ladung` (unter `REQ-testspur-passt-zum-diff`, `satisfy` von `FUNC-plan-code-lane`), `TEST-selection-measured-loads` (`testRefs` auf `tests/test-selection.geladen.test.ts`, die uid aus dem Kopf der Datei), `verify` auf das neue REQ und auf `REQ-selective-code-lane`.
- Geändert: `REQ-selective-code-lane` — Rückfall auf die volle Suite erst, wenn eine geänderte Quelldatei weder Knoten noch gemessenen Leser hat (Entscheidung unten).
- relation von CR-GC-1040 auf beide REQ und `FUNC-plan-code-lane`.
- Zielumgebung: Die Auswahl läuft in der CODE-Spur dieses Repos und im Release 0.42.1. `npm run schlupf:ci` gegen CI-Lauf 46831976617 (enthält die Commits dieses CR): CR-GC-1040 Spur CODE, Auswahl 75 von 356, Schlupf 0. `tests/test-selection.geladen.test.ts` 16 von 16 grün.

## Grenze

Die Messung veraltet, wenn sich nur der Code unter Test ändert (Annahme 2 des Umsetzers). Offen in ITEM-2026-1775.

Fall 565 selbst: `preflight.ts` und die Executor-Tests liegen seit CR-GC-775 nicht mehr in graphcode; belegt am Ersatzfall `focus-set.ts`.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Gilt eine gemessene Ladung als Bindung? Eine geänderte Datei ohne Knoten im Modell, die laut Messung ein Test lädt, wählt diesen Test, statt die volle Suite auszulösen. | Ja | Autor 01.12.: sonst wählt ein Skript unter scripts/ nie seinen eigenen Test. Ändert die Regel aus CR-GC-134, -381, -541 (FAQ testauswahl-nie-leer); ohne Knoten UND ohne Leser bleibt der Volllauf. |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids am Item (`aise dispatch prepare <ITEM> --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
