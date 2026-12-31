# CR-GC-1245: Typbindung: Zugang zur Harness als Vertrag, Altlast-Liste abschaffen

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2026-12-31 nach CR-GC-1221. Fünf CR räumen `tests/typbindung/altlast.json` leer, je einer für eine Ursache. Reihenfolge: Gegenstand, Kernel, Projektionen, Verben, Harness. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12. Dieser CR kommt zuletzt, weil er die Liste selbst abschafft.

## Befund

Gemessen am 2026-12-31 auf `850e4c4a`: Altlast-Liste geleert, `node dist/cli.js typbindung`, `npm run type-check`. Ergebnis: 37 Typfehler, 5 weitere Einträge sind nicht prüfbar, ihre Markierung wirkt nicht.

Sechs Funktionen bauen oder nehmen ein lebendes Objekt. Vertrag und Code meinen dabei Verschiedenes.

| Funktion | Vertrag | Code |
|---|---|---|
| FUNC-harness | nicht prüfbar: Richtung von FLOW-rule-findings offen | Konstruktor mit vier Argumenten |
| FUNC-hook-system | nimmt ein Änderungskommando | Konstruktor nimmt die Konfiguration (Zeitgrenze) |
| FUNC-session-shutdown | nimmt die Harness | Konstruktor nimmt die Auslöser |
| FUNC-bind-tools | nimmt den Zugang zur Harness (SCHEMA-harness-handle) | verlangt die Klasse `GraphCodeHarness` |
| FUNC-eingebetteter-server | nimmt den Zugang, gibt die Werkzeugliste | verlangt die Klasse, gibt den MCP-Server |
| FUNC-messaufbau | gibt den Messstempel | gibt den ganzen Aufbau, der den Stempel enthält |

`new GraphCodeHarness(` steht einmal in `src` und 157-mal in 133 Testdateien.

## Ziel

Wer die Harness benutzt, verlangt nur den Zugang, den der Vertrag beschreibt, nicht die Klasse. Jeder Konstruktor nimmt eine Anfrage als ein Objekt. Die Altlast-Liste ist leer und abgeschafft: Jede neue Abweichung ist sofort ein Typfehler.

## Umfang

- Code: `bindToolsToHarness` und `buildMcpServer` nehmen den Typ aus SCHEMA-harness-handle. Der Konstruktor der Harness nimmt ein Objekt; die Aufrufe in den Tests stellt ein Skript um. Die alte Form entfällt.
- Modell: Anfrage von FUNC-hook-system (Konfiguration) und FUNC-session-shutdown (Auslöser), Antwort von FUNC-eingebetteter-server und FUNC-messaufbau, Richtung an FUNC-harness. Was heute als Konstruktoranfrage eingetragen ist, aber ein späterer Methodenaufruf ist, wird ein eigener Aufruf.
- `GraphCodeHarness`, `HookSystem`, `bindToolsToHarness`, `buildMcpServer` und `openMeasured` sind Exporte von `src/index.ts`: Namen und Pfade bleiben. Der neue Konstruktor gehört als inkompatible Änderung in den Changelog. Außerhalb ruft ihn `rig/moneyflow-struktur/driver.mjs` in graphanalyze auf; dort nachziehen.
- `openMeasured` behält Name, Aufruf und Rückgabe (viele Nutzer in graphanalyze). Hier folgt der Vertrag dem Code.
- Zum Schluss entfallen `tests/typbindung/altlast.json`, das Lesen der Liste im Verb `typbindung`, das Feld `altlast` in `TypbindungEingabeSchema`, die Klasse `altlast` im Befund und die Markierung `@ts-expect-error`.

## Abnahme

- Die Einträge dieses CR stehen nicht mehr in `tests/typbindung/altlast.json`; `node dist/cli.js typbindung` meldet jede dieser Funktionen als gebunden, keine als nicht prüfbar.
- `npm run type-check` ohne Fehler, ohne neues `@ts-expect-error`, `as any` oder `as unknown` an diesen Funktionen.
- Rot-Probe: Ein Feld in einem der geänderten Verträge umbenennen, der Typprüfer meldet die Bindung; danach zurück.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler, RC-08, RC-09, RC-12 und RC-13 bleiben bei 0.
- `npm run verify:code` grün.
- `altlast` kommt in `src` und `tests/typbindung` nicht mehr vor; `typbindung` meldet keine Altlast mehr.
- Der Lauf der vollen Suite in der CI ist grün (133 Testdateien ändern sich).

## Nicht in diesem CR

- Die Verdrahtung in `createHarness` und die Sperre des Stores ändern.
- Umlagern von Funktionen zwischen Funktionsblöcken (ITEM-2026-2130, eigener Schritt).
- Neue Regeln oder Elementtypen, Veröffentlichung.
- Die 34 Funktionen, die der Generator als nicht prüfbar meldet und die nicht auf der Liste stehen (17 Richtung offen, 10 nicht exportiert, 6 mehrere Operationen, 1 SCHEMA ohne realRef). Sie sind nicht rot, sondern ungeprüft; das ist ein eigenes Thema.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Der Zugang ist ein geschlossenes Objekt mit benannten Funktionen.** Ein offenes Objekt verlangt vom Gegenüber beliebige Zusatzfelder; keine Klasse passt darauf. Das gilt auch für den Eingabeprüfer im Werkzeugregister.
- **Wer hinter dem Zugang die echte Harness oder das echte Hook-System braucht, prüft das beim Eintritt** und bricht sonst mit klarer Meldung ab. Der Typ verlangt nur den Zugang.
- **Die pre-commit-Stufe ist eine eigene Funktion (FUNC-precommit-hooks).** Das Änderungskommando war als Bauanfrage des Hook-Systems eingetragen, ist aber ein späterer Aufruf. Sie erfüllt jetzt REQ-precommit-timeout.
- **Das Sitzungsende gibt seinen Griff als Antwort zurück** (SCHEMA-session-lifecycle): Abräumschritt anmelden, Auslöser binden, beenden.
- **SCHEMA-messung-stempel und sein Fluss entfallen.** Die Funktion gibt genau eines zurück, den Messaufbau, und der enthält den Stempel. Der Vertragstest des Messaufbaus prüft ihn mit.
- **SCHEMA-hook-result ist die Liste** der Ergebnisse, je Hook eines; so gibt der Code sie zurück.
- **Rot-Probe:** Feld `installTriggers` im Griff des Sitzungsendes umbenannt, der Typprüfer meldet die Bindung von FUNC-session-shutdown (TS2419); zurückgenommen.

**Inkompatible Änderungen für Nutzer des Pakets** (es gibt keinen Changelog, deshalb hier und in der Commit-Nachricht):

- `new GraphCodeHarness({ config, storage, … })` statt mehrerer Argumente.
- `new HookSystem({ preCommitTimeout })`; der Typ-Export `HookSystemConfig` entfällt.
- `HookSystem.runPreCommitHooks(…)` wird zur Funktion `runPreCommitHooks({ hooks, commands })`.

In graphanalyze steht der Konstruktor nur in einem Kommentar von `rig/moneyflow-struktur/driver.mjs`; dort war nichts umzustellen.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2500, Tiefe 1, Wurzeln: `FUNC-harness`, `FUNC-hook-system`, `FUNC-session-shutdown`, `FUNC-bind-tools`, `FUNC-eingebetteter-server`, `FUNC-messaufbau`._

Reichweite: 45 Elemente (FLOW 35, FUNC 10); Blackbox-Rand 25, nicht geoeffnet.

Dateien (realRef, 8):
- src/kernel/harness.ts
- src/kernel/hooks.ts
- src/kernel/own-kuzu.ts
- src/projections/sicht-ablage.ts
- src/surface/mcp-server.ts
- src/surface/mcp-tools.ts
- src/surface/measured.ts
- src/surface/session-lifecycle.ts

Tests (`graph_tests`, 45):
- tests/config.test.ts
- tests/contracts.kernel.test.ts
- tests/contracts.surface.test.ts
- tests/flow-vertraege.test.ts
- tests/harness-handle.test.ts
- tests/hooks.extension-points.test.ts
- tests/host-ende-sichtbar.test.ts
- tests/mcp.agent-agnostic.test.ts
- tests/mcp.help.test.ts
- tests/mcp.readiness.test.ts
- tests/mcp.stdio-server.test.ts
- tests/mutate.formate-ops.test.ts
- tests/mutate.schema-guard.test.ts
- tests/no-default-policy-when-judging.test.ts
- tests/policy-herkunft.test.ts
- tests/repo-lifecycle.integration.test.ts
- tests/rig-measured.test.ts
- tests/session-lifecycle.test.ts
- tests/store-lock.test.ts
- tests/tool-context.test.ts
- tests/tool-contract.test.ts
- tests/tool-description-params.test.ts
- tests/vertrag/SCHEMA-aufruf-ohne-daten.vertrag.test.ts
- tests/vertrag/SCHEMA-batch-for-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-batch-for-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-config.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-result.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-system.vertrag.test.ts
- tests/vertrag/SCHEMA-lock-owner.vertrag.test.ts
- tests/vertrag/SCHEMA-mcp-tool-registry.vertrag.test.ts
- tests/vertrag/SCHEMA-mcp-tool.vertrag.test.ts
- tests/vertrag/SCHEMA-messaufbau-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-messung-stempel.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-command.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-input.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-result.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-violation.vertrag.test.ts
- tests/vertrag/SCHEMA-sitzungsende.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-tool-context.vertrag.test.ts
- tests/werkzeug-eingang-geparst.test.ts
- tests/werkzeug-register-typ.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
