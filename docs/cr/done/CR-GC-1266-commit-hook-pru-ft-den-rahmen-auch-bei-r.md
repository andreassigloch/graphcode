# CR-GC-1266: Commit-Hook prüft den Rahmen auch bei reinem Modell-Commit

**Erstellt:** 2027-01-02

---

## Befund

Der Commit-Hook soll den Code auch bei einem reinen Modell-Commit gegen den Rahmen prüfen (CR-GC-1257): Nimmt das Modell eine Erlaubnis weg, ist ein bestehender Zugriff ab da unerlaubt. Das tut er nicht. `scripts/githooks/pre-commit` liest in Zeile 95 `$gc_root`, gesetzt wird die Variable aber nur im Zweig davor, der eine gestagte `.ts`-Datei verlangt. Ohne `.ts` meldet der Hook `gc_root: unbound variable`, der Vergleich schlägt fehl, `rahmen` läuft nicht, und der Commit geht durch. Gefunden in der Messung CR-GC-1263 (Fälle T14 und T15). Die CI fängt den Fall, erst nach dem Push.

## Ziel

Ein Commit, der nur das Modell ändert, wird gegen den Rahmen geprüft und bricht bei einem Verstoß ab.

## Umfang

- `scripts/githooks/pre-commit`: `gc_root` einmal vor allen Zweigen setzen; die drei bisherigen Zuweisungen (im `.ts`-Zweig, in (2c) und in (4)) entfallen.
- `tests/rahmen-verb.test.ts`: ein Fall mit echtem Hook, echtem Verb und echtem `git commit` in einem Wegwerf-Repo.
- Modell: unverändert; `TEST-rahmen-verb` trägt die Testdatei schon.

## Abnahme

- Ein Commit, der nur `docs/graph/` enthält und dessen Code einen unerlaubten Zugriff hat, scheitert und nennt ihn. Vor der Korrektur ist dieser Testfall rot.
- Keine Meldung `unbound variable`.

## Nicht in diesem CR

- Die Lücken bei Testfällen und Anforderungen (A10): eigener Auftrag nach CR-GC-1263.

---

## Entscheidungen

keine

## Im Bau entschieden

- **Eine Zuweisung statt drei:** `gc_root` stand an drei Stellen gleich; die mittlere kam zu spät für den Rahmenvergleich.
- **Rot zuerst:** Der neue Testfall war vor der Korrektur rot (`unbound variable`, der Commit ging durch), danach grün.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/strang/hook-rahmen/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
