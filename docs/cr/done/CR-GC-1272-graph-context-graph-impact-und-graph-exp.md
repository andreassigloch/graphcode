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

- [x] Jedes der drei Werkzeuge nimmt `uid` und lehnt den alten Namen mit Meldung ab.
- [ ] Kein Skill, Skript oder Test der Familie nutzt den alten Namen. In graphcode erfüllt; der Rest hängt an der veröffentlichten Fassung und liegt in CR-GC-1277.

## Nicht in diesem CR

- Die Veröffentlichung: Sie braucht die Freigabe des Autors und geht im nächsten Zug mit.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Der alte Name wird am Eingabeschema selbst abgelehnt, nicht erst an der MCP-Grenze. So gilt die Meldung auch für Aufrufe ohne diese Grenze (Host-Socket, Skripte). Jedes unbekannte Feld wird dort abgelehnt, und die Meldung nennt das Feld und `uid`.
- Die Antwort von `graph_expand` behält ihr Feld `handle`, und `graph_impact` und `graph_context` behalten `rootId`. Der CR ändert die Eingaben; `handle` spiegelt die übergebene `uid`.
- Die drei Testfälle stehen in einer Schleife mit `it(`, nicht in `it.each`: Der Ergebnis-Eingang (CR-GC-1194) erkennt `it.each` nicht als lebenden Fall und nimmt sonst kein `passed` an.
- Die zweite Abnahme bleibt offen: In diesem Repo nutzt kein Skill, Skript oder Test den alten Namen mehr. Andere Repos der Familie nutzen ihn noch (ausgerollte Kopien von `se-fmea`, `todo-local`, ein Test in `graph-view-edit`). Sie hängen an der veröffentlichten Fassung und ändern sich erst mit ihr.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
