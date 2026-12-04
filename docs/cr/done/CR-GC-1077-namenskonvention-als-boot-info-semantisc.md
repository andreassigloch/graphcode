# CR-GC-1077: Die uid-Schreibweise steht in den Startanweisungen für Agenten

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-229.json (Lane: code)

---

## Root Cause

Die Schreibweise der Knoten-uid (Typ-Präfix plus semantischer Slug, FAQ `uid-schreibweise`) ist entschieden, erreicht einen Agenten beim Start aber nicht: `grep` nach der Konvention in `src/`, `.claude/commands/`, `CLAUDE.md` und den Startvorlagen findet keine Stelle, die sie nennt (Prüfung 2026-12-03). Agenten erfinden deshalb uids ohne Slug oder mit falschem Präfix.

## Solution

1. Die Startvorlage für Agenten (`src/surface/scaffold-templates.ts`) und das Autorenbeispiel (`authoring-example.ts`) nennen die Schreibweise mit einem Beispiel je Elementtyp.
2. `CLAUDE.md` von graphcode bekommt eine Zeile mit Verweis auf die FAQ.
3. Ein Test prüft, dass die Vorlage die Schreibweise enthält.
Ein Wächter in contracts (Slug-Gehalt, Präfix passt zum Typ) ist nicht Teil dieses CR; er wäre ein Vorschlag an den Autor.

## Impact

Startvorlage, Autorenbeispiel, CLAUDE.md, ein Test; ~4 Dateien. Jedes Repo bekommt die Zeile mit dem nächsten Scaffold-Lauf.

## Akzeptanz

1. Die erzeugte Startvorlage nennt die uid-Schreibweise mit Beispiel (Test).
2. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

keine

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
