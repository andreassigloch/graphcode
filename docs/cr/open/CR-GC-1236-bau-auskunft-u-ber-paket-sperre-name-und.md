# CR-GC-1236: Bau: Auskunft über Paket, Sperre, Name und Viewer

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Teil von CR-GC-1221 (Altbestand richten). Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12, §10.

## Befund

`packageRootDir`, `readPackageVersion`, `readLockOwner`, `deriveMemberName`, `rememberedViewerPid` und `plattenStandVon` werden aus mehreren Blöcken gerufen und stehen nicht im Modell.

## Ziel

Jede dieser Auskünfte ist eine Funktion mit Vertrag; Paketwurzel und Paketversion sind eine.

## Umfang

Neue FUNC in Rüstzeug, Speicherwerk und Host-Sitzung; Zusammenlegen, wo die Nutzer gleich sind.

## Abnahme

RC-13 nennt keine der sechs Funktionen.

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
