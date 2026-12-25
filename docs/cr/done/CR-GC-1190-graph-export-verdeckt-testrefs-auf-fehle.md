# CR-GC-1190: graph_export verdeckt testRefs auf fehlende Dateien mit it.todo-Platzhaltern statt sie als Befund zu melden; passed auf nie gelaufener Datei bleibt unbemerkt (immo-infra: 56 TEST, CR-INF-384)

**Erstellt:** 2026-12-25
**Item:** bok/items/ITEM-2026-2088.json

---

## Befund

`graph_export` legt für jeden gebundenen testRef, dessen Datei fehlt, einen Platzhalter mit `it.todo` an
(`renderTestStubs`, src/projections/exporter.ts:270-306, geschrieben in src/projections/export.ts:286; CR-GC-205
Punkt 4, CR-GC-338). Absicht war: kein Phantompfad, graph_tests findet eine echte Datei. Folge: Eine Bindung auf eine
nie geschriebene Datei wird nirgends gemeldet. Der Platzhalter bleibt unversioniert liegen, die Suite bleibt grün,
und ein von Hand gesetztes `result: passed` auf dem testRef bleibt stehen.

Gemessen in immo-infra am 25.12.2026 (CR-INF-384, ITEM-2026-2087): 56 TEST-Knoten binden 57 Dateien, die in keinem
Commit je vorkamen; 56 Einträge tragen `passed`; 52 REQ und 6 SCHEMA gelten dadurch als verifiziert. Entdeckt erst,
als ein Arbeitsordner abgebaut werden sollte und `git status` 57 unversionierte Testdateien zeigte.

Die Ingest-Seite ist behoben (src/projections/verification-report.ts:259: nur `todo`/`skipped` → `skipped`, nicht
`passed`; vgl. ITEM-2026-685). Offen ist die Seite des Modells: Ein testRef ohne Datei und ein `passed` ohne Lauf.

## Ziel

Eine Bindung auf eine fehlende Datei ist ein Befund je TEST-Knoten (FAQ befund-je-element, nicht-gemessen-sichtbar,
kein-stiller-default), kein stiller Platzhalter. Zu entscheiden im CR (Umfang aus dem Modell, se-umbau):
- ob `renderTestStubs` entfällt oder nur noch auf ausdrücklichen Auftrag schreibt (z. B. im Bau eines CR);
- welche Regel den testRef ohne Datei meldet (bestehende Bindungsregel R-19/R-20/RC-14 erweitern oder neue, Ontologie
  in contracts: se-grammar-review);
- dass ein `passed` auf einer Datei, die nicht existiert oder nur `it.todo` enthält, als Fehler gemeldet wird.
Das Gegenstück für SCHEMA (`renderSchemaStubs`, BOK-CR-026 §6b) mit prüfen; gleiche Frage, eigener Befund.

## Entwurf und Schnitt

Belege und Schnitt im Entwurf (gelesen, nichts geschrieben); Kette CR-SM-539 → CR-GC-1190 → CR-GC-1194. Gegenprobe: graphcode und sigloch-modules haben 0 Altbestand an Bindungen auf fehlende/todo-only Dateien.

## Abnahme

1. Test: Modell mit einem TEST, dessen testRef auf eine fehlende Datei zeigt. `graph_export` legt keine Datei an
   (oder nur auf ausdrücklichen Auftrag), `rules_get_violations` nennt den Knoten mit Pfad. Rot gesehen auf master.
2. Test: testRef mit `result: passed` auf einer fehlenden bzw. nur-`it.todo`-Datei ergibt einen Befund.
3. Bestehende Repos: Der Befund erscheint in immo-infra für die 56 Knoten von CR-INF-384 (Gegenprobe am Snapshot).
4. Leitlinie/FAQ: CR-GC-205 Punkt 4 als überholt benannt, FAQ export-weg bzw. testref-binden im aise-bok-Chat nachziehen.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Platzhalter beim Export | `renderTestStubs`/`renderSchemaStubs` entfallen ganz (exporter.ts:288/:339, export.ts:286-294). Die 4 Tests, die das Stub-Verhalten festhalten, werden angepasst (export.testref-materialize, export.realref-materialize, security.path-containment:96, vertrag/SCHEMA-export-answer). | Autor 25.12.: ein Stub verdeckt die fehlende Datei; die 4 Tests prüfen genau das aufgehobene Verhalten. |
| Gebundene fehlende Datei in der Testauswahl | graph_tests (report.ts:429-439) und verify:code nennen sie in `unresolved` mit Grund und nehmen sie nicht in den Befehl. | vitest lässt eine fehlende Datei still weg. |
| Binden vor der Datei | Skills se-test.md:52 und se/constraints.md:103/:138 umschreiben: testRefs erst binden, wenn die Datei existiert. | Autor 25.12.: Datei existiert vor Bindung. |
| Neuer testRef auf fehlende Datei | Gate lehnt ab (Delta, existsSync, kein Parsen); alte Bindungen bleiben; ohne repoRoot „nicht geprüft" sichtbar. → CR-GC-1194 | Altbestand lassen, Zuwachs verhindern. |
| Ergebnisfelder von Hand | graph_mutate lehnt result/ranAt/evidence ab; nur graph_test_ingest schreibt sie; ingest `results` prüft Datei und lebende Fälle. → CR-GC-1194 | testergebnis-nur-aus-lauf. |
| Ort der Regel und Reihenfolge | Regel im Katalog in contracts (CR-SM-539, warning „passed auf fehlender/todo-only-Datei", FileFacts-Feld für lebende Fälle) → CR-GC-1190 → CR-GC-1194. | kein-eigener-regelsatz; FAQ export-weg, testref-binden, testergebnis-nur-aus-lauf im aise-bok-Chat nachziehen. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Modell der Stubs:** Es gibt weder eine FUNC noch ein SCHEMA noch einen FLOW fuer `renderTestStubs`/`renderSchemaStubs` (Suche nach Name, Beschreibung und realRef). Zu entfernen waren deshalb nur Beschreibungen: `SCHEMA-export-answer` und `FLOW-export-answer` (kein `stubs` mehr), `REQ-testref-materialized` (neu: der Export legt keine Datei an; uid bleibt, Name und Satz geaendert), `TEST-testref-materialize` und `TEST-realref-materialize`. Die uid bleibt, weil Verlauf und CR-Relationen (CR-GC-205, CR-GC-1115) an ihr haengen.
- **Zwei Anforderungen statt einer fuer die Testauswahl:** `REQ-graph-tests-fehlende-datei` (FUNC-deduce-tests) und `REQ-verify-code-fehlende-datei` (FUNC-plan-code-lane). Ein Erfueller je Anforderung und eine Testdatei je Anforderung (R-29), darum zwei Testdateien, `tests/test-auswahl.graph-tests-fehlende-datei.test.ts` und `tests/test-auswahl.verify-code-fehlende-datei.test.ts`.
- **Teilweise fehlende Bindung:** Traegt ein TEST mehrere Dateien und fehlt nur eine, laufen die vorhandenen weiter; der TEST steht zusaetzlich unter `unresolved` mit den fehlenden Pfaden. Fehlen alle, steht er nur unter `unresolved` und zaehlt nicht unter `tests`/`resolved`.
- **Bindung mit Werkzeug `manuell`:** wird nicht auf Existenz geprueft (Testbeschreibung von Hand, kein vitest-Lauf; unveraendert CR-GC-964). Offen bleibt, ob eine fehlende Beschreibungsdatei eigens zu melden ist.
- **Grund in verify:code:** `SCHEMA-code-lane-plan` bleibt unveraendert (`unresolvedTests` ist eine uid-Liste). Der Grund mit Pfad steht in `lines` des Berichts und im neuen Feld `fehlend` der `Selection` (nur Typ, kein Vertrag). `AuditContext` traegt dazu `dateiVorhanden`, aus `buildContext` per `existsSync` gefuellt.
- **Weitere Skill-Stellen:** neben den genannten (se-test, se/constraints) sagten `se-test-ui.md` („even a failing stub"), `se-umbau.md` („Stubs fuer jede TEST-Bindung") und `CLAUDE.md` des Repos (Export materialisiert Stubs) dasselbe und widersprachen sonst dem neuen Verhalten; mit angepasst, Versionen erhoeht (se-test 5, se-test-ui 3, se-umbau 8, se/constraints 9). Quelle der ausgelieferten Skills ist `.claude/commands/` dieses Repos (`shippedSkillFiles`), `.opencode` gibt es hier nicht.
- **Altbestand-Tests mit erfundenen Dateinamen:** Fuenf Tests banden in einem tmp-Repo eine Datei, die es dort nie gab, und erwarteten sie im Befehl (`mcp.tests-deduction`, `test-von-hand`, `attributvertraege`, Paritaet in `test-selection.audit`); sie legen die Datei jetzt an. Drei Tests bauen einen `AuditContext` von Hand (`test-selection.audit` lokal, `test-selection.geladen`, `aenderungsmeldung`) und setzen das neue Pflichtfeld `dateiVorhanden: () => true`. Das Feld ist Pflicht, nicht optional: ein fehlendes Feld wuerde die Pruefung still auslassen. Sonst nichts am Altbestand.
- **Werkzeugbeschreibungen:** die Beschreibungen von `graph_export` und `graph_tests` sind so gekuerzt, dass die Nutzlast von tools/list (Ratsche, 24300 Bytes) nicht waechst.
- **Nicht in diesem CR:** Gate-Sperre, Sperre der Ergebnisfelder, ingest-Pruefung (CR-GC-1194), contracts (CR-SM-539).

## Offen beim Schließen

- Abnahme 3 (Gegenprobe am immo-infra-Snapshot, 56 Knoten von CR-INF-384): nicht gefahren. immo-infra sieht RC-15 erst mit dem contracts-Release aus CR-SM-539. → CR-GC-1194 (Punkt 4).
- Abnahme 4 (CR-GC-205 Punkt 4 in der Leitlinie als überholt benennen; FAQ export-weg, testref-binden, testergebnis-nur-aus-lauf im aise-bok-Chat nachziehen): nicht getan. → CR-GC-1194 (Punkt 5).
- 3 rote Fälle in tests/evaluation.rule-catalog.test.ts: die Katalogzahlen sind mit RC-15 aus CR-SM-539 veraltet (über den Link sichtbar), nicht durch diesen CR. → CR-GC-1196 (Autor 25.12.).
- Rücklauf der Spur: 6 Testdateien ohne TEST-Knoten. Nicht untersucht, nicht aus diesem CR.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
