# CR-GC-1122: Eingabegrenzen von graph_import_doc_structure aus der Config (aus CR-GC-910 geschnitten)

**Erstellt:** 2026-12-11
Schnitt aus CR-GC-910 im Bau, 2026-12-11; Entscheidungen des Auftraggebers vom selben Tag

---

## Befund

`graph_import_doc_structure` (CR-GC-910) nimmt Dokumente als Eingabe des Werkzeugaufrufs an: Text und
PDF als Base64. Ohne Obergrenze bestimmt der Aufrufer, wie viel Speicher und Rechenzeit der Host
aufwendet. Im gehosteten Eingang (Konzept im Repo graphspec, `docs/project/zugang-fuer-spezifizierer.md`)
läuft der Host im Container eines Mandanten; dort ist das ein Risiko für den Betrieb.

Dieser CR ist aus CR-GC-910 herausgeschnitten: Das Werkzeug ist ohne Grenze für sich grün, die Grenze
hat eigene Anforderungen und einen eigenen Nachweis.

## Zielbild

1. Zwei Grenzen stehen als Start-Konfiguration in `graphcode.config.jsonc`: `importDoc.maxTextChars`
   und `importDoc.maxPdfBytes`.
2. Ein Aufruf über einer Grenze wird als Ganzes abgelehnt. Die Meldung nennt Grenze, Messwert und Feld.
   Das Werkzeug kürzt nicht und liefert kein Teilergebnis.
3. PDF bleibt in jedem Eingang unterstützt.
4. `graphcode upgrade` trägt das Feld mit dem Standard in eine bestehende Config-Datei ein.

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Obergrenze Text je Aufruf? | Höchstens 1 000 000 Zeichen, summiert über alle Text-Dokumente des Aufrufs. | Entscheidung des Autors am 2026-12-11; Schutz des Hosts im Mandanten-Container. |
| Obergrenze je PDF? | Höchstens 5 MB je Datei (dekodierte Bytes, nicht Base64-Zeichen); PDF bleibt in jedem Eingang unterstützt. | Entscheidung des Autors am 2026-12-11; Schutz des Hosts im Mandanten-Container. |
| Werteklasse und Folge einer Überschreitung? | Start-Konfiguration. Ein Aufruf über der Grenze wird als Ganzes abgelehnt, die Meldung nennt Grenze, Messwert und Feld; kein Kürzen, kein Teilergebnis. | Entscheidung des Autors am 2026-12-11. |

## Im Bau entschieden

- `importDoc` ist ein Pflichtobjekt in `GraphcodeConfigSchema`. Ohne Config-Datei gilt der Standard aus
  `DEFAULT_CONFIG`, mit Datei ist das Feld Pflicht (Muster `frameTextLanguage`, CR-GC-1093).
- Das Werkzeug liest die Grenze über `harness.getGraphcodeConfig()`; es lädt die Config nicht selbst.
- `upgrade` trägt `importDoc` mit dem Standard nach (`config-nachziehen.ts`).
- `openMeasured` mit Inline-Config schreibt `frameTextLanguage` und `importDoc` aus `DEFAULT_CONFIG` mit;
  beide fehlten dort.
- Skill und README nennen den Grundsatz (eine Grenze, in der Config), keine Zahl.

## Akzeptanz

1. Text genau an der Grenze läuft; ein Zeichen darüber lehnt den Aufruf als Ganzes ab.
2. Die Grenze gilt für die Summe über alle Text-Dokumente eines Aufrufs.
3. Ein PDF über `maxPdfBytes` (dekodierte Bytes) lehnt den Aufruf ab.
4. Die Meldung nennt Grenze, Messwert und das Feld der Config.
5. Eine Config-Datei ohne `importDoc` bricht den Start mit Pfad und Feld ab; `graphcode upgrade` trägt es nach.

## Umfang (18 Dateien, Überschreitung der Grenze von 10)

Begründung: `importDoc` ist ein Pflichtfeld. Sieben Testdateien schreiben eine eigene Config-Datei und
werden ohne das Feld rot (`knowledge-binding`, `policy-herkunft`, `rig-measured`,
`steering.steer-causality`, `upgrade`, `config`, `config-nachziehen`). Ein Schnitt zwischen Feld und
diesen Dateien hätte einen roten Zwischenstand. Je Datei ändert sich nur die Config im Test.

`src/kernel/config.ts`, `src/surface/config-nachziehen.ts`, `src/surface/import-doc-tool.ts`,
`src/surface/mcp-tools.ts`, `src/surface/measured.ts`, `graphcode.config.jsonc`,
`.claude/commands/se/import-doc.md`, `README.md`, `scripts/model-test-set.json`, die Testdatei der
Grenze und die sieben Testdateien oben.

## Folge für andere Repos

Jedes Repo mit `graphcode.config.jsonc` braucht nach dem Update `graphcode upgrade`, sonst startet der
Host nicht.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
