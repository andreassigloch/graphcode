# CR-GC-1102: se-fmea: Tabelle Modus mal Ereignis als Fehlerliste

**Erstellt:** 2026-12-05
Arbeitsvorbereitung 2026-12-05, Strang Automat

---

## Befund

CR-SM-486 verlangt, die Tabelle Modus × Ereignis eines Automaten in der FMEA als Fehlerliste zu nutzen ("in CR-GC-1086 aufnehmen oder eigenes Item"). `se-fmea` nennt heute keinen Automaten.

## Zielbild

`se-fmea` liest je SCHEMA mit Modus-Automat die Tabelle aus `graph_get_node` (`modeMachine`) und führt jede offene Zelle und jeden Übergang in einen unsicheren Zustand als Fehlerart. Ein Wortlaut-Test pinnt den Schritt.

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
