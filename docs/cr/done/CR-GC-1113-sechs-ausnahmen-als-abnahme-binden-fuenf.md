# CR-GC-1113: Sechs Ausnahmen als Abnahme binden, fuenf Bindungen am Rumpf pruefen

**Erstellt:** 2026-12-08
CR-GC-1067

---

**Bezug:** CR-GC-1067 (Testdateien je TEST gebunden), CR-SM-468 (Regel RC-14).

## Root Cause

CR-GC-1067 setzte 15 Testdateien auf die Ausnahmeliste `tests/testdateien-ausnahmen.json`. Sechs davon prüfen dauerhaft eine Eigenschaft des Repos: zwei Gleichheitsprüfungen nach abgeschlossenen Umbauten und vier Prüfungen der Ordnung im Repo. Dazu stützten sich fünf Bindungen nur auf Kopf und Titel der Testdatei, nicht auf ihren Rumpf.

## Solution

1. Jede der sechs Dateien bekommt einen TEST mit `verify` auf die REQ, die sie belegt: zuerst eine vorhandene REQ, sonst eine neue nach se:author-req mit Erfüller. Die Ausnahmeliste behält 9 Einträge.
2. Die fünf schwachen Bindungen (`steer-optimum`, `generate.task`, `stagnation`, `mcp.compact-serialization`, `graph-store`) werden am Rumpf geprüft; passt der TEST nicht, wird umgebunden oder der passende TEST angelegt.

## Impact

Modell (testRefs, neue TEST und REQ), Ausnahmeliste. Kein Code. RC-14 bleibt 0.

## Akzeptanz

1. Die Ausnahmeliste hat 9 Einträge; die 6 Dateien sind je an einen TEST mit `verify` auf ihre REQ gebunden.
2. Jede der 5 Bindungen ist am Rumpf belegt (Tabelle im CR).
3. RC-14 = 0, `rules_get_violations` ohne neuen Fehler, volle Suite grün bis auf `tests/distribution.test.ts` (Link-Modus).

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Sind Gleichheitsprüfungen nach Umbauten und Prüfungen der Ordnung im Repo Abnahmen? | Ja: Was eine Eigenschaft des Repos dauerhaft prüft, belegt eine Anforderung. | Entscheidung des Autors am 2026-12-08. |
| Wie werden schwache Bindungen geprüft? | Am Rumpf der Tests, nicht nur am Kopf; passt der TEST nicht, umbinden oder passenden TEST anlegen. | Entscheidung des Autors am 2026-12-08. |

## Im Bau entschieden

Zwei Lese-Agenten haben jede der 11 Dateien ganz gelesen, Rumpf eingeschlossen; je Datei sind die geprüften Zeilen im Bericht belegt. Keine vorhandene REQ deckte eine der 6 Ausnahmen; die Suche nach „keine parallelen Pfade“, Ablage, Lock, Testumgebung und Vorschlags-Reihenfolge fand nur benachbarte REQ (`REQ-suggest-vorschlag-gate-fest`, `REQ-umbau-haelt-vorhersage`, `REQ-buildable-standalone`, `REQ-self-contained-dist`), die die geprüfte Eigenschaft nicht nennen.

### Sechs Ausnahmen → TEST mit `verify`

| Datei | vorher | nachher | verify-Ziel (Erfüller) |
|---|---|---|---|
| `steuerwert.gleich-nach-r6-entfernung` | Ausnahme | `TEST-suggest-gleiche-vorschlaege` | neu `REQ-suggest-reproduzierbar` (`FUNC-graph-suggest`) |
| `suggest.gleiche-vorschlaege` | Ausnahme | `TEST-suggest-gleiche-vorschlaege` | dieselbe REQ; beide Dateien prüfen dieselbe Eigenschaft von graph_suggest |
| `claude-md-cr-knoten` | Ausnahme | `TEST-claude-md-cr-knoten` | neu `REQ-cr-status-ein-ort` (`SYS-graphcode`) |
| `cr-done-kein-open-kopf` | Ausnahme | `TEST-cr-done-kein-open-kopf` | `REQ-cr-status-ein-ort` |
| `lockfile-sync` | Ausnahme | `TEST-lockfile-sync` | neu `REQ-lockfile-gleich-package` (`SYS-graphcode`) |
| `git-env-isolation` | Ausnahme | `TEST-git-env-isolation` | neu `REQ-testlauf-schreibt-nicht-ins-repo` (`SYS-graphcode`) |

Die drei Repo-Eigenschaften sind nicht-funktional; ihr Erfüller ist `SYS-graphcode`, weil kein Modul sie allein trägt (RD-06: ein Erfüller).

### Fünf Bindungen am Rumpf geprüft

| Datei | vorher | Urteil am Rumpf | nachher |
|---|---|---|---|
| `steer-optimum` | `TEST-loop-convergence-monitor` | passt nicht: die REQ verlangt eine Meldung außerhalb des Kreislaufs aus dem Rundenprotokoll; der Rumpf prüft das Fertig-Kriterium `lokalesOptimum`/`stepWithMemory` im Kreislauf, Rückschritt kommt nicht vor | neu `TEST-steer-optimum-done` → neu `REQ-steer-local-optimum` (`FUNC-generation-step`) |
| `generate.task` | `TEST-generation-statemachine` | passt nicht: der Rumpf prüft Task-Wahl, Skill im Prompt und das Bleiben im Task, nicht die Invariante `done = (focusKey == null)` | neu `TEST-generation-task-mode` → neu `REQ-generation-task-mode` (`FUNC-generation-step`) |
| `stagnation` | `TEST-generation-statemachine` | passt nicht: der Rumpf prüft das Gedächtnis der Sitzung (Zurückstellen, `peek`, `stalled`) | neu `TEST-focus-memory-abbruchregel` → `REQ-monotone-convergence` („ein Fund-Set wird höchstens einmal erneut aufgerufen“) |
| `mcp.compact-serialization` | `TEST-mutate-violations` | passt nicht: der Rumpf prüft die Serialisierung jedes Werkzeug-Ergebnisses und des Exports, nicht die Zusammenfassung von graph_mutate | neu `TEST-compact-serialization` → `REQ-token-efficiency` |
| `graph-store` | `TEST-mutate-gate` | passt: Z. 63–78 prüfen das atomare Blocken ohne Teilpersistenz (`REQ-post-apply-gate`); ein Drittel der Datei (Quelltextscan der Schreibaufrufe) gehört sachlich zu `REQ-ein-schreibweg` | unverändert |

`TEST-loop-convergence-monitor` trägt danach keine Datei mehr. R-19 an diesem TEST und FM-03 an `REQ-risk-loop-degradation` sind damit wieder sichtbar; das ist der Stand vor CR-GC-1067 und der wahre Stand: Kein Test prüft die Meldung von Pendeln, Plateau und Rückschritt.

### Offen, nicht entschieden

- `tests/stagnation.test.ts` Z. 147–165 erwartet den Zustand `stalled` mit `done = false` und `focusKey = null`. `REQ-done-iff-no-focus` verbietet das („Kein Zustand darf ‚nichts zu tun‘ und ‚nicht fertig‘ zugleich sagen“). Das ist ein Widerspruch zwischen Modell und Code; er geht an den Autor. Der neue TEST nennt ihn in seiner Beschreibung.
- `tests/sichten-nicht-in-git.test.ts` bleibt auf der Ausnahmeliste (Vorgabe: 9 Einträge), begründet sich aber ebenfalls mit „Ordnung des Repos“.

---

### Folgen am Modell, im Bau behoben

- Eine leere Liste `testRefs []` an `TEST-loop-convergence-monitor` gilt als ungültige Bindung (`tests/mcp.tests-operational.test.ts` rot). Die Bindung steht jetzt auf `null`, also ungebunden; R-19 meldet den TEST.
- Die drei neuen nicht-funktionalen REQ und `REQ-importe-nur-abwaerts` aus CR-GC-1067 hatten keine Ebene in der RTM (`tests/views.auditor.test.ts`: 4 REQ ohne Anker, erlaubt 1). Ebene entsteht über `compose` von SYS oder UC (FAQ `req-mod-verbindung`); `SYS-graphcode -compose->` hängt jetzt an allen vier.

## Testlauf

Volle Suite am 2026-12-08 auf Commit fd20073d: 9709 Tests bestanden, 2 rot. `tests/distribution.test.ts` ist im Link-Modus erwartet rot (contracts aus der Registry kennt RC-14 noch nicht, siehe CR-GC-1067). `tests/perf.advisory-roundtrip.spike.test.ts` maß unter der Last des vollen Laufs den Wachstumsfaktor 3,10 (Schranke < 3); einzeln gefahren liegt er bei 2,69 und ist grün. Der CR ändert keinen Code. RC-14 = 0 am laufenden Host und am Snapshot; `rules_get_violations` ohne Fehler.

## Umfang laut `graph_impact`

Der CR löscht kein Element; er ersetzt nur `testRefs`-Einträge an drei TEST (`TEST-generation-statemachine`, `TEST-mutate-violations`, `TEST-loop-convergence-monitor`). Jede abgegebene Datei ist im selben Batch an einen neuen TEST gebunden. Modellzug: 6 neue REQ, 9 neue TEST, `relation` von CR-GC-1113 auf die 6 REQ. Dateien: `tests/testdateien-ausnahmen.json`, `docs/graph/graphcode.graph.json`, dieser CR-Text.
