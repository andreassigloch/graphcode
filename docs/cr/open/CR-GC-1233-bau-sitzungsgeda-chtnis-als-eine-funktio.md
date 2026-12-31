# CR-GC-1233: Bau: Sitzungsgedächtnis als eine Funktion mit Vertrag

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Teil von CR-GC-1221 (Altbestand richten). Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12, §10.

## Befund

Drei geteilte Zustände liegen nur im Code: Fokus-Gedächtnis (`stagnation.ts`), genannte Punkte (`next-step.ts`), letzter Aufruf der Umbauvorschläge (`umbau-ausloeser.ts`). Vier Funktionen greifen aus drei Modulen darauf zu.

## Ziel

Ein Sitzungsgedächtnis hält alle drei Angaben; es steht mit Vertrag im Modell.

## Umfang

Neue FUNC im Block Gedächtnis; `zugImGedaechtnis` geht im Vorschlag auf, `gedaempft` im Umbauhinweis.

## Abnahme

RC-13 nennt `focusMemoryOf`, `zugImGedaechtnis`, `gedaempft` nicht mehr. Kein geteilter Zustand in `src/loop` außerhalb der neuen Funktion.

## Nicht in diesem CR

Umlagern bestehender Funktionen zwischen Blöcken (ITEM-2026-2130, eigener Schritt). Neue Regeln oder Elementtypen. Veröffentlichung.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/strang/altbestand/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
