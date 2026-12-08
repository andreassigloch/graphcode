# CR-GC-1067: Jede Testdatei gehört einem TEST — die 64 ungebundenen Dateien binden

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-877.json (Lane: code). **Gruppe:** mit CR-SM-468 (Regelvorschlag in contracts).

## Root Cause

64 von 363 Dateien `*.test.ts` unter `tests/` bindet kein TEST-Knoten über `testRefs` (gezählt 2026-12-03; 12.10.: 52,
02.12.: 63). Ihr Ergebnis kommt nie ins Modell, `graph_tests` wählt sie nie aus, und keine Regel meldet das: R-19 prüft
TEST → Datei, R-29 nur, dass eine Datei höchstens einem TEST gehört.

## Solution

1. Der Umsetzer listet die ungebundenen Dateien (Skript-Ausgabe im Bericht) und ordnet jede einem bestehenden TEST zu,
   dessen Abnahme sie prüft. Passt keiner, schlägt er einen neuen TEST mit `verify` auf die geprüfte REQ vor. Eine Datei,
   die keine Abnahme prüft (Hilfe, Spike, Messung), nennt er mit Grund.
2. Der Koordinator schreibt die `testRefs` und neuen TEST über `graph_mutate` (`skill: "se-bau"`), nach se:author-req für
   neue TEST.
3. Ausnahmen, die keine Abnahme sind, kommen in eine Liste, die die Regel aus CR-SM-468 liest; ihr Ort folgt aus CR-SM-468.

## Impact

Modell (testRefs, eventuell neue TEST), eine Ausnahmeliste. Kein Code. Testauswahl über `graph_tests` wird vollständiger.

## Akzeptanz

1. Jede Datei `tests/**/*.test.ts` ist an einen TEST gebunden oder steht mit Grund in der Ausnahmeliste (Zählung im Bericht).
2. R-29 meldet keinen neuen Befund.
3. Volle Suite grün.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Was geschieht mit Testdateien ohne TEST? | Einmal binden; dazu ein Regelvorschlag an contracts „Testdatei ohne TEST“ als Warnung (CR-SM-468). | Entscheidung des Autors am 2026-12-03 (Cluster D, ITEM-2026-877). |

## Im Bau entschieden

| Frage | Festlegung | Begründung |
|---|---|---|
| Wo wird der Extraktor gebaut? | Unter diesem CR, kein eigener CR. | Mit dem Extraktor trägt der CR 8 Dateien; das Dateilimit verlangt keinen Schnitt. |
| Was liefert der Extraktor? | `extractTestFiles` in `src/kernel/conformance.ts`: jede Datei unter `tests/` und unter den Quellwurzeln, deren Name auf das vorhandene Muster `TEST_FILE` passt (`.test.`/`.spec.`), sortiert. `readTestFileExemptions` liest `tests/testdateien-ausnahmen.json` mit `TestFileExemptionsSchema` aus contracts; eine ungültige Datei bricht mit Pfad und Grund ab. | Ein Muster für Importkanten und Testdateien; kein stiller Fallback (FAQ `kein-stiller-default`). |
| Gezählt | 383 Dateien `tests/**/*.test.ts` (2026-12-08; der CR nannte 363 und 64 am 2026-12-03). Ungebunden vor dem Bau: 74. | Skript über den Snapshot `docs/graph/graphcode.graph.json`. |
| Gebunden an bestehende TEST | 36 Dateien an 23 TEST. | Je Datei Kopf, `describe`-Titel und die Abnahme des TEST samt `verify`-REQ gelesen (vier Lese-Agenten, Gegenprobe durch den Koordinator). |
| Gebunden an neue TEST | 23 Dateien an 19 neue TEST; 17 neue REQ mit Erfüller, 2 TEST prüfen bestehende Ziele (`REQ-import-sysml`; drei SCHEMA der Flussverträge). | Kein bestehender TEST prüfte das Verhalten der Datei. `REQ-importe-nur-abwaerts` erfüllt `SYS-graphcode`, weil die Schichtregel alle Module gemeinsam betrifft (RD-06: ein Erfüller). |
| Ausnahmen | 15 Dateien in `tests/testdateien-ausnahmen.json`, je mit Grund: 3 Spikes, 5 Messungen oder Messwerkzeuge, 2 Gleichheitsprüfungen abgeschlossener Umbauten, 1 einmalige Migration, 4 Ordnung des Repos (Doku-Wortlaut, CR-Ablage, Lockfile, Testumgebung). | Diese Dateien prüfen keine Abnahme an graphcode. |
| Neue REQ für den Extraktor | `REQ-testdateien-liefern`, erfüllt von `FUNC-check-code-conformance`, geprüft von `TEST-code-conformance` (`tests/conformance.test.ts`). | Die Datei ist schon an diesen TEST gebunden; keine neue Testdatei. |
| Dauerhafte Abnahme | `tests/conformance.test.ts` prüft am Snapshot RC-14 = 0. | Eine neue ungebundene Testdatei macht die Suite rot, nicht erst die nächste Zählung. |
| Auswahltest | `tests/test-selection.audit.test.ts` nimmt `tests/mcp.mutate-klammer-zeilenende.test.ts` in den Handschnitt von `format-e-commands.ts` auf. | Die Datei ist jetzt an `TEST-roundtrip` gebunden und prüft den Übersetzer. |

## Umfang laut graph_impact

Der CR löscht und ersetzt kein Element; kein Löschzug. Modellzüge (skill se-bau): `testRefs` an 23 bestehenden TEST, 19 neue TEST, 18 neue REQ mit `satisfy` und `verify`, `relation` von CR-GC-1067 auf `REQ-testdateien-liefern` und `FUNC-check-code-conformance`. Dateien: `src/kernel/conformance.ts`, `tests/conformance.test.ts`, `tests/evaluation.rule-catalog.test.ts`, `tests/test-selection.audit.test.ts`, `tests/testdateien-ausnahmen.json`, `scripts/model-test-set.json`, `docs/graph/graphcode.graph.json`, `docs/project/systemmodell-in-bildern.html` (Regelzahl 86, Regelkatalog 54.5.0, höchstens 16 Regeln je Stufe) und dieser CR-Text.

## Testlauf

Volle Suite am 2026-12-08 im Link-Modus (contracts aus `../sigloch-modules`): nach den Korrekturen 1 Testdatei rot, `tests/distribution.test.ts`. Ursache: Der Test packt graphcode und installiert es in ein fremdes Repo; contracts kommt dort aus der Registry, und deren Stand 12.21.0 kennt `TEST_FILE_EXEMPTIONS_FILE` noch nicht. Der Test ist im Link-Modus erwartet rot (FAQ `roter-test-vorbestand`, CR-GC-947) und wird grün, sobald contracts mit CR-SM-468 veröffentlicht ist und graphcode die Untergrenze anhebt.
