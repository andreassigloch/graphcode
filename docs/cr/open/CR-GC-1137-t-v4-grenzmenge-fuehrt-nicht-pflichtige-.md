# CR-GC-1137: T-V4: Grenzmenge fuehrt nicht pflichtige Symbole getrennt

**Erstellt:** 2026-12-13

---

Entscheidung des Auftraggebers am 2026-12-13: Die Grenzmenge führt Abfragen ohne Fluss, Teile einer modellierten FUNC und Fehlerklassen als „nicht pflichtig", getrennt gezählt wie die festen Werte.

---

## Befund

Nach CR-GC-1132 und CR-GC-1134 fehlen 35 FUNC der Grenzmenge. 28 davon bekommen laut Prüfung am Code keinen Knoten (CR-GC-1132, Tabelle im Befund): 17 Abfragen ohne Fluss, 9 Teile einer modellierten FUNC, 2 Fehlerklassen. Solange sie zur Pflichtmenge zählen, erreicht T-V4 nie 100 %.

## Auftrag

1. **Liste.** Eine Datei `scripts/grenzmenge-nicht-pflichtig.json` nennt je Symbol `datei#Symbol`, die Klasse (`abfrage`, `teil`, `fehlerklasse`), bei `teil` die FUNC, zu der es gehört, und einen Satz Grund. Ein Zod-Schema in `scripts/grenzmenge.mjs` prüft die Datei beim Lesen; eine fehlende oder formfremde Datei bricht die Messung mit Pfad und Feld ab.
2. **Zählung.** Ein Symbol der Liste gehört nicht zur Pflichtmenge FUNC. Der Bericht und das Ergebnis von `messeGrenzmenge` nennen die Zahl je Klasse und die Symbole getrennt, wie heute die festen Werte.
3. **Ratsche.** Ein Eintrag, dessen Symbol keine Grenze mehr kreuzt oder nicht mehr existiert, macht die Messung rot und nennt ihn. Bei `teil` muss die genannte FUNC im Modell stehen und an dieselbe Datei gebunden sein, sonst rot.
4. **Inhalt.** Die Liste trägt die 28 Symbole aus CR-GC-1132 mit Klasse und Grund. Die fünf dort als unklar geführten Symbole kommen nicht in die Liste.
5. **Doku.** `docs/messung/kennzahlen.md`, Größe 8, nennt die Regel.

## Akzeptanz

1. `tests/grenzmenge.test.ts` trägt je einen Fall, der vor der Änderung rot war: Symbol der Liste zählt nicht zur Pflichtmenge; Eintrag ohne kreuzendes Symbol ist rot; `teil` ohne gebundene FUNC ist rot; formfremde Liste bricht ab.
2. `node scripts/grenzmenge.mjs` nennt die Zahl je Klasse; die Pflichtmenge FUNC sinkt um 28.
3. Die Tests, die `scripts/grenzmenge.mjs` laden, sind grün.

## Abgrenzung

- Kein Symbol wird modelliert. Die Pflichtmenge SCHEMA ändert sich nicht.
- Die Liste ist Konfiguration des Messskripts, keine Regel am Gate.

## Dateien

`scripts/grenzmenge.mjs`, `scripts/grenzmenge-nicht-pflichtig.json`, `tests/grenzmenge.test.ts`, `docs/messung/kennzahlen.md`, `scripts/model-test-set.json`.

---

## Ergebnis (2026-12-13)

- 27 Symbole stehen in der Liste: 17 Abfragen, 8 Teile, 2 Fehlerklassen. `readBranchLog` steht nicht darin: Seine FUNC `FUNC-graph-merge-tool` ist an eine andere Datei gebunden.
- FUNC der Grenzmenge: 36 von 44 im Modell, 8 fehlen (vorher 36 von 71). Die acht: `toOntologyGraph`, `writeSnapshotStamp`, `readBranchLog` und die fünf unklaren (`stripViolationContext`, `steerSpaceOf`, `strengesSchema`, `snapshotToGraph`, `codeStateOf`). `HookSystem` ist seit der Bindung von `FUNC-hook-system` an die Methode `runPreCommitHooks` als Hülle gedeckt.
- Die vier neuen Testfälle waren vor dem Bau rot; `tests/grenzmenge.test.ts` läuft mit 22 von 22 grün.

## Im Bau entschieden

- `messeGrenzmenge(REPO, nichtPflichtigPfad)` nimmt den Pfad der Liste als zweiten Parameter. Ohne Pfad gibt es keine Liste, damit fremde Repos und die Wegwerf-Repos der Tests nicht brechen. Ist ein Pfad genannt und die Datei fehlt, bricht die Messung ab.
- `scripts/messung.mjs` und `scripts/schlupf-aus-ci.mjs` übergeben den Pfad, damit beide Rechenstellen gleich zählen. `messung.mjs` urteilt T-V4 „nicht bestanden", wenn die Liste einen Verstoß hat.
- Ein doppeltes Symbol in der Liste bricht ab.
- Die Grundsätze je Eintrag stammen aus der Prüfung am Code in CR-GC-1132.

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Zählen Abfragen ohne Fluss, Teile einer modellierten FUNC und Fehlerklassen zur Pflichtmenge der Grenzmenge? | Nein. Sie stehen mit Klasse und Grund in `scripts/grenzmenge-nicht-pflichtig.json` und werden getrennt gezählt. Ein Eintrag, dessen Symbol keine Grenze mehr kreuzt, macht die Messung rot. | Entscheidung des Auftraggebers am 2026-12-13; FAQ `was-ins-modell-code`, `zwei-func-ein-symbol`. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
