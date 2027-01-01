# CR-GC-1257: Rahmen je Box aus dem Modell: nur Erlaubtes benutzbar, Adapter je Sprache mit gleichem Prüfkatalog

**Erstellt:** 2026-12-31
CR-GC-1205, CR-GC-1256 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2026-12-31, Bau freigegeben am 2027-01-01. Letzter CR der Reihe, setzt CR-GC-1256 und CR-GC-1258 (Besitzer der gemeinsam genutzten Dateien) voraus. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 2, 3 und 8.

## Befund

Der Vertrag einer Box sagt, was übergeben wird. Er sagt nicht, was die Box innen benutzt. Greift sie heimlich auf Datei, Netz oder eine fremde Box zu, bleiben die übergebenen Daten richtig, und kein Vertragstest merkt es.

Gemessen in CR-GC-1205 (17 eingebaute Abweichungen, je ein Beispiel, Stand `d62d2f93`): 6 verhindert, 1 gemeldet, 10 unbemerkt. Eine Sperre nur der Importe machte 2 der 10 sichtbar (A04 Dateizugriff, A08 geteilter Zustand). Netz (`fetch`, A05) und Umgebung (`process.env`, A06) laufen über globale Namen und brauchen keinen Import. Die damalige Liste war von Hand eingefroren: Wer sie im selben Commit erweitert, kommt durch.

Zwei Prüfungen entstehen heute schon aus dem Modell: Vertragstests aus dem Vertrag (FUNC-erzeuge-vertragstests) und die Typbindung aus Funktion und Verträgen (FUNC-erzeuge-typbindung). Es fehlt die dritte: was die Box benutzen darf.

Der Prüfweg ist heute an TypeScript gebunden. Eine Box in einer anderen Sprache bräuchte einen anderen Weg, und nichts stellt sicher, dass der gleich streng ist.

## Ziel

- Aus dem Modell entsteht je Box ein Rahmen: was sie benutzen darf. Alles andere ist gesperrt. Niemand pflegt eine Liste.
- Der Rahmen ist sprachneutral. Ein Adapter je Sprache übersetzt ihn in das, was die Sprache erzwingen kann.
- Jeder Adapter besteht denselben Prüfkatalog. Modell und Code stimmen damit in jeder Sprache gleich gut überein, auch wenn die Mittel verschieden sind.

## Umfang

**1. Rahmen ableiten (sprachneutral).** Dritter Erzeuger neben Vertragstest und Typbindung, reine Funktion: Modell rein, Rahmen je Box raus, mit Zod-Vertrag. Der Vertrag enthält keinen Begriff einer Programmiersprache.

| Im Modell | Im Rahmen |
|---|---|
| Fluss zu einer Funktion | nur deren öffentliche Schnittstelle |
| Fluss zu einem Akteur | die Zugriffsklasse dieses Akteurs (fremdes Programm, Netz) |
| Parameter in einer Anforderung | genau dieser Wert |
| nichts davon | gesperrt |

Reine Bibliotheken ohne Zugriff nach außen bleiben frei. Innerhalb der Box ist alles frei, auch neue private Helfer.

**2. Drei Formen vor dem Bau klären:** Uhr, Zufall und Dateien, die nur eine Funktion nutzt. Nach FAQ sind sie kein Akteur, und als Parameter passen sie nicht ohne Weiteres. Grundlage ist die Zählung aus CR-GC-1256. Entschieden am 2027-01-01, siehe „Entscheidungen“: Erlaubnis in der Anforderung. Braucht die Antwort eine Änderung an contracts oder Regeltext, wird der Wortlaut vorher freigegeben.

**3. Adaptervertrag.** Rein: Rahmen und Quellcode der Box. Raus: je Verstoß Stelle, benutztes Mittel und fehlender Fluss, dazu die Liste dessen, was dieser Adapter nicht prüfen kann. Welcher Sprachaufruf zu welcher Zugriffsklasse gehört, steht nur im Adapter. Unbekannte Mittel gelten als gesperrt, nicht als frei.

**4. Prüfkatalog.** Die 17 Abweichungen aus CR-GC-1205, beschrieben ohne Sprachbegriffe, mit erwartetem Urteil. Jeder Adapter bringt je Fall ein Codebeispiel in seiner Sprache mit und läuft gegen denselben Katalog.

| Fälle | Erwartung |
|---|---|
| Datei, Netz, Umgebung (A04 bis A06), geteilter Zustand (A08) | gesperrt durch den Rahmen |
| zusätzlicher optionaler Parameter (A11), neuer Export oder neue Datei ohne Funktion im Modell (A14, A15) | gesperrt durch eigene Prüfung im Adapter: Schnittstelle der Box gleich Modell |
| Aufrufe ohne Fluss (A02, A03, A07), Signatur (A12, A13), Realisierung fehlt (A16) | gesperrt, auch in der CI statt nur im Hook |
| Vertrag gelockert (A09), Funktion ausgehöhlt (A17) | erkannt wie heute, A17 nur, soweit mit dem Rumpf auch Aufrufe verschwinden |
| Vertrag um ein Feld erweitert (A10) | als Lücke genannt: Das Modell verweist auf den Vertrag im Code und kennt seine Felder nicht |
| private Hilfsfunktion (A01) | erlaubt: innen ist frei. Gegenprobe gegen eine zu strenge Sperre |

**5. TypeScript-Adapter.** Importe, dynamische Importe und globale Zugriffe, zunächst je Datei statt je Funktion. Liegen mehrere Funktionen in einer Datei, gilt die Summe ihrer Rahmen; der Bericht nennt diese Dateien. Läuft im Hook und in der CI.

**6. Vertrag gegen eine zweite Sprache prüfen, ohne Bau.** Den Katalog für Rust auf dem Papier durchgehen und je Fall das Mittel nennen, mit nachgeschlagener Quelle. Ausgangspunkt, noch nicht nachgeschlagen: Sichtbarkeit über Crate-Grenzen, verbotene Funktionen über den Linter, Signaturen über den Compiler. Auch dort genügt die Importliste nicht, weil sich ein Dateizugriff mit vollem Pfad ohne Import schreiben lässt. Zeigt sich ein TypeScript-Begriff im Rahmen oder im Adaptervertrag, wird er entfernt.

**Alter Pfad:** `tests/import-boundaries.test.ts` prüft die Richtung zwischen Schichten. Sagt der Rahmen dasselbe, entfällt der überlappende Teil; zwei Listen für dieselbe Grenze bleiben nicht.

## Abnahme

- Der Katalog läuft für den TypeScript-Adapter, je Fall mit dem Urteil der Tabelle. Jeder gesperrte Fall ist einmal rot gesehen.
- Unveränderter Code: 0 Verstöße. Ein Fund ist entweder eine Lücke im Modell oder ein Fehler im Code und wird dort behoben, nicht über eine Ausnahmeliste.
- Einen Fluss im Modell entfernen macht den zugehörigen Zugriff im Code rot; ihn wieder eintragen macht ihn grün. Eine andere Änderung ist dafür nicht nötig.
- Ein Commit am Hook vorbei wird in der CI rot.
- Ein Test belegt, dass Rahmen und Adaptervertrag keine Sprachbegriffe enthalten: Ein zweiter, kleiner Test-Adapter mit erfundener Syntax läuft gegen denselben Vertrag und Katalog.
- Die Prüfung für Rust liegt je Fall vor, mit Quelle und genannten Lücken.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler. `npm run type-check` und `npm run verify:code` grün.

## Nicht in diesem CR

- Rust-Adapter bauen: eigener CR, sobald es eine Box in Rust gibt. Abnahme dann: derselbe Katalog mit denselben Urteilen.
- Sperre je Funktion statt je Datei: erst, wenn der Bericht zeigt, dass gemeinsame Dateien Verstöße verdecken.
- Andere Domänen (Schaltplan, CAD): Der Rahmen darf sie nicht ausschließen, gebaut wird nur Code.
- Rollout in andere Repos: erst, wenn deren Modell vollständig ist.
- Verhalten in der Box: Das sichern Vertrag und Tests, nicht der Rahmen.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wie stehen Uhr, Zufall und Dateien, die nur eine Funktion nutzt, im Modell? | Als Erlaubnis in einer Anforderung der Funktion: Sie nennt das Mittel, bei Dateien mit Pfad. Alles Ungenannte ist gesperrt. | Entscheidung des Auftraggebers, 2027-01-01. Verworfen: Uhr, Zufall und Dateizugriff als Parameter übergeben; das ändert sehr viele Signaturen (Zählung in CR-GC-1256: 14 Funktionen mit Uhr, bis zu 58 mit Dateizugriff). Eine einzelne Funktion darf die Zeit weiter als Parameter bekommen. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2560, Tiefe 1, Wurzeln: `FUNC-erzeuge-typbindung`, `FUNC-typbindung-verb`, `FUNC-erzeuge-vertragstests`, `FUNC-extract-code-facts`, `FUNC-check-code-conformance`._

Reichweite: 24 Elemente (FLOW 16, FUNC 8); Blackbox-Rand 12, nicht geoeffnet.

Dateien (realRef, 7):
- src/kernel/conformance.ts
- src/kernel/harness.ts
- src/projections/sicht-ablage.ts
- src/projections/typbindung.ts
- src/projections/vertragstest.ts
- src/surface/typbindung-verb.ts
- src/surface/vertragstest-verb.ts

Tests (`graph_tests`, 25):
- tests/call-edges.test.ts
- tests/conformance.live-test-cases.test.ts
- tests/conformance.test.ts
- tests/conformance.wrapped-symbols.test.ts
- tests/mode-machines.test.ts
- tests/typbindung.test.ts
- tests/vertrag-ausdruck.test.ts
- tests/vertrag/SCHEMA-code-facts.vertrag.test.ts
- tests/vertrag/SCHEMA-extract-code-facts-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-extract-mode-machines-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-live-test-cases-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-live-test-cases.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-extraction.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-violation.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-stand.vertrag.test.ts
- tests/vertrag/SCHEMA-store-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-typbindung-eingabe.vertrag.test.ts
- tests/vertrag/SCHEMA-typbindung-ergebnis.vertrag.test.ts
- tests/vertrag/SCHEMA-typbindung-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-bericht.vertrag.test.ts
- tests/vertragstest-paket-export.test.ts
- tests/vertragstest.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
