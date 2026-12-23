# CR-GC-1173: Engstellen-Ratsche ausbauen — parallele Pfade beim Entstehen verhindern (ITEM-2026-525 aus dem ruhenden Optimizer herauslösen)

**Erstellt:** 2026-12-23
**Item:** bok/items/ITEM-2026-2075.json

---

Konzept: `bok/docs/konzept/engstellen-statt-aehnlichkeit.md`

## Befund
`tests/engpass-ein-leser.test.ts` führt 2 Engstellen. CR-GC-637 nennt 96 Kandidaten (Werte mit mindestens zwei Importeuren).

## Zielbild
Ein zweiter Weg zu einer Engstelle macht den Test in dem CR rot, der ihn anlegt.

## Umfang
1. Kandidatenliste am heutigen Stand neu erzeugen und sichten. Aufgenommen wird nur, wo ein zweiter Aufrufer eine zweite
   Auslegung derselben Sprache, desselben Vertrags oder desselben Speichers wäre. Bloße Wiederverwendung ist keine Engstelle.
2. Die echten Engstellen in die vorhandene Liste `ENGPAESSE` eintragen, je mit `warum`.
3. Kein neues Werkzeug, keine neue Regel, keine Ähnlichkeitssuche.
4. Findet die Sichtung einen bestehenden zweiten Weg: Item anlegen, nicht nebenbei umbauen.

## Akzeptanz
1. Je neuer Engstelle war der Test mit einem eingeschmuggelten zweiten Aufrufer rot.
2. Der CR nennt je Kandidat das Urteil: aufgenommen oder nicht, mit Grund in einem Halbsatz.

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
