# CR-GC-1101: graphcode import-sysml und import-code: JSON-Zusammenfassung wird bei Ausgabe in eine Pipe ab ca. 65 KB abgeschnitten (stderr-Write, danach sofort process.exit); mit Umleitung in eine Datei vollstaendig (gemessen graphcode-d4, CR-GC-1088)

**Erstellt:** 2026-12-05
**Item:** bok/items/ITEM-2026-1883.json

---

## Befund

`graphcode import-sysml` (und `import-code`) schreiben ihre JSON-Zusammenfassung auf stderr; läuft die Ausgabe durch eine Pipe, bricht sie bei 65 536 Byte ab. In eine Datei umgeleitet ist sie vollständig (gemessen in graphcode-d4, CR-GC-1088).

**Reproduziert (2026-12-05):** `graphcode import-sysml` auf `SysML v2 Spec Annex A SimpleVehicleModel.sysml` (OMG-Korpus): Datei 91 074 Byte, durch `| wc -c` 65 536 Byte; der Test mit 1 500 Befunden: Datei 201 679, Pipe 65 536.

**Root Cause:** `process.stderr.write(text)` und danach sofort `process.exit(code)`. Eine Pipe nimmt auf macOS rund 64 KB auf; ein Schreibaufruf auf einer Pipe ist asynchron, und `process.exit()` beendet den Prozess, bevor der Rest beim Empfänger ist. Bei einer Datei schreibt Node synchron. Dieselbe Folge steht an fünf Stellen in `src/cli.ts` (`import-code`, `import-sysml`, `render sysml`, `render`, `vertragstest`).

**Impact:** Wer die Zusammenfassung in `jq` oder `head` leitet, bekommt abgeschnittenes JSON ohne Fehlermeldung; der Exit-Code ist 0. Betroffen sind alle Berichte über 64 KB (viele Befunde). Nicht betroffen: das Schreiben in den Store, die Befunde selbst, Berichte unter 64 KB.

## Zielbild

Jeder Bericht dieser Verben kommt vollständig an, durch Pipe wie durch Datei; der Exit-Code bleibt.

## Umfang

1. `src/surface/cli-ausgabe.ts` (neu): `berichteUndBeende(text, code)` schreibt auf stderr und ruft `process.exit(code)` erst im Rückruf des Schreibens.
2. `src/cli.ts`: die fünf Stellen mit Bericht und Exit umgestellt; der alte Weg (`write` und `exit` hintereinander) steht dort nicht mehr (`grep` auf `process.stderr.write(\`graphcode …: ${JSON.stringify`: kein Treffer).
3. Test `tests/cli-pipe-ausgabe.test.ts`: das gebaute `dist/cli.js` in einem Temp-Repo, 1 500 Befunde, einmal mit stderr in eine Datei, einmal in eine Pipe; Länge gleich, JSON gültig. Rot gesehen vor dem Code (65 536 gegen 201 679), grün danach.

4. `scripts/model-test-set.json`: die Messung der neuen Testdatei (`npm run verify:model:messen`). Ohne sie wählt die Testauswahl die volle Suite (VOLL statt CODE): 14 Tests in 5 Dateien waren rot, bis die Messung stand.

Erwartete Dateien (5): `src/surface/cli-ausgabe.ts`, `src/cli.ts`, `tests/cli-pipe-ausgabe.test.ts`, `scripts/model-test-set.json`, diese CR-Datei. Dazu `docs/graph/*`.

## Akzeptanzkriterien

- [x] Test rot, dann grün.
- [x] Die volle Suite (`npx vitest run`): 375 von 380 Dateien grün beim ersten Lauf; die 5 roten (Testauswahl) wegen der fehlenden Messung, nach `verify:model:messen` grün (77 Tests).
- [x] Kein alter Weg: kein `process.stderr.write` mit Bericht und anschließendem `process.exit` in `src/cli.ts`.

---

## Entscheidungen

keine

## Im Bau entschieden

- **Alle fünf Stellen, nicht nur die zwei des Items.** Die Ursache ist dieselbe; ein Bericht von `render` oder `vertragstest` wird ebenso groß, sobald das Modell wächst. Ein Weg statt zwei (keine parallelen Pfade).
- **`typbindung` nicht angefasst.** Es schreibt eine Zeile mit drei Zahlen.
- **Kein `process.exitCode` ohne `exit`.** Offene Handles (Host-Anschluss) würden den Prozess am Leben halten; der Rückruf des Schreibens ist der engste Punkt, an dem das Ende sicher ist.
- **Ein Test über `import-sysml`** (der Befund des Items), nicht je Verb: Die Hilfe ist eine Funktion, die fünf Aufrufer teilen.

## Umfang laut `graph_impact`

`relation`-Kante des CR auf `FUNC-cli-dispatch` (`realRef` `src/cli.ts`, `main`).
