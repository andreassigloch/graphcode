# CR-GC-1093: frameTextLanguage in der Config, Fixtures nachziehen (Teil 1 von CR-GC-1081)

**Erstellt:** 2026-12-04

---

## Root Cause

CR-GC-1081 (Sprache der Rahmentexte aus der Repo-Config) braucht 17 bis 19 Dateien (Messung des Umsetzers am 2026-12-04); die Grenze ist 10. Ein Pflichtfeld in der Config bricht jede Test-Fixture, die eine Config-Datei schreibt und lädt. Deshalb kommt das Feld zuerst, optional, mit allen Fixtures; CR-GC-1081 macht es danach zur Pflicht und baut Tabelle und Sichten.

## Solution

1. `src/kernel/config.ts`: Feld `frameTextLanguage` (`de` | `en`) im Zod-Schema der Datei, in diesem CR noch optional. `DEFAULT_CONFIG` trägt `de` (Entscheidung unten).
2. `graphcode.config.jsonc` setzt `"frameTextLanguage": "de"`.
3. Die Tests, die eine Config-Datei schreiben und laden, setzen das Feld: `config.test.ts`, `rig-measured.test.ts`, `steering.steer-causality.test.ts`, `knowledge-binding.test.ts`, `upgrade.test.ts`, `config-nachziehen.test.ts` (Liste des Umsetzers; vor dem Bau per grep bestätigen).
4. Ein Test: Laden ohne Datei liefert `de`; eine Datei mit `fr` scheitert mit Pfad und Feld.

## Impact

~9 Dateien inkl. `scripts/model-test-set.json`. Kein Verhalten ändert sich; die Sichten lesen das Feld erst in CR-GC-1081.

## Akzeptanz

1. Alle genannten Fixtures tragen das Feld (grep).
2. Test für Vorgabe und ungültigen Wert grün, vorher rot.
3. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Welche Sprache gilt in einem Repo ohne graphcode.config.jsonc? | `de`: die Ausnahme aus CR-GC-329 gilt auch für `frameTextLanguage`. Mit Datei ist das Feld Pflicht (ab CR-GC-1081). | Entscheidung des Autors am 2026-12-04. |

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
