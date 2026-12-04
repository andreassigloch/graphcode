# CR-GC-1094: Sichten bekommen die Repo-Config (Teil 2a von CR-GC-1081)

**Erstellt:** 2026-12-04

---

## Root Cause

CR-GC-1081 (Sprache der Rahmentexte aus der Repo-Config) braucht nach CR-GC-1093 noch 12 Dateien; die Grenze ist 10. Ein grüner Schnitt: Zuerst bekommen alle Renderer die Config als Parameter, ohne dass sich ein Text ändert. Danach baut CR-GC-1081 die Tabelle der Rahmentexte und macht das Feld zur Pflicht.

## Solution

1. `exporter.ts` reicht `config` an alle 13 Sichten; die Renderer haben die Signatur `(graph, name, config)` in `graphcode.ts`, `incose.ts`, `srs.ts` und `exporter.ts`.
2. Kein Rahmentext ändert sich; die Sichten in `docs/views/` bleiben byte-gleich.
3. Tests, die Renderer direkt aufrufen, folgen der Signatur: `se-plan.groups.test.ts`, `testreport.test.ts`, `views.auditor.test.ts`.

## Impact

~8 Dateien inkl. `scripts/model-test-set.json`. Kein Verhalten ändert sich.

## Akzeptanz

1. `node scripts/export-graph.mjs` lässt `docs/views/` unverändert (`git status`).
2. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

keine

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
