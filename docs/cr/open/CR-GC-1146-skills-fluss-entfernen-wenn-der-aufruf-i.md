# CR-GC-1146: Skills: Fluss entfernen, wenn der Aufruf im Code faellt

**Erstellt:** 2026-12-14
Messung regel-optimierung-2026-12-13 (graphanalyze), CR-GC-1142

---

## Befund

Kein Skill nennt den Zug „Fluss löschen, weil der Aufruf im Code wegfällt".

- `.claude/commands/se-modulebene.md:112-113` nennt drei Handlungsklassen: Verschieben, Teilen, Zusammenlegen. Das Entfernen fehlt.
- `.claude/commands/se-umbau.md:73-76` verlangt, die Flüsse eines Knotens mit geänderten Aufrufen „mitzuziehen". Der Text sagt nicht, dass ein Fluss gelöscht wird, wenn sein Aufruf wegfällt.
- Messung vom 2026-12-13 (Repo graphanalyze, `docs/messung/regel-optimierung-2026-12-13/README.md`): Der Lauf der Regelzüge ohne Bedingungen machte 81 Züge. Die Zahl der FLOW blieb 365, die der SCHEMA 141. Kein Zug aus `graph_suggest` entfernt einen Fluss.
- CR-GC-1142 hat Flüsse entfernt: Am Rand kernel/surface der Gruppe Host liegen 22 statt 27 Verbindungen. Der Zug entstand ohne Anleitung aus einem Skill.

## Ziel

- `se-modulebene` nennt **Entfernen** als vierte Handlungsklasse: Ein Fluss fällt, weil sein Aufruf im Code fällt.
- Die Handlungsklasse trägt ihre Bedingung: Der Vorschlag nennt Datei und Symbol des Aufrufs, der wegfällt, und den Aufruf, der ihn ersetzt. Ein Fluss, dessen Aufruf im Code bleibt, wird nicht gelöscht.
- `se-umbau`, Schritt 4, sagt: Fällt ein Aufruf im Code weg, fällt sein Fluss im selben Batch wie der Modell-Zug des Umbaus.
- `se-umbau` nennt, was mit einem SCHEMA geschieht, das danach keinen Fluss mehr trägt: SC-02 meldet es, der Hilfetext der Regel nennt den Zug.

## Umfang

Dateien:

- `.claude/commands/se-modulebene.md`: Schritt 8, Absatz „Handlungsklassen". Die Version bleibt 0 (Entwurf).
- `.claude/commands/se-umbau.md`: Schritt 4, eine Zeile in der Liste der Fälle; Abschluss-Prüfliste, ein Punkt. Die Version steigt von 6 auf 7.
- Je Skill ein Fall im vorhandenen Inhaltstest am Skill-Text. Die Testdateien nennt `graph_tests` für die zwei Wurzeln.

Modell:

- `FUNC-se-modulebene` und `FUNC-se-umbau`: Beschreibung nur, wenn sie die Handlungsklassen oder die Fälle aus Schritt 4 aufzählt.
- Die neuen Testfälle hängen an den TEST-Knoten, die `REQ-modulebene-reads-and-separates` und `REQ-umbau-modellzug-vor-loeschen` verifizieren.

Kein alter Pfad: Der CR ergänzt Text, er ersetzt keinen.

`se:optimize` ändert sich nicht. Der Skill übersetzt jede Handlungsklasse aus Ort und Klasse in Format-E (`.claude/commands/se/optimize.md:39`).

## Abnahme

1. `se-modulebene` nennt vier Handlungsklassen, Entfernen mit der Bedingung aus dem Ziel. Beleg: Inhaltstest am Skill-Text mit Positivkontrolle (ohne den Satz wird der Test rot).
2. `se-umbau`, Schritt 4, nennt das Löschen des Flusses im selben Batch. Beleg: Inhaltstest am Skill-Text mit Positivkontrolle.
3. Kein Skill-Text nennt eine Regel-ID, die der Katalog nicht kennt. Beleg: der vorhandene Konformanztest der Skills.
4. `npm run verify:code` ist grün (Skill-Texte unter `.claude/` laufen in der Spur CODE).

## Nicht in diesem CR

- **Gemeinschaftssuche (Louvain, Leiden) als Regel oder als Schritt eines Skills.** Die Messung nannte 32 Funktionen für ein anderes Modul; keine passte zur Rolle des Zielmoduls. Eine Kennzahl entscheidet nicht allein über den Schnitt (FAQ `auf-kennzahl-optimieren`).
- **Die Zählung „Aufrufer mit drei oder mehr gemeinsamen Zielen" als Werkzeug.** Sie hat einen Fund an einem Modell. Sie läuft erst an einem zweiten Modell, bevor sie in contracts wandert.
- **Ein Zug in `graph_suggest`, der Flüsse entfernt.** Er bräuchte die Aufrufe aus dem Code als Eingabe. Darüber ist nicht entschieden.
- **`serveStdio` und `executeRewind` auf `mitHarness`.** Beide haben einen anderen Ablauf als die vier umgestellten Verben.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2047, Tiefe 1, Wurzeln: `FUNC-se-umbau`, `FUNC-se-modulebene`._

Reichweite: 5 Elemente (FLOW 1, FUNC 4); Blackbox-Rand 3, nicht geoeffnet.

Dateien (realRef, 2):
- .claude/commands/se-modulebene.md
- .claude/commands/se-umbau.md

Tests (`graph_tests`, 5):
- tests/skill-faq-angleich.test.ts
- tests/skill-faq-ergaenzung.test.ts
- tests/skill-modulebene-felder.test.ts
- tests/skill-wortlaut-angleich.test.ts
- tests/vertrag/SCHEMA-skill-text.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
