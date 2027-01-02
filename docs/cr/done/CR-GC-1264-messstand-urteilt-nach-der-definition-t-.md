# CR-GC-1264: Messstand urteilt nach der Definition: T-V4 mit Marke Bau und RC-13, T-V2 ohne Schwelle

**Erstellt:** 2027-01-02

---

## Befund

- Der Messstand urteilt bei T-V4 anders als seine Definition (`docs/messung/testdefinitionen.md:59`): `scripts/messung.mjs` verlangt `kongruent`, also gar keinen RC-Befund, und fragt die Marke Bau nicht ab. Die Definition verlangt Marke Bau erreicht, Bindung 100 %, kein Befund von RC-13, Grenzmenge 100 %.
- Der Wert nennt nicht, was die Marke Bau hält. Die Bindung wird gerundet verglichen: 299 von 300 gälte als 100 %.
- `scripts/grenzmenge.mjs` leitet den Namen der Modelldatei aus dem Ordnernamen ab. Im Nachtlauf heißt der Ordner `wt`: Die Messung findet kein Modell und meldet 0/0, was als „100 %“ zählt. Gemessen am Stand 6e35e2cd im Hauptordner: 45/53.
- T-V2 steht als „nicht bestanden“ im Stand, obwohl die Größe seit CR-GC-1175 ohne Ziel gemessen wird (Autor, 24.12.2026). Der Text sagt „> 5“, gezählt wird ab 5.

## Ziel

- T-V4 besteht genau dann, wenn die vier Bedingungen der Definition erfüllt sind; der Wert nennt die Halter der Marke Bau.
- Die Grenzmenge liest in jedem Arbeitsordner dasselbe Modell; eine leere Pflichtmenge zählt bei T-V4 nicht als bestanden.
- T-V2 steht „ohne Schwelle“.

## Umfang

- `scripts/messung.mjs`, `scripts/grenzmenge.mjs`, `tests/messung.test.ts`, `tests/grenzmenge.test.ts`. Keine Änderung an `src/` und keine an Regeln.

## Abnahme

- `tests/grenzmenge.test.ts`: gleicher Wert bei abweichendem Ordnernamen; ohne Modelldatei bleibt der Zustand leer.
- `tests/messung.test.ts`: je Bedingung von T-V4 ein Fall, der das Urteil kippt; T-V2 ohne Schwelle.
- `node scripts/grenzmenge.mjs` nennt im Hauptordner und in einem Arbeitsordner mit anderem Namen dieselbe Zahl.

## Nicht in diesem CR

- Die Lücken selbst (8 Verträge ohne Modell, die Halter der Marke Bau): eigener CR.
- T-E1 „nicht gemessen“ im Nachtlauf: Das Protokoll `.graphcode/cr-messung.jsonl` fehlt dort (CR-GC-1162).
- `docs/messung/stand.md` schreibt der nächste Lauf von `npm run messung`.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine.

## Im Bau entschieden

- Die Bindung gilt nur ohne Rundung als voll: 205 von 206 zählte vorher als 100 %.
- Eine leere Pflichtmenge besteht T-V4 nicht.
- Den Pfad des Modells liefert `snapshotPfad` aus dem Paket, keine eigene Ableitung aus dem Ordnernamen.
- Der CR nennt keinen Knoten als Umfang (CR-R01 bleibt stehen): Die Messskripte stehen nicht im Modell, und ein fremder Knoten wäre eine falsche Angabe.
- Abnahme mit anderem Ordnernamen geprüft am 2027-01-02: 45 von 53 in beiden Ordnern.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
