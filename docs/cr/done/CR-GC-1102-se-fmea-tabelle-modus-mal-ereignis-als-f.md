# CR-GC-1102: se-fmea: Tabelle Modus mal Ereignis als Fehlerliste

**Erstellt:** 2026-12-05
Arbeitsvorbereitung 2026-12-05, Strang Automat

---

## Befund

CR-SM-486 verlangt, die Tabelle Modus × Ereignis eines Automaten in der FMEA als Fehlerliste zu nutzen ("in CR-GC-1086 aufnehmen oder eigenes Item"). `se-fmea` nennt heute keinen Automaten.

## Zielbild

`se-fmea` liest je SCHEMA mit Modus-Automat die Tabelle aus `graph_get_node` (`modeMachine`) und führt jede offene Zelle und jeden Übergang in einen unsicheren Zustand als Fehlerart. Ein Wortlaut-Test pinnt den Schritt.

## Ergebnis (2026-12-05)

`se-fmea` Version 18: neue Quelle G in Step 4 (die sieben Quellen). Sie liest `modeMachine` aus `graph_get_node` am SCHEMA und führt jede offene Zelle (MA-01) und jeden Übergang in einen Modus ohne Weg zum sicheren Modus (MA-04) als Fehlerart. Je Zeile, je `ignored`-Paar und je Modus nennt sie als Kandidaten (CR-SM-486). Ein SCHEMA ohne `modeMachine` ist kein Befund. Test: `tests/skill-fmea-automaten.test.ts` (8 Fälle, vor dem Text 7 rot).

## Im Bau entschieden

„Unsicherer Zustand“ ist der Modus, den MA-04 meldet. Der CR nennt keine andere Messgröße, und die Regel liefert sie schon; eine eigene Rechnung im Skill widerspräche `skill-keine-eigene-rechnung`.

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
