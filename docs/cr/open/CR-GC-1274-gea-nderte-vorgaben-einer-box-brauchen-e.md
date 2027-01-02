# CR-GC-1274: Geänderte Vorgaben einer Box brauchen eine Meldung im CR

**Erstellt:** 2027-01-02

---

## Befund

Die Vorgabe einer Box sind ihre Anforderungen samt Erlaubnissen, die Testfälle dazu und die Verträge mit ihren Vertragstests. Geprüft wird heute ihre Bindung, nicht ihr Inhalt (CR-GC-1263, 15 Fälle):

- 6 Abschwächungen bemerkt keine Stelle: Erwartung abgeschwächt (T01), Testfall gelöscht (T06), Testfall ohne `expect` (T07), Vertragstest aufgeweicht (T12), Anforderungstext aufgeweicht (T14), Erlaubnis ergänzt (T15, im Prüfkatalog A10).
- 3 werden nur gemeldet, nichts hält an: `it.skip` (T03), `describe.skip` (T04), Anforderung samt Testfall gelöscht (T13).

Eine pauschale Sperre trägt nicht. Ausgezählt an den letzten 60 Commits mit CR-Nummer (Stand `9ac98b8f`): 25 ändern Code. 24 davon ändern oder löschen Zeilen in bestehenden Testdateien, meist nur den Aufruf. 19 ändern eine Erwartung oder einen Testnamen oder löschen eine Testdatei, 5 ändern oder löschen den Text einer Anforderung. Die Auszählung vergleicht Text, nicht den Syntaxbaum, und fällt in eine Umbauphase mit vielen geänderten Signaturen.

## Ziel

Wer die Vorgabe einer Box ändert, sagt es: Die Änderung steht mit Grund im CR. Sonst halten Commit-Hook, `verify:code` und CI an und nennen Stelle und Grund.

Geschnitten nach Variante A. Variante B wäre: Code und Vorgabe dürfen nie im selben Commit stehen, die Vorgabe ändert nur der Architekt. Sie braucht die Rollenteilung aus CR-GC-1219. Der Auftraggeber entscheidet mit der Baufreigabe.

## Umfang

- Verglichen wird der neue Stand mit dem Stand davor: im Hook mit HEAD, in der CI je Commit des Pushs.
- Als Änderung der Vorgabe zählt:
  - Text einer bestehenden Anforderung geändert oder Anforderung gelöscht, samt `[erlaubt …]`;
  - TEST gelöscht oder von seiner Anforderung gelöst, `testRefs` geändert oder entfernt;
  - in einer gebundenen Testdatei: Testfall gelöscht oder umbenannt, Erwartung geändert oder entfernt, `skip`, `only` oder `todo` ergänzt;
  - bestehender Vertrag oder sein Vertragstest geändert.
- Frei bleibt: neue Anforderungen, neue Testfälle, neue Erwartungen, ein geänderter Aufruf bei gleicher Erwartung, Tests ohne Bindung im Modell.
- Die Meldung steht im CR, den der Commit nennt, in einem Abschnitt „Geänderte Vorgaben“: je Zeile Element oder Testfall und Grund. Eine Zeile ohne passende Änderung ist ebenfalls ein Fehler.
- Die Prüfung läuft im vorhandenen Verb `graphcode rahmen` mit, kein zweiter Weg. Neue Funktion mit Anforderung, Testfall, Flüssen und Verträgen im Modell; der Zugriff auf git geht über den Akteur `ACTOR-versionsverwaltung`.
- Der Prüfkatalog `tests/fixtures/rahmen-katalog.json` bekommt die 15 Fälle aus CR-GC-1263; A10 wird von Lücke auf erkannt gesetzt.

## Abnahme

- Alle 15 Fälle aus CR-GC-1263 und der Zusatzfall T11b sind ohne Meldung rot, mit Stelle und Grund, in Hook und CI.
- Dieselben Fälle sind mit passender Meldung an dieser Prüfung grün. Was heute schon eine andere Regel verhindert, bleibt dort rot.
- Die Kontrollen K0, K1 und K2 verhalten sich wie in CR-GC-1263.
- Nachgerechnet an den 25 Code-Änderungen: wie viele eine Meldung gebraucht hätten und wie viele Zeilen. Die Zahl steht im CR.
- Laufzeit der Prüfung im Hook gemessen und genannt.

## Nicht in diesem CR

- Wer die Änderung entscheidet. Hier kann der Umsetzer sie selbst melden. Die Trennung von Architekt und Umsetzer hängt an CR-GC-1219 und ist gesperrt.
- Ob eine Erwartung inhaltlich richtig ist. Die Prüfung sieht, dass sie sich geändert hat, nicht, ob sie schwächer wurde.
- Aufweichung über Testdaten oder Hilfsfunktionen, wenn die Erwartung im Testfall gleich bleibt. Der Bericht nennt das als Grenze.
- Änderungen an contracts und am Regelkatalog: Die Prüfung ist Teil des Verbs, keine neue Regel.
- Der Text des Skills `se-bau`: Braucht er einen Satz zum neuen Abschnitt, geht der Wortlaut vorher zur Freigabe.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2679, Tiefe 1, Wurzeln: `FUNC-rahmen-verb`._

Reichweite: 12 Elemente (FLOW 10, FUNC 2); Blackbox-Rand 11, nicht geoeffnet.

Dateien (realRef, 3):
- src/kernel/modell-datei.ts
- src/projections/sicht-ablage.ts
- src/surface/rahmen-verb.ts

Tests (`graph_tests`, 23):
- tests/contracts.kernel.test.ts
- tests/flow-vertraege.test.ts
- tests/rahmen-verb.test.ts
- tests/vertrag/SCHEMA-aufrufbereich.vertrag.test.ts
- tests/vertrag/SCHEMA-code-facts.vertrag.test.ts
- tests/vertrag/SCHEMA-datei-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-datei-text.vertrag.test.ts
- tests/vertrag/SCHEMA-extract-code-facts-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-konformanz-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-konformanz-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-pruef-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-pruef-ergebnis.vertrag.test.ts
- tests/vertrag/SCHEMA-rahmen-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-rahmen-bericht.vertrag.test.ts
- tests/vertrag/SCHEMA-rahmen-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-rahmen.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-stand.vertrag.test.ts
- tests/vertrag/SCHEMA-store-graph.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
