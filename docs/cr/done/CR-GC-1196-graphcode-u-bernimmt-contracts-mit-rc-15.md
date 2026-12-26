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

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- `NOT_IN_GATE` um `RC-15` ergänzt, Kopfkommentar um die Zeile CR-SM-539 / CR-GC-1196. Rot vorher: 3 Fälle, `(23)` gegen `(22)`; grün nachher: 8 von 8.
- `SKIPPED_RULES` (CR-GC-442) bleibt unverändert: RC-15 steht im Konformanz-Katalog (`conformance-rules.ts`, Profil `conformance`), und der Filter nimmt jede Regel dieses Profils heraus. RC-15 verhält sich damit wie RC-01..RC-14; der Test ist ohne weitere Änderung grün.
- `package.json` und `package-lock.json`: `@sigloch/contracts` von `^12.23.0` auf `^12.24.0` (Wurzelangabe und Eintrag `node_modules/@sigloch/contracts`: version, resolved, integrity aus `npm view @sigloch/contracts@12.24.0 dist`), von Hand, ohne `npm install`, damit der Link des Strangs bleibt. `npm ls` meldet wegen des Links `12.23.0 invalid "^12.24.0"`: die `package.json` des verlinkten Ordners trägt noch 12.23.0, der Quelltext enthält RC-15.
- `docs/project/systemmodell-in-bildern.html`: die Katalogmarken der Seite nachgezogen (rules-version 54.7.0 auf 54.8.0, Regeln 88 auf 89 an beiden Stellen, Regeln je Stufe max 16 auf 17), weil `tests/systemmodell-in-bildern.katalog.test.ts` (2 Fälle) durch RC-15 rot wurde; Werte aus dem Katalog gelesen, nicht geraten. Test danach 8 von 8 grün.
- Koordinator: `verify:model:messen` für tests/evaluation.rule-catalog.test.ts nachgeholt; verify:code mit dem ChangeSet des CR fuhr die volle Suite (package-lock): 486/487 grün, rot nur distribution (Vorbestand).
- Keine weitere Katalogzahl rot: `graph_tests` liefert für den ChangeSet keine Spur (0 Knoten); ersatzweise Suche nach `RC-14`/`ALL_RULE_DEFS` in tests/ und die volle Suite.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

Testspur: `graph_tests({changeSet: [tests/evaluation.rule-catalog.test.ts, package.json]})` liefert `impactedNodes 0`, `impactedTests 0`, keine Dateien. Gefahren wurden deshalb die Datei selbst, die Fundstelle tests/systemmodell-in-bildern.katalog.test.ts, `verify:code` und die volle Suite.

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
