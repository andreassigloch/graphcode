# CR-GC-1080: se-bau und se-umbau gegen Überbauen (sechs Anweisungen), danach A/B-Messung

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1754.json (Lane: code)

---

## Root Cause

se-bau (heute Version 11, seit CR-GC-1071) und se-umbau (Version 5) sagen nicht, was ein Umsetzer weglassen soll. Ein Vergleich mit der Ponytail-SKILL.md (MIT) am 01.12. ergab sechs fehlende Anweisungen; `~/.claude/CLAUDE.md` deckt nur einen Teil von Punkt 2. Ein bewusst stehen gelassener Parallelpfad braucht bisher nur einen Satz statt einer Item-ID (ITEM-2026-526, zusammengelegt).

## Solution

se-bau (Umsetzer) bekommt:
1. **Leiter vor dem Schreiben:** Quelle der Datenart, dann Standardbibliothek oder Plattform, dann installierte Abhängigkeit, dann eigener Code. Keine neue Abhängigkeit für ein paar Zeilen.
2. **Nichts Ungefragtes:** keine Abstraktion, kein Wrapper, keine Option, keine Konfiguration, kein Code für später. Ausnahme: ein PARAM aus der Anforderung; die Werteklassen gelten weiter.
3. **Abschlussbericht:** neben „Annahmen:“ auch „Nicht geprüft:“ und „Risiko:“, je mit „keine“, wenn leer.
4. **Abkürzung im Code:** `shortcut: <Grenze>, ITEM-…`; ohne Item-ID keine Abkürzung.
5. **Unit-Test-Auslöser:** neue Verzweigung, Schleife, Parser, Geld- oder Sicherheitslogik; Triviales ohne Test.

se-umbau bekommt:
6. **Bugfix:** vorher alle Aufrufer über `graph_impact`, Ursache einmal im gemeinsamen Code; verschobener Code behält Fehlerbehandlung und Validierung.

Nicht übernommen: Stufen lite/full/ultra, Aktivierung in jeder Sitzung, Einzeiler-Regel. Die Versionen steigen auf se-bau 12 und se-umbau 6 (im CR zuerst 11; 11 war schon durch CR-GC-1071 vergeben).

**Messung danach (A/B):** se-bau 11 gegen 12 an mehreren CRs mit Code-Lane; gemessen werden Zeilen und Wachstum (Heatmap), Nacharbeit, Rückfragen und Annahmen im Bericht, Ablehnungen am Gate. Hält der Effekt nicht, geht se-bau auf 11 zurück. Der Messaufbau wird vor dem ersten Lauf festgelegt (FAQ `spike-aufbau-vorab`), als eigener CR in graphanalyze: CR-GA-006.

## Impact

Zwei Skills und ihr Konformanztest; ~3 Dateien. Jeder Umsetzer der Familie arbeitet danach mit den neuen Anweisungen.

## Akzeptanz

1. se-bau 12 und se-umbau 6 enthalten die sechs Anweisungen (Konformanztest).
2. Volle Suite grün über `aise integrate`.
3. Der CR für die A/B-Messung ist angelegt.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Gilt eine Abkürzung im Code ohne Item-ID? | Nein: `shortcut: <Grenze>, ITEM-…`. | Aus ITEM-2026-526 und ITEM-2026-1754, Item vom Autor am 2026-12-01 angelegt. |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
