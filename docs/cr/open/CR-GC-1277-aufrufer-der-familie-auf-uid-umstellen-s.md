# CR-GC-1277: Aufrufer der Familie auf uid umstellen, sobald CR-GC-1272 veröffentlicht ist

**Erstellt:** 2027-01-02
CR-GC-1272, offene Abnahme 2

---

## Befund

Mit CR-GC-1272 nehmen `graph_context`, `graph_impact` und `graph_expand` nur noch `uid`; `id` und `handle` werden abgelehnt. Andere Repos der Familie rufen noch mit dem alten Namen auf. Sie brechen, sobald sie die nächste Fassung von graphcode einziehen:

- `graph-view-edit`: `tests/impact-slice-parity.test.mjs:45` und `:58` rufen `graph_impact` mit `{ id }`.
- `todo-local`: `.opencode/prompts/bauen.md:10`, `:41`, `:45` und `modellieren.md:69` nennen `id`.
- Ausgerollte Kopien des Skills `se-fmea` (Zeile 27, in alten Ständen Zeile 25) in rund 25 Repos.

## Ziel

Jeder Aufrufer der Familie nutzt `uid`, sobald sein Repo die Fassung mit CR-GC-1272 einzieht.

## Umfang

- `graph-view-edit`: Test im selben Commit umstellen, der die neue Fassung einzieht.
- `todo-local`: die vier Stellen in den Prompts umstellen.
- Skill-Kopien: kommen mit `graphcode update` beim Einziehen; nur prüfen, nicht von Hand ändern.

## Abnahme

- [ ] Die Suite von `graph-view-edit` ist gegen die neue Fassung grün.
- [ ] Eine Suche über die Repos der Familie findet keinen Aufruf der drei Werkzeuge mit `id` oder `handle`; ausgenommen sind Archive, Modell-Fixtures und stillgelegte Testordner.

## Nicht in diesem CR

- Die Veröffentlichung: Sie braucht die Freigabe des Autors. Dieser CR beginnt danach.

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
