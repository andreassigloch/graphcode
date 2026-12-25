# CR-GC-1196: graphcode übernimmt contracts mit RC-15 (CR-SM-539): Katalogzahlen in tests/evaluation.rule-catalog.test.ts (3 Fälle) nachziehen, Lieferant liveTestCases ggf. mit CR-GC-1194

**Erstellt:** 2026-12-25
**Item:** bok/items/ITEM-2026-2095.json

---

## Befund

CR-SM-539 bringt RC-15 in den Regelkatalog von contracts (warning „passed auf fehlender/todo-only-Datei", Signatur `(graph, CodeFacts)`, RULES_VERSION 54.8.0).
Wer contracts über den Link des Strangs liest (strang/vertraege/sigloch-modules), sieht RC-15 schon. Dort sind 3 Fälle in
`tests/evaluation.rule-catalog.test.ts` rot (Zeilen 173, 229, 259): `expected [ 'BQ-01', … (23) ] to deeply equal [ … (22) ]`.
Ursache: die Liste `NOT_IN_GATE` (Zeile 61-65) endet bei RC-14. RC-15 läuft wie RC-01..RC-14 nicht im Gate, weil `evaluateAllRules` keine CodeFacts hat.
Gesehen beim Bau von CR-GC-1190 (dort als offen benannt, Autor 25.12.: Katalogzahlen in eigenem CR).

## Zielbild

1. `NOT_IN_GATE` trägt RC-15, mit Zeile im Kopfkommentar („CR-SM-539: RC-15 … ebenso — Signatur `(graph, CodeFacts)`"). Prüfen, ob die zweite Liste
   „wirklich NICHT AUSGEWERTET" (CR-GC-442) RC-15 ebenfalls braucht: wertet der Report-Pfad RC-15 aus, gehört sie nicht hinein.
2. Andere Tests mit Katalogzahlen finden, die RC-15 verschiebt (Regelanzahl, Profile, Stufen): `graph_tests` mit dem Kataloginhalt, nicht von Hand raten.
3. Reihenfolge: Ohne Link liest graphcode `@sigloch/contracts ^12.23.0` aus der Registry, ohne RC-15. Der CR hängt deshalb erst ein, wenn das
   contracts-Release mit CR-SM-539 da ist, und hebt im selben Commit die Untergrenze in package.json. Vorher wäre master rot.
4. Lieferant `liveTestCases` (conformance.ts:110-125) gehört zu CR-GC-1194, nicht hierher.

## Abnahme

1. `tests/evaluation.rule-catalog.test.ts` grün gegen contracts mit RC-15; rot gesehen gegen denselben Stand ohne die Änderung (heute schon rot über den Link).
2. verify:code der Änderung grün, keine weitere Katalogzahl rot.
3. package.json fordert die contracts-Version mit RC-15.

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
