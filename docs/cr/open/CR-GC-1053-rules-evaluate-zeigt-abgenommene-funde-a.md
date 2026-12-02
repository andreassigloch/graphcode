# CR-GC-1053: rules_evaluate zeigt abgenommene Funde (acceptedFindings) identisch wie offene - Ziel keine Warnung nicht pruefbar; accepted je Fund markieren und getrennt zaehlen

**Erstellt:** 2026-12-02
**Item:** bok/items/ITEM-2026-748.json (Lane: code)

---

## Root Cause

`rules_evaluate` und `rules_get_violations` (`src/projections/report.ts`) geben abgenommene Befunde (acceptedFindings,
CR-SM-349, CR-GC-594) wie offene aus. Weder der einzelne Befund noch die Zählung trennt sie. Das Ziel „keine Warnung“
ist damit an der Antwort nicht prüfbar. CR-GC-742 hat nur das Stufenziel korrigiert (`src/kernel/measure/focus-set.ts:106`).

## Solution

Die Antwort beider Werkzeuge trennt abgenommene Befunde:
- Ein Befund gilt als abgenommen, wenn seine Regel abnehmbar ist (`ABNEHMBAR`, `src/loop/decisions.ts`) und sein Träger
  sie in `acceptedRuleIds` führt. Das ist dieselbe Bedingung wie in `focus-set.ts:106`; die Rechnung steht danach an einer
  Stelle und beide rufen sie.
- Die Antwort zählt offene und abgenommene Befunde getrennt und markiert jeden abgenommenen Befund.
- Der Vertrag `RuleViolationSchema` in contracts bleibt unverändert. Die Trennung steht in der Antwort von graphcode,
  nicht am einzelnen Befund-Vertrag.

## Impact

`src/projections/report.ts`, die gemeinsame Bedingung (aus `focus-set.ts` herausgezogen), Tests. Gilt für jeden
`detail`-Wert. CR-GC-1057 (Standard `grouped`) baut danach auf derselben Datei; dieser CR geht vor.

## Akzeptanz

1. Ein Test mit einem Träger, der eine abnehmbare Regel abgenommen hat, erwartet den Befund markiert und getrennt
   gezählt; vor dem Fix rot.
2. Ein nicht abnehmbarer Befund am selben Träger bleibt offen, auch wenn er in `acceptedFindings` steht.
3. Testspur grün, danach volle Suite über `aise integrate`.

## Entscheidungen

keine

---

## Umfang laut `graph_impact`

Code: `src/projections/report.ts`, `src/kernel/measure/focus-set.ts`, Tests. Kein Modellknoten neu.
