# CR-GC-1047: Volllauf je CR streichen; CI und Publish bleiben Riegel; Schlupf aus CI-Laeufen messen

**Erstellt:** 2026-12-01
**Item:** bok/items/ITEM-2026-1794.json (Lane: code)

---

## Root Cause, Solution, Impact

- **Root cause:** Der Volllauf je CR (CR-GC-718) läuft seit 30.09. auf Probe. 182 CODE-Messzeilen, seit 15.11. 9 von 75 mit Schlupf (12 %). Kein Schlupf war ein Produktfehler, den CI nicht auch gefunden hätte. CI fährt die volle Suite bei jedem Push (rund 16 min). Die Schwelle „10 in Folge" erreicht man bei 12 % nur mit rund 28 % Wahrscheinlichkeit; die Folge von 34 (19.–26.11.) blieb ohne Wirkung.
- **Solution:**
  1. Der Volllauf je CR entfällt. `scripts/verify-full.mjs` und das npm-Skript `verify:full` werden gelöscht (kein paralleler Pfad); CI auf master und der Release-Zug vor dem Publish bleiben der Riegel.
  2. Schlupf wird aus CI gemessen: CI lädt den vitest-JSON-Bericht je Hälfte als Artefakt hoch. Ein Skript liest für die CI-Läufe auf master die Berichte (`gh run download`), nimmt die CR-Kennungen aus allen Commits seit dem vorigen CI-Lauf mit Ergebnis (`basisVon`; ein Push trägt oft mehrere CRs), berechnet die Auswahl mit denselben Funktionen wie `verify:code` (`planCodeLane`, `selectForChange`) und schreibt je CR eine Zeile nach `docs/messung/testauswahl.jsonl`. Jede Zeile nennt ihre Herkunft (CI-Lauf-ID).
  3. Reine Funktionen in `src/projections/test-schlupf.ts`, die danach keinen Leser haben, werden gelöscht (`crIdsAus` aus CR-GC-1046 gehört dazu, wenn das CI-Skript sie nicht braucht).
  4. CLAUDE.md (Test discipline, Tabelle der Spuren), `docs/messung/kennzahlen.md` und `scripts/messung.mjs` (Größe 9 liest `dauer`) nachziehen; FAQ `welche-tests-fahren` in aise-bok nachziehen (Koordinator).
- **Impact:** Ein CR-Abschluss kostet lokal `verify:code` (Median 60 % eines Volllaufs) statt `verify:code` plus Volllauf. Die Messung des Schlupfs bleibt erhalten, aus CI statt lokal.

## Schnitt (01.12.2026)

Dateigrenze 10: CR-GC-1047 trägt den Code (verify-full.mjs löschen, package.json, ci.yml, scripts/schlupf-aus-ci.mjs, test-schlupf.ts, test-schlupf.test.ts, Fixture, Vertragstest SCHEMA-schlupf-zeile, messung.mjs, aenderungsmeldung.test.ts). Text in CLAUDE.md, kennzahlen.md und im Spike-Test geht an CR-GC-1049.

## Akzeptanz

- [x] `grep` findet `verify:full` und `verify-full` nur noch in CR-/Archiv-Prosa, `testauswahl.jsonl`, den Sichten der CR-Knoten und datierten Testkommentaren (CR-GC-918, „bis CR-GC-1047“). Sechs Modelltexte (FCHAIN-verify-lane, FUNC-aenderung-melden, FUNC-lauf-urteil, REQ-lane-red-without-report, REQ-lane-reports-change, MOD-dev-scripts) nachgezogen; `model-test-set.json` mit `--alle` neu gemessen.
- [x] CI lädt den Bericht je Hälfte hoch; das Skript schreibt für einen echten CI-Lauf auf master je CR eine Zeile, die `SchlupfZeileSchema` parst. Geprüft am 02.12.2026 mit Lauf 46831976617 (rot, Push von 35 Commits): `vitest-1` 127 kB und `vitest-2` 148 kB auch bei roter Suite, Pfadschnitt ab `/tests/` trifft (rot = `tests/verify-model.completeness.test.ts`, Auswahl je CR berechnet), beide Hälften zusammen 356 Dateien. Die erste Fassung schrieb nur eine Zeile (CR der letzten Commit-Nachricht); mit `basisVon` zehn Zeilen, CR-GC-1040 bis CR-GC-1049. Lauf 46833822050: eine Zeile, CR-GC-1049.
- [x] `tests/test-schlupf.test.ts` mit `tests/fixtures/ci-bericht-vitest.json` (echter lokaler vitest-Bericht, Pfade auf den CI-Rechner umgeschrieben): roter Test außerhalb der Auswahl ist Schlupf, innerhalb keiner, zwei Hälften werden zusammengelegt; rot gesehen.
- [x] `npm run messung` läuft weiter; Größe 6 nennt die Folge ohne Schwelle.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Bleibt der Volllauf je CR vor dem Abschluss? | Nein. CI auf master und der Publish-Lauf sind der Riegel | Autor 01.12.2026 nach Auswertung von testauswahl.jsonl (s. Root cause) |
| Ruft die Messung aus CI `graph_test_ingest`? | Nein; sie schreibt nur `testauswahl.jsonl`. Ergebnisse ins Modell meldet weiter `verify:code` | Der CI-Bericht liegt nicht beim Store; das Modell schreibt nur der Koordinator |
| Bleibt `SCHLUPF_SCHWELLE`? | Nein, gestrichen; Größe 6 in `messung.mjs` nennt die Folge ohne Schwelle | Folgt aus „Volllauf je CR gestrichen": die Schwelle entscheidet nichts mehr |
| Wird Schlupf weiter gemessen? | Ja, aus den CI-Läufen, eine Zeile je CR | Autor 01.12.2026; ohne Messung entscheidet nichts mehr über die Auswahl |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.

## Modellzug (01.12.2026, Stand 1695)

Gelöscht: FUNC-verify-lane-full, FCHAIN-verify-lane-full, FLOW-lane-output-full, FLOW-test-run-report-full, REQ-full-run-on-probation, REQ-volllauf-nennt-folge, REQ-volllauf-schreibt-schlupf. Neu: FUNC-schlupf-aus-ci (`scripts/schlupf-aus-ci.mjs#zeilenAusLauf`), FCHAIN-schlupf-aus-ci, FLOW-schlupf-ci-ausgabe, REQ-schlupf-aus-ci (Gegenmaßnahme zu REQ-risk-selection-misses-red-test) mit REQ-schlupf-ci-zeile und REQ-schlupf-gegen-auswahl, verifiziert von TEST-test-schlupf. Vier FLOW-Texte nennen schlupf:ci statt verify:full.
