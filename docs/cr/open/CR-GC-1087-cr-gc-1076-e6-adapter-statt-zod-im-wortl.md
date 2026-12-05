# CR-GC-1087: CR-GC-1076 E6: Adapter statt Zod im Wortlaut (aus CR-SM-482)

**Erstellt:** 2026-12-04
**Item:** bok/items/ITEM-2026-1875.json (Lane: graph)

---

**Herkunft:** Spike CR-SM-482 (sigloch-modules), Festlegung des Autors 2026-12-04.

## Änderung

CR-GC-1076, Entscheidung E6 und Abschnitt „Zustände“: „Modi als Zod-Enum“ und „Übergangstabelle als Zod-Vertrag“ ersetzen durch:
Modi und Übergangstabelle stehen im Vertrag der Realisierung (in TypeScript: Zod), gebunden per `realRef`; die Prüfregeln
lesen sie über einen Adapter je Sprache. Keine zweite Beschreibungssprache, kein zweiter Speicherort, kein neues Attribut
(CR-SM-482, Urteil Form: Go). Ein Absatz, kein Code.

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

## Ergebnis (2026-12-05)

Geändert in CR-GC-1076: die Zeile E6 der Entscheidungen, Abschnitt „Zustände“ Punkt 1 bis 4 (jetzt 1 und 2), die Zeile „Zustand, Übergang“ der Tabelle „Nachmodellieren“. Vorher: „Modi als Zod-Enum in einem SCHEMA mit Markierung, Übergangstabelle als Zod-Vertrag“, „Markierung am SCHEMA, dass es ein Modus-Automat ist“, „Rückweg zum `state def` braucht eine Markierung“. Nachher: ein Absatz nach dem Wortlaut oben. Die Begründung der Zeile E6 nennt statt „Markierung Modus-Automat“ die Regeln MA-01 bis MA-04 (CR-SM-483).
`grep` in CR-GC-1076 auf „Zod-Enum“ und „Zod-Vertrag“: kein Treffer. Kein Code; erwartete Dateien (2): diese CR-Datei und CR-GC-1076.

---

## Entscheidungen

keine

## Im Bau entschieden

- **Drei Stellen statt zwei.** Der Auftrag nennt „Modi als Zod-Enum“ und „Übergangstabelle als Zod-Vertrag“; dieselbe Aussage steht in der Tabelle „Nachmodellieren“ („SCHEMA als Zod-Enum“) und als Punkt 4 „Markierung am SCHEMA“. Beide widersprechen „kein neues Attribut“ und sind angeglichen.
- **Der Absatz wird Punkt 1 des Abschnitts,** Punkt 3 (Übergänge als FUNC) wird Punkt 2; die Reihenfolge der Prüfungen darunter bleibt.

