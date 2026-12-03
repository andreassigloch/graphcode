# CR-GC-1069: se:author-req — der Satz zur Klammer am Zeilenende folgt CR-SM-446

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1581.json (Lane: code)

## Root Cause

`.claude/commands/se/author-req.md:22` sagt: „Never end a description with a bracket — … the Format-E line reads a bracket
at the end of a line as attributes and drops it from the text.“ Seit CR-SM-446 (graph-api-core, `format-e-codec.ts:33-41`,
`isAttrBlock`) ist eine Klammer am Zeilenende nur dann ein Attributblock, wenn jedes Glied die Form `schluessel:wert` hat.
Die Korrektur ist mit graph-api-core 6.1.0 ausgeliefert (2026-11-23); graphcode verlangt `^6.1.0` und hat 6.1.0 installiert.
Der Skill verbietet damit eine Parameterklammer wie `[limit ≤ 100]` am Satzende, die heute erhalten bleibt.

## Solution

Der Satz wird enger: Eine Beschreibung endet nicht mit einer Klammer der Form `[schluessel:wert]`, weil Format-E sie als
Attribute liest (CR-SM-446 nennt das als Preis der Variante A). Eine Parameterklammer am Satzende ist erlaubt; der Satz
schließt trotzdem mit einem Punkt. Die Skill-Version steigt, der Konformanztest des Skills zieht nach.

## Impact

Ein Skill und sein Test. Den FAQ-Eintrag `systemparameter` gleicht die FAQ-Pflege in aise-bok danach an.

## Akzeptanz

1. Ein Test schreibt eine REQ, deren Beschreibung mit `[limit ≤ 100]` endet, durch das Gate und liest den Text unverändert zurück.
2. Der Konformanztest von se:author-req ist grün.

---

## Entscheidungen

keine
