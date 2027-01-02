# CR-GC-1272: graph_context, graph_impact und graph_expand nehmen uid

**Erstellt:** 2027-01-02

---

## Befund

Vier Lesewerkzeuge nehmen denselben Wert unter drei Namen (`src/surface/read.ts`): `graph_get_node` `uid` (Zeile 49), `graph_impact` `id` (79), `graph_expand` `handle` (84), `graph_context` `id` (90). Am 2026-12-31 scheiterte ein Aufruf von `graph_context` mit `uid`.

## Ziel

Alle Lesewerkzeuge nehmen die Kennung eines Knotens als `uid`.

## Umfang

- `src/surface/read.ts`: Eingaben von `graph_context`, `graph_impact` und `graph_expand` in einem Zug auf `uid`, ohne Übergang mit beiden Namen. Beschreibungen nachziehen.
- Aufrufer: Skill `.claude/commands/se-fmea.md:27`, Skripte, Tests, Vertragstests, Hilfetexte; vollständige Liste vor dem Bau mit `graph_impact` und einer Suche über die Familie.
- Modell: die Schemas der drei Anfragen.

## Abnahme

- [ ] Jedes der drei Werkzeuge nimmt `uid` und lehnt den alten Namen mit Meldung ab.
- [ ] Kein Skill, Skript oder Test der Familie nutzt den alten Namen.

## Nicht in diesem CR

- Die Veröffentlichung: Sie braucht die Freigabe des Autors und geht im nächsten Zug mit.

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
