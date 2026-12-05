# CR-GC-1104: se-bau: Konflikt im Modell beim Aufsetzen mit graphcode merge loesen

**Erstellt:** 2026-12-05
Entscheidung des Autors, 2026-12-05

---

## Befund

se-bau Version 14 sagt beim Konflikt in docs/graph: stoppe und melde. Am 2026-12-05 hielten zwei Koordinatoren deshalb an. Das Verfahren mit graphcode merge löste beide Konflikte (bok BOK-CR-117, docs/governance/STRANG.md).

## Zielbild

se-bau nennt die Schritte aus STRANG.md: Protokoll sichern, Snapshot des Hauptzweigs übernehmen, Store neu laden, graphcode merge, Export. Gestoppt wird nur, wenn graphcode merge einen Zug ablehnt. Dazu der Hinweis: Eine neue Testdatei wird vor der vollen Suite mit verify:model:messen gemessen.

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
