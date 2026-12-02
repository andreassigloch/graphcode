# CR-GC-1050: FC-02 entfaellt (CR-SM-412): generate.test.ts-Steuerfaelle, steering-graphs-Fixture, decision-texts/rewind-Tests auf UC-03 bzw. andere Stufe-2-Regel umstellen

**Erstellt:** 2026-12-02
**Item:** bok/items/ITEM-2026-937.json (Lane: code)

---

## Root Cause

FC-02 ist mit CR-SM-412 in UC-03 aufgegangen; contracts kennt die Kennung nicht mehr. Drei Tests in graphcode
prüfen sie trotzdem noch. Deshalb laufen die Tests grün, ohne etwas zu prüfen.

Stand 02.12. (graphcode master, Modell v1703):

| Datei | Zeile | Was dort steht |
|---|---|---|
| `tests/fixtures/steering-graphs.ts` | 453 | `case 'FC-02':` neben `case 'UC-03':`; der Zweig wird nie erreicht |
| `tests/rewind.test.ts` | 297 | `expect(fired).not.toContain('FC-02')`; keine Regel feuert FC-02 |
| `tests/decision-texts.test.ts` | 117 | `'FC-02'` in der Liste „keine Architekturregel ist abnehmbar“ |

Die Kommentare in `tests/generate.test.ts` (1017–1128) und `src/loop/generate-step-core.ts` (208, 214) nennen FC-02 als
Geschichte (Rig-Lauf 4, CR-GC-850). Sie bleiben. `tests/fixtures/arch-dry-run.graph.json` ist eine eingefrorene Fixture
und bleibt ebenfalls.

## Solution

Entferne FC-02 an den drei Stellen. UC-03 deckt jede Stelle schon ab: Der Fixture-Zweig trägt `case 'UC-03'`,
der Rewind-Test prüft UC-03 in Zeile 296. Eine Ersatzkennung ist nicht nötig.

## Impact

Nur Tests. Kein Code in `src/`, kein Modellzug. Die Testzahl bleibt gleich.

## Akzeptanz

1. `grep -n "FC-02" tests/fixtures/steering-graphs.ts tests/rewind.test.ts tests/decision-texts.test.ts` liefert nichts.
2. Die drei Testdateien und `tests/generate.test.ts` sind grün.
3. `npm run verify:model:messen` ist gefahren, falls die Messung der Testmenge danach veraltet ist.

---

## Entscheidungen

keine

---

## Umfang laut `graph_impact`

Kein Modellknoten betroffen: Die drei Dateien sind Testdateien. Die Testspur nennt `graph_tests({changeSet})` im Arbeitsordner.
