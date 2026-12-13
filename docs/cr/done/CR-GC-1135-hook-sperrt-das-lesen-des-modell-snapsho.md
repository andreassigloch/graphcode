# CR-GC-1135: Hook sperrt das Lesen des Modell-Snapshots an den Graph-Werkzeugen vorbei

**Erstellt:** 2026-12-13
Auftrag des Autors am 2026-12-13 nach der Auswertung der Sitzungsprotokolle

---

## Befund

Auswertung der 367 Sitzungsprotokolle vom 2026-10-16 bis 2026-12-13: 2.162 Shell-Aufrufe lasen `docs/graph/*.graph.json` mit `node -e`, `python3`, `grep`, `cat` oder `sed`. Das sind rund 6 % der Kosten. Im selben Zeitraum stehen 1.159 Fragen an den Graphen. Die Regel „Ask the graph, don't grep for it" steht in `CLAUDE.md` und `GRAPHCODE.md`; der Text hat das Verhalten nicht geändert.

## Ziel

Ein Agent liest den Modell-Snapshot des eigenen Repos nicht mehr an den Graph-Werkzeugen vorbei. Der Blockgrund nennt das Werkzeug, das die Frage beantwortet.

## Umfang

1. Neuer PreToolUse-Hook `.claude/hooks/deny-snapshot-read.sh`, registriert für `Bash`, `Read` und `Grep`.
2. Der Hook sperrt:
   - `Read` und `Grep` auf `docs/graph/*.graph.json` des eigenen Repos,
   - einen Shell-Befehl, der den Snapshot mit `node -e`, `python3`, `grep`, `rg`, `cat`, `sed`, `awk`, `jq`, `head`, `tail` oder `less` liest.
3. Der Hook lässt durch:
   - `git`-Befehle und Skripte des Repos (`node scripts/…`),
   - einen Stand aus der Historie (`git show <rev>:docs/graph/…`), den der lebende Graph nicht kennt,
   - Snapshots anderer Repos, auf die der Host der Sitzung nicht zeigt,
   - Fixtures außerhalb von `docs/graph/`.

> **Korrektur 2026-12-13:** Der erste Stand sperrte jeden Befehl, der einen Inline-Interpreter und den Snapshot zugleich nannte, auch einen Interpreter auf einer anderen Datei mit `git add` des Snapshots dahinter. Gemessen: ein Fehlalarm beim Commit von CR-GC-1136. Seitdem zählt für den Interpreter nur, was nach Abzug der Abschnitte mit `git`, Dateiwerkzeug oder Repo-Befehl übrig bleibt.
4. `GRAPHCODE.md` (Scaffold) nennt den Hook an der Regel.
5. Modell: ein TEST mit `testRefs` an `REQ-token-efficiency`.

## Abnahme

1. Der Test fährt das echte Hook-Skript mit dem stdin-JSON von Claude Code: je gesperrter Fall Exit 2 mit Werkzeugnamen im Blockgrund, je erlaubter Fall Exit 0 ohne Ausgabe.
2. Der Hook ist in `settings.json` für `Bash|Read|Grep` registriert und geht mit dem Scaffold zum Consumer.
3. Rot gesehen: ohne den Hook-Eintrag schlägt der Registrierungs-Fall fehl.

## Nicht in diesem CR

- Lesen von CR-Texten und Quellcode per Shell.
- Die Hooks zur Testauswahl und zur Kontextgröße (eigene CRs).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Kein neuer REQ: Der TEST `TEST-deny-snapshot-read` hängt an `REQ-token-efficiency`, wie die Tests der beiden älteren Sperr-Hooks an ihren vorhandenen REQ hängen. Grund: Der Hook setzt eine bestehende Anforderung durch und fordert nichts Neues.
- Der Satz in `GRAPHCODE.md` ersetzt den bisherigen Satz „by hand is never the answer". Grund: Die Datei darf laut `tests/vorspann.test.ts` höchstens 6.000 Zeichen tragen, und die FAQ `invariante-durchsetzen` verlangt, die Prosa zu löschen, die der Hook ersetzt.
- `wc`, `ls` und `cp` auf dem Snapshot bleiben erlaubt. Grund: Sie lesen keinen Inhalt aus.
- Die Spur lief zweimal: Der erste Lauf war rot (Textlänge von `GRAPHCODE.md`, fehlende Messung der neuen Testdatei), der zweite grün mit 101 von 429 Testdateien.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 1974, Tiefe 1, Wurzeln: `REQ-token-efficiency`._

Reichweite: 0 Elemente (); Blackbox-Rand 0, nicht geoeffnet.

Dateien (realRef, 0):
- (keine)

Tests (`graph_tests`, 8):
- tests/audit.trail-projection.test.ts
- tests/mcp.compact-serialization.test.ts
- tests/mcp.mutate-violation-grouping.test.ts
- tests/mcp.mutate-violations.test.ts
- tests/mcp.silent-advisories.test.ts
- tests/read-tools.scope.test.ts
- tests/working-set.spezlauf.test.ts
- tests/working-set.test.ts

TEST ohne Bindung (keine testRefs, laeuft in keiner Auswahl): TEST-token-efficiency

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
