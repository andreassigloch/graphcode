# CR-GC-1158: Projekt-CLAUDE.md aus init und upgrade: @GRAPHCODE.md und Absatz Zusammenarbeit

**Erstellt:** 2026-12-20
bok/docs/konzept/claude-md-schlank.md §5, Projekt Minimal Prompt (ITEM-2026-2026)

---

## Befund (neu geschnitten 28.12.2026)

Gegenprüfung 28.12.2026: Keine Sitzung der Familie lädt die globale `~/.claude/CLAUDE.md` (die Datei fehlt) und keine lädt `GRAPHCODE.md` dauerhaft (kein Repo importiert sie). Dauerhaft geladen sind die Projekt-CLAUDE.md des Repos, der FAQ-Index aus dem Hook und der Memory-Index (bok `docs/konzept/claude-md-schlank-vorbereitung-2026-12-28.md`).

- Die Schnittstelle zum Auftraggeber (Konzept `bok/docs/konzept/claude-md-schlank.md` §2 und §5) steht in keiner geladenen Datei. Die Regel „wann fragt Claude den Autor“ steht dafür an neun Orten in drei Fassungen.
- `graphcode init` schreibt GRAPHCODE.md, aber keine CLAUDE.md (`src/surface/scaffold-docs.ts`).
- Entscheidung des Autors 28.12.2026: Der Absatz kommt in die Projekt-CLAUDE.md je Repo, ohne `@GRAPHCODE.md`. Der Import lüde rund 95 Zeilen neu in jede Sitzung; GRAPHCODE.md bleibt über den ersten Werkzeugaufruf erreichbar.

## Ziel

- Nach `graphcode init` hat ein Repo eine CLAUDE.md mit dem Absatz „Zusammenarbeit“ und einem Satz, der GRAPHCODE.md nennt (ohne `@`).
- `graphcode upgrade` ergänzt den Absatz in einer bestehenden CLAUDE.md, wenn er fehlt, und lässt den eigenen Text des Repos stehen. Ein zweiter Lauf ändert nichts. Steht der Absatz schon in älterer Fassung da, ersetzt upgrade nur ihn (Marken um den Absatz, wie bei anderen verwalteten Blöcken des Scaffolds, falls es dort ein Muster gibt; sonst das einfachste, das zweimal laufen kann).
- Der Text des Absatzes steht einmal im Code (eine Konstante). Wortlaut:

      # Zusammenarbeit
      Ich definiere Use Cases. Alles andere verantwortest du.

      Zu mir kommst du nur in zwei Fällen:
      1. Ein neuer Use Case: Du formulierst ihn und wartest auf meine Freigabe.
      2. Eine Architekturentscheidung mit echtem Trade-off: Du legst mir zwei Optionen
         mit Vor- und Nachteilen und deiner Empfehlung vor. Ich entscheide.

      Alles darunter entscheidest du selbst und hältst es im Modell fest.
      Wir sprechen über Use Cases, Optionen und Modell, nicht über Code. Den Stand berichtest du
      als Use Cases, Anforderungen und Module aus dem Modell, nicht als Dateien.
      Was sonst meine Freigabe braucht (Veröffentlichen, Regeltext, kostenpflichtiger Lauf), steht in
      der Tabelle „Wer stellt ab, wer gibt frei“ in `bok/docs/governance/ITEM-UND-CR.md`.

## Umfang

- `src/surface/scaffold-docs.ts` und die Stellen von `init` und `upgrade`, die Dokumente schreiben.
- Die Fassung der Regel in `GRAPHCODE-STEERING.md:45-48` („At every design decision … two options“) widerspricht dem echten Trade-off: angleichen oder auf den Absatz verweisen, damit die Frage einen Ort hat. Prüfen, ob diese Datei ausgeliefert oder geladen wird; wenn nicht, im Bericht nennen und nicht ändern.
- Tests zuerst rot (Skill `se-test`): init in leerem Repo; upgrade bei fehlender CLAUDE.md, bei CLAUDE.md ohne Absatz, bei CLAUDE.md mit Absatz (keine Änderung), zweiter Lauf.
- `graphcode/CLAUDE.md` selbst bekommt den Absatz über denselben Weg (upgrade im eigenen Repo), nicht von Hand.

## Abnahme

- Die Tests oben grün, `npm run verify:code` grün, Modell ohne neuen Fehler.
- In einem Wegwerf-Repo: `init` schreibt die CLAUDE.md; `upgrade` in einer Kopie von `aise-bok/CLAUDE.md` hängt nur den Absatz an, der übrige Text ist byte-gleich.
- Kein `@GRAPHCODE.md` in einer erzeugten Datei.

## Nicht in diesem CR

- **GRAPHCODE.md kürzen** (CR-GC-1150): überholt, die Datei lädt nicht dauerhaft.
- **Doppelte Zeilen in `graphcode/CLAUDE.md`** (rund 70 mit GRAPHCODE.md, 39 Zeilen Test-Doku): eigener Schritt je Repo nach diesem CR.
- **FAQ-Index** (261 Zeilen je Sitzung und Subagent): eigene Diskussion mit dem Autor.
- **Release und Rollout**: Autor.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wie erkennt `upgrade` den eigenen Absatz in der CLAUDE.md eines Repos? | Der Absatz steht zwischen den Marken `<!-- graphcode:zusammenarbeit -->` und `<!-- /graphcode:zusammenarbeit -->`. Nur dieser Bereich gehört graphcode; `upgrade` ersetzt ihn, `remove` nimmt ihn heraus, alles außerhalb bleibt byte-gleich. Eine einzelne Marke bricht den Lauf ab. | Im Scaffold gab es kein Muster für verwaltete Textblöcke (`.gitignore` hängt nur eine Zeile an); die Marke ist das einfachste, das zweimal laufen kann und eine ältere Fassung findet. Sie gilt für alle Repos, die den Absatz tragen. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Ort des Codes:** neue Datei `src/surface/claude-md.ts` (Konstante `ZUSAMMENARBEIT_BLOCK`, `claudeMdSichern`, `claudeMdEntfernen`), nach dem Muster von `gitignore.ts`; `scaffold.ts` ruft sie in `init` und `update` und in `remove`. `upgrade --refresh-only` läuft über `scaffold('update')`, also kommt der Absatz auf diesem Weg.
- **Satz zu GRAPHCODE.md:** steht innerhalb der Marken, deutsch wie der Absatz: „Den Einstieg in den Graphen und die se-Skills trägt `GRAPHCODE.md`; sie wird nicht dauerhaft geladen, lies sie beim ersten Werkzeugaufruf.“ Ohne `@`.
- **Anhängen:** der Absatz kommt ans Ende der Datei, durch eine Leerzeile getrennt; fehlt dem eigenen Text der Zeilenumbruch am Schluss, wird nur dieser eine ergänzt. Der eigene Text bleibt davor byte-gleich (am Wegwerf-Exemplar von `aise-bok/CLAUDE.md` gemessen).
- **Nur Leerzeichen in der Datei:** eine CLAUDE.md, die nur aus Leerraum besteht, wird wie eine leere behandelt und überschrieben.
- **`remove`:** nicht im CR genannt, aber `REQ-repo-uninstall` verlangt „restlos“; ohne Rücknahme bliebe eine von `init` angelegte CLAUDE.md zurück. `remove` nimmt nur den Absatz heraus und löscht eine danach leere Datei. Fehlte dem eigenen Text vorher der Zeilenumbruch am Schluss, hat er danach einen (einziger Unterschied zum Zustand vor `init`).
- **`graphcode/CLAUDE.md`:** `upgrade` lehnt das eigene Repo ab (Paket-Repo, CR-GC-887). Der Absatz kam deshalb über dieselbe Funktion `claudeMdSichern` aus dem gebauten `dist`, nicht über das Verb und nicht von Hand. Erst an einer Kopie in einem Wegwerf-Ordner geprüft: 961 Zeichen angehängt, Vorlage byte-gleich, zweiter Lauf ohne Änderung.
- **GRAPHCODE-STEERING.md:** wird von `init` und `update` ausgeliefert (nicht in die Sitzung geladen, nur im Bericht von `init` genannt). Deshalb angeglichen, nicht nur gemeldet: Lever 3 verlangt zwei Optionen bei einer „architecture decision with a real trade-off“, nennt kleinere Entscheidungen als die des Agenten und verweist auf den Absatz in der CLAUDE.md. Der Rest der Datei ist unverändert.
- **Nicht angefasst:** die Doppelungen in `graphcode/CLAUDE.md`, GRAPHCODE.md kürzen, FAQ-Index (je „Nicht in diesem CR“).

- **Koordinator 28.12.:** `graphcode upgrade` lehnt das eigene Paket-Repo ab (CR-GC-887). Der Absatz kam deshalb über dieselbe Funktion in `CLAUDE.md` von graphcode, nicht über das Verb. Angenommen: gleicher Code, gleiches Ergebnis; das Verb im eigenen Repo zu öffnen wäre ein anderer CR.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
