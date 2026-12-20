# CR-GC-1158: Projekt-CLAUDE.md aus init und upgrade: @GRAPHCODE.md und Absatz Zusammenarbeit

**Erstellt:** 2026-12-20
bok/docs/konzept/claude-md-schlank.md §5, Projekt Minimal Prompt (ITEM-2026-2026)

---

## Befund
- `graphcode init` schreibt GRAPHCODE.md, aber keine CLAUDE.md und keinen Verweis darauf (`src/surface/scaffold-docs.ts`).
- Ohne `@GRAPHCODE.md` liest der Agent GRAPHCODE.md nur auf Zuruf (Konzept `bok/docs/konzept/claude-md-schlank.md` §5).
- Bestehende Repos, z. B. `bok/CLAUDE.md`, nennen GRAPHCODE.md im Text, importieren sie aber nicht.
- Die Schnittstelle zum Auftraggeber (neuer Use Case, Trade-off) steht in keiner Projekt-CLAUDE.md.

## Ziel
- Nach `graphcode init` hat ein Repo eine CLAUDE.md mit etwa 10 Zeilen: `@GRAPHCODE.md` und der Absatz „Zusammenarbeit“ aus dem Konzept §5.
- `graphcode upgrade` ergänzt in einem bestehenden Repo nur, was fehlt, und lässt den eigenen Text des Repos stehen.
- Dauerkontext aus global, GRAPHCODE.md und Projekt-CLAUDE.md zusammen etwa 85 Zeilen (Konzept §5).

## Umfang
- `src/surface/scaffold-docs.ts`: Vorlage der Projekt-CLAUDE.md, geschrieben von `init`, wenn keine CLAUDE.md da ist.
- `upgrade`: Zeile `@GRAPHCODE.md` und Absatz „Zusammenarbeit“ ergänzen, wenn sie fehlen; zweiter Lauf ändert nichts.
- Tests für beide Wege.
- Modell: FUNC von init und upgrade, die den Scaffold schreiben, per `relation` an diesen CR.

## Abnahme
- Test: `init` in einem leeren Ordner erzeugt die CLAUDE.md mit beiden Teilen.
- Test: `upgrade` auf einer CLAUDE.md mit eigenem Text ergänzt beide Teile und lässt den Text gleich; zweiter Lauf ohne Diff.
- Rig-Serie vorher und nachher gemeinsam mit BOK-CR-125 und CR-GC-1150 (Konzept §8).

## Nicht in diesem CR
- Kürzung der globalen CLAUDE.md (BOK-CR-125) und von GRAPHCODE.md (CR-GC-1150).
- Bauen vor der Serie vorher: Der CR gehört zur Kürzung und folgt der Reihenfolge im Konzept §8.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
