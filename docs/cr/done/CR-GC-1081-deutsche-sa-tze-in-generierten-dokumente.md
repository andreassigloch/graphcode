# CR-GC-1081: Die Sprache der erzeugten Rahmentexte kommt aus der Repo-Konfiguration

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-169.json (Lane: code)

---

## Root Cause

Die Exporter-Dokumente enthalten deutsche Rahmentexte auch für ein englisches Modell: `src/projections/graphcode.ts:161` („verifiziert“) und `:173` („Risiken … mit hoher Priorität“), dazu Rahmentexte in `srs.ts` und `incose.ts`. Eine Festlegung zur Sprache gab es nicht.

## Solution

1. Die Repo-Konfiguration (`graphcode.config.jsonc`) bekommt ein Feld für die Sprache der Rahmentexte (Start-Konfiguration, Werte `de` und `en`). Name und Ort nennt der Bau im CR. Fehlt das Feld, ist das ein Fehler beim Laden mit Pfad und Feld (keine stille Vorgabe, FAQ `kein-stiller-default`); der Umsetzer setzt es in graphcode selbst.
2. Jeder Rahmentext der Sichten steht einmal je Sprache an einer Stelle; die Sichten lesen ihn über die Sprache aus der Konfiguration.
3. Ein Test erzeugt dieselbe Sicht in beiden Sprachen.

## Impact

Konfigurationsschema, die Sichten mit Rahmentexten, Tests. Jedes Repo der Familie muss das Feld setzen; der Rollout nennt das. Umfang vor dem Bau messen (grep der Rahmentexte); über 10 Dateien wird geteilt.

**Geteilt am 2026-12-04.** Gemessen: rund 100 Rahmentexte in 4 Dateien (`graphcode.ts`, `incose.ts`, `srs.ts`, `exporter.ts`), dazu 6 Test-Fixtures mit eigener Config-Datei; zusammen 17 bis 19 Dateien. Teil 1 ist CR-GC-1093: das Feld `frameTextLanguage`, noch optional, mit allen Fixtures. Dieser CR baut danach die Tabelle (`src/projections/frame-texts.ts`), reicht `config` an alle Sichten in `exporter.ts`, liest die Texte in den vier Dateien aus der Tabelle und macht das Feld in einer vorhandenen Config-Datei zur Pflicht. Technische Titel und Normtitel, die in beiden Sprachen gleich lauten, sind keine Rahmentexte und bleiben im Code.

## Akzeptanz

1. Keine Sicht enthält einen Rahmentext außerhalb der Sprachtabelle (grep).
2. Test erzeugt eine Sicht in `de` und `en`.
3. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Welche Sprache gilt in einem Repo ohne graphcode.config.jsonc? | `de`: die Ausnahme aus CR-GC-329 gilt auch für `frameTextLanguage`. Mit Datei ist das Feld Pflicht. | Entscheidung des Autors am 2026-12-04. |
| In welcher Sprache stehen die Rahmentexte erzeugter Dokumente? | In der Sprache aus der Repo-Konfiguration; Rahmentexte gibt es in Deutsch und Englisch. | Entscheidung des Autors am 2026-12-03 (ITEM-2026-169). |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
