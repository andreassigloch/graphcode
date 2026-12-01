# CR-GC-1038: Push-Prüfung über aise statt eigener Kopie

**Typ:** aus Item ITEM-2026-1734 (idea)
**Erstellt:** 2026-12-01
**Item:** bok/items/ITEM-2026-1734.json (Lane: code)

---

Die Push-Prüfung liegt seit BOK-CR-098 einmal in aise (aise push-pruefung). graphcode löscht seine Kopie scripts/push-pruefung.mjs samt tests/push-pruefung.test.ts; der pre-push-Hook ruft aise; die Config scripts/push-pruefung.config.json bleibt. Modell: REQ/FUNC/TEST-push-check entfallen, sie stehen jetzt in bok.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wo steht die Push-Prüfung von graphcode? | In aise (`aise push-pruefung`, BOK-CR-098). graphcode trägt nur den Hook `scripts/githooks/pre-push` (eine Zeile) und seine Config `scripts/push-pruefung.config.json`. Revidiert den Code-Ort aus CR-GC-1031. | FAQ familienfunktion-nicht-kopieren: graph-view-edit und sigloch-modules bekommen dieselbe Prüfung. Build, Tests, CI und Laufzeit von graphcode rufen aise nicht; der Hook ist nur aktiv, wo der Maintainer `core.hooksPath` setzt. |

---

## Umsetzung

- `scripts/githooks/pre-push`: `exec aise push-pruefung "$@"`.
- Gelöscht: `scripts/push-pruefung.mjs`, `tests/push-pruefung.test.ts`. Der Test steht jetzt als `bok/scripts/aise/test-push-pruefung.mjs`.
- `scripts/push-pruefung.config.json`: `erlaubteTreffer` ohne die fünf Beispielwerte aus CR-GC-1037. Die Commits, die sie wörtlich trugen, sind gepusht; die Prüfung liest nur neue Commits.
- Modell: FUNC-push-check, REQ-push-check-public und TEST-push-check gelöscht (graph_impact: nur die geschlossenen CR-GC-1031/1035/1037 und FLOW-cli-invocation hingen daran; Trockenlauf ohne neuen Fehler). Die Anforderung steht als REQ-push-pruefung in bok.
- `scripts/model-test-set.json` neu gemessen.

## Läufe

- `npm run verify:model`: 45 Dateien, 414 Tests grün.
- `npm run verify:code`: keine Quelldatei im Änderungssatz, nichts zu fahren.
- Auswahl aus dem Schnitt (`cli.scaffold`, `knowledge-binding`, `SCHEMA-cli-command.vertrag`): 88 Tests grün.
- `npm run verify:full CR-GC-1038`: 355 Dateien, 8858 Tests grün, Schlupf 0.
- Smoke 2026-12-01: der echte Hook `scripts/githooks/pre-push` über den Commit dieses CR: läuft über `aise push-pruefung`, keine Befunde, Exit 0.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `dispatch prepare` — graphVersion 1660, Tiefe 1, Wurzeln: `FUNC-push-check`, `REQ-push-check-public`, `TEST-push-check`._

Reichweite: 2 Elemente (FLOW 1, FUNC 1); Blackbox-Rand 0, nicht geoeffnet.

Dateien (realRef, 1):
- scripts/push-pruefung.mjs

Tests (`graph_tests`, 4):
- tests/cli.scaffold.test.ts
- tests/knowledge-binding.test.ts
- tests/push-pruefung.test.ts
- tests/vertrag/SCHEMA-cli-command.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
