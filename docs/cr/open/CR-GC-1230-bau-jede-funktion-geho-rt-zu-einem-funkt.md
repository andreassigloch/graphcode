# CR-GC-1230: Bau: Jede Funktion gehört zu einem Funktionsblock

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Teil von CR-GC-1221 (Altbestand richten). Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12, §10.

## Befund

17 modellierte Funktionen haben keinen Funktionsblock. RC-13 behandelt jede davon als eigenen Block; 7 der 60 Befunde kommen nur daher.

## Ziel

Jede Funktion gehört zu genau einem Funktionsblock.

## Umfang

Nur Modell: 17 `compose`-Kanten vom Block zur Funktion. Kein Code. Vorhandene Zuordnungen bleiben.

## Abnahme

`rules_get_violations` mit `scope: "all"`: RC-13 fällt von 60 auf 53, kein neuer Fehler. Keine FUNC ohne Block außer den Blöcken selbst.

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
