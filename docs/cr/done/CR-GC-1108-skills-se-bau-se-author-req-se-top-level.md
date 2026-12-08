# CR-GC-1108: Skills se-bau, se:author-req, se:top-level: fünf Sätze nach Regel und Gate-Protokoll

**Erstellt:** 2026-12-08

---

## Root Cause

Drei Skills weichen von Regel, Code oder FAQ ab oder lassen einen Satz aus. Das Gate lehnte deshalb Schreibzüge ab.
Fund: aise-bok `docs/pflege/konflikte-2026-12-07.md` (Kandidat 1 bis 4) und `docs/pflege/vorschlaege/2026-W48.md`.

1. `se-bau.md:31` nennt als Schreiber ins Modell nur `npx cr new` und `npx cr close`. Vom 2026-11-30 bis 2026-12-06 lehnte das Gate
   zehn Züge von `mcp-client` mit `stale baseVersion` ab; dazwischen schrieben auch `aise-dispatch` (immo-infra) und `verify-lane`
   (graphcode, `scripts/aenderung-melden.mjs` meldet über `graph_test_ingest`).
2. se-bau und se:author-req nennen die Ziele der `relation`-Kante eines CR nicht. Fünf Ablehnungen R-18 in einer Woche,
   alle `CR -relation->` TEST oder FLOW. se-conops Zeile 56 trägt den Satz schon; `TRACE_PATTERNS` in contracts entscheidet.
3. se:author-req nennt `baseVersion` nicht und zeigt keine Kante von einem CR. Am 2026-12-04 lehnte das Gate in immo-infra zwei
   Batches ab: `Cannot resolve type of source "CR-INF-287"`. Der CR-Knoten stand nicht im Modell: Die CR-Datei gab es seit
   2026-12-02, den Knoten schrieb `cr-new` erst 53 Sekunden nach der zweiten Ablehnung (Gate-Protokoll Zeile 935, 936, 942).
   Der Fund vom 2026-12-07 nannte als Ursache einen fehlenden Abschnitt `### CR`; das Protokoll belegt das nicht.
4. Der Koordinator-Teil von se-bau nennt das Löschen nicht. CR-GC-1045 und CR-GC-1047 löschten ohne Schnitt aus dem Modell.
   se-umbau Zeile 35 und der Umsetzer-Punkt 6 verlangen `graph_impact` vor dem Löschzug.
5. `se/top-level.md:56` sagt „A SYS with no `compose` raises R-17“. Die Regel verlangt `compose` auf einen UC
   (`rule-help.ts` R-17, CR-SM-396).

## Solution

- se-bau, Koordinator Punkt 3: Jeder Befehl, der ins Modell schreibt, zählt die `graphVersion` weiter; der Satz nennt `npx cr new`,
  `npx cr close`, `npx cr nachschreiben` und den Testlauf, der über `graph_test_ingest` meldet.
- se-bau, Koordinator Punkt 3: Ziele der `relation`-Kante eines CR, wie se-conops.
- se-bau, Koordinator Punkt 3: `graph_impact` und `graph_tests` vor dem Löschzug, auch bei einem CR ohne Schnitt.
- se:author-req: ein Absatz zu `baseVersion`; ein Absatz zur Kante von einem CR (Ziel, und was die Meldung
  `Cannot resolve type of source` bei einem CR bedeutet).
- se:top-level: R-17 verlangt `compose` auf einen UC.
- Jeder der drei Skills bekommt eine höhere Version. Je Satz prüft ein Test den Wortlaut.

Angleichung nach Leitsatz 2 der FAQ-Pflege (aise-bok `CLAUDE.md`): Regel, Code und se-umbau entscheiden, keine neue Festlegung;
dieser CR ist Protokoll. Freigabe des Autors am 2026-12-08 für die fünf Punkte.

Nicht in diesem CR: der Satz zu R-29 in se-bau (Vorschlag der Woche 48). Der Autor prüft ihn erst.

## Impact

Drei Skills, fünf Tests (`tests/skill-bau.test.ts`, `tests/skill-wortlaut-angleich.test.ts`, `tests/skill-automaten.test.ts`,
`tests/skill-faq-angleich.test.ts`, `tests/skill-top-level-ausloeser.test.ts`) und die Messung `scripts/model-test-set.json`.
Die Kopien in den anderen Repos folgen bei der nächsten Auslieferung.

## Akzeptanz

1. se-bau Punkt 3 nennt jeden Schreiber, die Ziele der `relation`-Kante und `graph_impact` vor dem Löschzug.
2. se:author-req nennt `baseVersion` und die Kante von einem CR.
3. se:top-level nennt für R-17 `compose` auf einen UC.
4. Die Tests der Skills sind grün; jeder neue Test war vor der Textänderung rot.

---

## Entscheidungen

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

Die drei Skill-Dateien binden `FUNC-se-bau`, `FUNC-author-req` und `FUNC-se-top-level` (`realRef`). Der CR-Knoten zeigt mit je einer
`relation`-Kante auf sie (graphVersion 1842). Gelesen aus dem Snapshot bei graphVersion 1840, nicht über `graph_impact`: Für graphcode lief kein Host.
Kein Knoten und keine andere Kante ändert sich. Tests an den Anforderungen der drei FUNC: `TEST-skill-bau`, `TEST-skill-faq-ergaenzung`,
`TEST-skill-top-level-ausloeser`; alle drei liefen grün, dazu die 49 Testdateien der Auswahl von `verify:code` beim Commit.
