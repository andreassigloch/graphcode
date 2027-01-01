# CR-GC-1252: Typbindung: Indirekte Aufrufe sichtbar machen, Umwege ohne Nutzer entfernen

**Erstellt:** 2026-12-31
CR-GC-1245 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2026-12-31 nach CR-GC-1245. Fünf CR bringen die 50 Funktionen, die die Typbindung heute nicht prüfen kann, auf null, je einer für eine Ursache. Reihenfolge: Lesewege, indirekte Aufrufe, mehrere Operationen, Methoden, Werkzeuge. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12. Dieser CR hängt von keinem der anderen ab.

## Befund

Gemessen am 2026-12-31 auf `10ec2547` mit `node dist/cli.js typbindung`: Bei sechs Funktionen ist die Aufrufrichtung offen, weil der Aufruf im Code nicht direkt steht.

| Funktion | Aufruf im Code | Folge |
|---|---|---|
| FUNC-own-kuzu-host, FUNC-create-harness | `src/kernel/own-kuzu.ts` öffnet über die übergebene Funktion `oeffneHarness`; einziger Aufrufer ist `src/surface/host.ts:183`, übergeben wird immer `createHarness` | Aufruf unsichtbar, Wirkketten uneinig |
| FUNC-upgrade, FUNC-sync-skills | `src/surface/upgrade.ts:261` ruft `deps.syncSkillsImpl ?? syncSkills`; die Ersatzfunktion setzt nur `tests/upgrade.test.ts` | Aufruf unsichtbar, Anfrage-Fluss fehlt im Modell |
| FUNC-host-socket | reicht Aufrufe nach dem Namen des Werkzeugs an das Register weiter | drei Flüsse des Dashboards (generate, metrics, readiness) ohne gemeinsame Wirkkette mit dem Werkzeug |
| FUNC-service-verbs | `src/surface/service-verbs.ts:61` ruft den Socket über `callHost` | keine gemeinsame Wirkkette mit FUNC-host-socket, Antwort-Fluss fehlt im Modell |

## Ziel

- Wo der Umweg keinen Nutzer hat, ruft der Code direkt.
- Wo der Weg über Socket und Register nötig ist, zeigt eine Wirkkette, wer ruft, und die Antwort hat einen eigenen Fluss mit Vertrag.
- Die sechs Funktionen sind geprüft.

## Umfang

- `ownKuzu` zieht aus dem Kern in die Oberfläche, zu seinem einzigen Aufrufer, und ruft `createHarness` direkt. Der Parameter `oeffneHarness` und der Typ `OpenHarness` entfallen. Die Schichtregel aus CR-GC-476 bleibt erfüllt: Der Kern importiert nichts aus der Oberfläche.
- `syncSkillsImpl` entfällt aus `UpgradeDeps`. `tests/upgrade.test.ts` prüft mit echtem Abgleich in einem temporären Repo.
- Modell: Anfrage-Fluss von FUNC-upgrade an FUNC-sync-skills, Antwort-Fluss vom Socket an FUNC-service-verbs, je mit Vertrag.
- Modell: Socket und Werkzeug stehen in der Wirkkette des Dashboards, FUNC-service-verbs und FUNC-host-socket in der Wirkkette der Dienstverben. Aufgenommen wird nur, was der Code nacheinander durchläuft.
- Abweichende Signaturen werden nach dem Muster von CR-GC-1242 gerichtet.

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Neues Merkmal für die Aufrufrichtung? | nein | FAQ `aufrufrichtung-woher`: Richtung aus dem Code, sonst aus der Wirkkette |
| Umweg behalten und im Generator auflösen? | nein, Umweg entfernen | Beide Ersatzfunktionen haben im Betrieb nur einen Wert |

## Abnahme

- `node dist/cli.js typbindung` meldet keine der sechs Funktionen mehr als „nicht prüfbar“; keine andere kommt neu hinzu.
- `grep -rn "oeffneHarness\|syncSkillsImpl" src tests --include=*.ts` liefert nichts.
- `tests/import-boundaries.test.ts` grün, ohne neuen Eintrag in der Liste der bekannten Schulden.
- Der Aufruf eines Dienstverbs über den Socket eines laufenden Hosts ist durch einen Test belegt, samt Meldung ohne Host.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler, RC-08, RC-09, RC-12 und RC-13 ohne Befund.
- `npm run type-check` grün, ohne neues `@ts-expect-error` und ohne neues `as any`.
- `npm run verify:code` grün.

## Nicht in diesem CR

- CR-GC-1165 (Pfad des Host-Sockets): anderes Thema an derselben Datei.
- Die Werkzeuge selbst, die der Socket ruft: letzter CR dieses Schnitts.

## Im Bau entschieden

- **Entschieden: FUNC-host-socket geht an CR-GC-1253** (Abnahme Punkt 1 ist hier für fünf der sechs erfüllt). Der Socket hat mehrere Eingänge mit verschiedenen Verträgen (weitergeleiteter Aufruf, Register beim Start), und die Richtung der Dashboard-Flüsse ist in der Dashboard-Kette offen. Beides verlangt, Flüsse je Code-Symbol zu gruppieren (Thema von CR-GC-1253) oder die Dashboard-Kette umzuschneiden.
- **Dashboard-Kette unverändert:** Socket und Werkzeuge stehen bereits darin.
- **Ergebnis des Dienstverbs geht im Modell an den Auftraggeber**, nicht an den Einsprung: das Verb gibt es als JSON aus (gedruckt in `src/cli.ts`). Ein Fluss an den Einsprung hätte in der Kette den Dashboard-Eingang zum Auslöser gemacht und die Aufrufrichtung Verb → Socket umgedreht.
- **Vertrag des Dienstverb-Ergebnisses** ist „ein Objekt mit Feldern“; die Felder gehören dem jeweiligen Werkzeug.
- **Antwort am Socket:** der Host prüft die Erfolgsantwort jetzt selbst gegen den Vertrag der Client-Bibliothek; ein Verstoß geht als Fehlerantwort an den Client.
- **Aufrufform geändert:** `syncSkills` und `executeServiceVerb` nehmen ein Anfrage-Objekt. Kein öffentlicher Export des Pakets ist betroffen.
- **`tests/upgrade.test.ts`** gleicht echt ab (nur im temporären Ordner). Ein Fall mit nachgebautem Abgleich war danach doppelt und ist in den Nachbarfall aufgegangen.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2554, Tiefe 1, Wurzeln: `FUNC-host-socket`, `FUNC-service-verbs`, `FUNC-create-harness`, `FUNC-own-kuzu-host`, `FUNC-sync-skills`, `FUNC-upgrade`._

Reichweite: 37 Elemente (FLOW 27, FUNC 10); Blackbox-Rand 22, nicht geoeffnet.

Dateien (realRef, 7):
- src/kernel/own-kuzu.ts
- src/surface/create-harness.ts
- src/surface/host-shim.ts
- src/surface/mcp-server.ts
- src/surface/service-verbs.ts
- src/surface/skill-sync.ts
- src/surface/upgrade.ts

Tests (`graph_tests`, 50):
- tests/cli.scaffold.test.ts
- tests/config-nachziehen.test.ts
- tests/contract.live-event.test.ts
- tests/flow-vertraege.test.ts
- tests/gitignore.test.ts
- tests/harness-handle.test.ts
- tests/host-shim.test.ts
- tests/knowledge-binding.test.ts
- tests/mcp.mutate-answer.test.ts
- tests/metrics.test.ts
- tests/mutate.schema-guard.test.ts
- tests/rc04.erzeuger-parst-loop-projections.test.ts
- tests/rc04.kern-erzeuger-parst.test.ts
- tests/rc04.surface-erzeuger-parst.test.ts
- tests/readiness.erzeuger-parst.test.ts
- tests/schema-parse-at-interface.test.ts
- tests/service-verbs.test.ts
- tests/store-lock.test.ts
- tests/tool-contract.test.ts
- tests/upgrade.test.ts
- tests/vertrag/SCHEMA-cli-command.vertrag.test.ts
- tests/vertrag/SCHEMA-fremdaufruf-schritt.vertrag.test.ts
- tests/vertrag/SCHEMA-fremdaufruf-tiefe.vertrag.test.ts
- tests/vertrag/SCHEMA-geladene-config.vertrag.test.ts
- tests/vertrag/SCHEMA-generate-input.vertrag.test.ts
- tests/vertrag/SCHEMA-generation-step.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-config.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-system-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-system.vertrag.test.ts
- tests/vertrag/SCHEMA-lock-owner.vertrag.test.ts
- tests/vertrag/SCHEMA-mcp-tool-registry.vertrag.test.ts
- tests/vertrag/SCHEMA-metrics-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-metrics-input.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-command.vertrag.test.ts
- tests/vertrag/SCHEMA-own-kuzu-options.vertrag.test.ts
- tests/vertrag/SCHEMA-paketstand.vertrag.test.ts
- tests/vertrag/SCHEMA-policy-nachziehen-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-policy-nachziehen-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-readiness-input.vertrag.test.ts
- tests/vertrag/SCHEMA-readiness-report.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-shim-request.vertrag.test.ts
- tests/vertrag/SCHEMA-skill-sync-result.vertrag.test.ts
- tests/vertrag/SCHEMA-sperrbesitzer.vertrag.test.ts
- tests/vertrag/SCHEMA-update-event.vertrag.test.ts
- tests/vertrag/SCHEMA-upgrade-report.vertrag.test.ts
- tests/werkzeug-register-typ.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
