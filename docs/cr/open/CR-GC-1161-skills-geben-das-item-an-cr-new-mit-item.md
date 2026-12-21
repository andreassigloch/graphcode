# CR-GC-1161: Skills geben das Item an cr new mit (--item)

**Erstellt:** 2026-12-21
**Item:** bok/items/ITEM-2026-2059.json

---

## Befund

- Mit `@sigloch/cr` 0.4.0 (CR-SM-528) bricht `cr new` ohne `--item <ITEM-ID>` ab. Entscheidung des Autors vom 2026-12-21: Jeder CR braucht ein Item; se-plan und se-bau geben das Item mit.
- Jeder Skill, der einen CR anlegt, ruft heute `npx cr new` ohne Item:
  - `.claude/commands/se-plan.md:67` (`npx cr new --titel "Bau: <title>" --text <file> --wurzel …`),
  - `.claude/commands/se-bau.md:22,52` (CR neu anlegen; Folge-CR nach gescheitertem Testlauf),
  - `.claude/commands/se-conops.md:55`, `se-fmea.md:126`, `se-irr.md:34`, `se-laufzeit.md:116`, `se-trade.md:16`, `se/optimize.md:180`.
- Ohne Änderung bricht jeder dieser Schritte nach dem Zug ab.

## Ziel

- Jeder Skill, der `npx cr new` ruft, ruft es mit `--item <ITEM-ID>`.
- Woher das Item kommt, sagt der Skill eindeutig: aus dem Auftrag (der Auftrag nennt das Item). Nennt der Auftrag keins, stoppt der Skill vor `cr new` und meldet das. Er legt kein Item selbst an und rät keins.
- se-plan: alle CRs eines Plans hängen am Item des Auftrags (ein Item, viele CRs).
- se-bau: ein neu angelegter CR (Schnitt verschoben, Folge-CR nach gescheitertem Testlauf) hängt am Item des CR, den er ersetzt oder nennt; die Kennung steht in dessen Kopfzeile `**Item:**`.
- Die Versionsnummer jedes geänderten Skills steigt.

## Umfang

1. `.claude/commands/se-plan.md`
2. `.claude/commands/se-bau.md`
3. `.claude/commands/se-conops.md`
4. `.claude/commands/se-fmea.md`
5. `.claude/commands/se-irr.md`
6. `.claude/commands/se-laufzeit.md`
7. `.claude/commands/se-trade.md`
8. `.claude/commands/se/optimize.md`
9. `tests/skill-cr-ueber-aise.test.ts`: jeder Skill mit `npx cr new --` nennt `--item` (rot vor dem Bau).
10. `tests/skill-bau.test.ts`: se-bau nennt die Herkunft des Items für einen neuen CR (rot vor dem Bau).

Modell: die FUNC der acht Skills (realRef auf die Skill-Datei) bleiben; keine neue Kante. `CLAUDE.md:9` verweist schon auf `ITEM-UND-CR.md` und bleibt.

## Abnahme

1. `tests/skill-cr-ueber-aise.test.ts`: für jede Skill-Datei, die `npx cr new --` enthält, steht in jedem Aufruf `--item`. Rot heute: 8 Dateien ohne.
2. Derselbe Test: jede dieser Dateien sagt, dass ohne Item im Auftrag vor `cr new` gestoppt wird.
3. `tests/skill-bau.test.ts`: der neu angelegte CR in se-bau trägt das Item des ersetzten bzw. genannten CR.
4. Jede geänderte Skill-Datei hat eine höhere `version` als vorher.
5. Volle Suite grün; `rules_get_violations` ohne neuen Befund.

## Nicht in diesem CR

- Das Paket selbst (`--item` Pflicht, `--herkunft` entfällt): CR-SM-528. Die Skill-Tests prüfen Text, sie brauchen das Paket nicht; der Zug liefert beide zusammen (nach dem 2026-12-27, mit BOK-CR-125, CR-GC-1150, CR-GC-1158, Variante A).
- Ein Skill, der selbst ein Item anlegt (`aise item new`): nicht gewollt; die Skills von graphcode rufen aise nicht (CR-GC-1039).
- `se/author-req.md:49` nennt `npx cr new` nur als Befehl, der die graphVersion verschiebt, und ruft es nicht: bleibt.
- Die FAQ-Einträge zu „CR ohne Item“ (`cr-nummer-vergeben`, `cr-umfang-aus-modell`): werden in aise-bok eingearbeitet (BOK-CR-085).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2078, Tiefe 1, Wurzeln: `FUNC-se-plan`, `FUNC-se-bau`, `FUNC-se-conops`, `FUNC-se-fmea`, `FUNC-se-irr`, `FUNC-se-laufzeit`, `FUNC-se-trade`, `FUNC-se-optimize`._

Reichweite: 11 Elemente (FLOW 1, FUNC 10); Blackbox-Rand 1, nicht geoeffnet.

Dateien (realRef, 8):
- .claude/commands/se-bau.md
- .claude/commands/se-conops.md
- .claude/commands/se-fmea.md
- .claude/commands/se-irr.md
- .claude/commands/se-laufzeit.md
- .claude/commands/se-plan.md
- .claude/commands/se-trade.md
- .claude/commands/se/optimize.md

Tests (`graph_tests`, 17):
- tests/se-plan-r21-offen.test.ts
- tests/se-plan.groups.test.ts
- tests/skill-altbestand.test.ts
- tests/skill-automaten.test.ts
- tests/skill-bau-entscheidungen.test.ts
- tests/skill-bau-stopp-nach-rang.test.ts
- tests/skill-bau.test.ts
- tests/skill-cr-ueber-aise.test.ts
- tests/skill-fmea-automaten.test.ts
- tests/skill-fmea-orte.test.ts
- tests/skill-irr-fremde-quellen.test.ts
- tests/skill-laufzeit-antwortweg.test.ts
- tests/skill-optimize-vorlage.test.ts
- tests/skill-plan-meilenstein-je-uc.test.ts
- tests/skill-se-plan-dateigrenze.test.ts
- tests/skill-zugangsliste.test.ts
- tests/vertrag/SCHEMA-skill-text.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
