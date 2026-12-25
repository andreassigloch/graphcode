# CR-GC-1191: se-plan: 10-Dateien-Grenze je CR entfällt, Ersatz ein CR = ein Thema; Testpflicht bleibt (jede neue Testdatei rot gesehen) — Entscheidung des Autors 25.12., FAQ cr-dateigrenze-zahl nachziehen

**Erstellt:** 2026-12-25
**Item:** bok/items/ITEM-2026-2089.json

---

Befund: `se-plan` schneidet CRs mit höchstens 10 Dateien; die FAQ `cr-dateigrenze-zahl` hält die Zahl fest. Die Grenze zwingt zu Teil-CRs ohne eigenes Thema und zu Folge-CRs, die nur Rest tragen.

Zielbild (Entscheidung des Autors 25.12.):
1. Die 10-Dateien-Grenze je CR entfällt in `se-plan` (und überall, wo sie als Regel steht: se-bau, GRAPHCODE.md, Hook/Prüfung falls vorhanden).
2. Ersatz: ein CR, ein Thema.
3. Die Testpflicht bleibt: jede neue Testdatei eines CR wurde rot gesehen, prüft Verhalten und existiert vor ihrer Bindung.
4. FAQ `cr-dateigrenze-zahl` und `cr-dateigrenze-ausnahme` werden im aise-bok-Chat nachgezogen (nicht in diesem CR).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
