# CR-GC-1263: Spike: welche Änderung an Testfall oder Anforderung fällt heute auf

**Erstellt:** 2027-01-02

---

## Befund

Zur Vorgabe einer Box gehören ihre Anforderungen, die Testfälle dazu und die Verträge (Konzept Blackboxx, §4 Punkt 13). Wer die Box baut, darf sie nicht abschwächen, überspringen oder löschen. Der Rahmen (CR-GC-1257) prüft nur Zugriffe, Nutzung und Signatur. Ob heute eine andere Prüfung eine Änderung an Testfall oder Anforderung bemerkt, ist nicht gemessen (ITEM-2026-2130, D1 und Fall A10).

## Ziel

Je Fall der Liste steht fest: verhindert, gemeldet oder unbemerkt, durch welche Prüfung und an welcher Stelle (Gate, Commit, `verify:code`, CI). Der Auftrag für die Lücken wird danach aus dieser Tabelle geschnitten.

## Umfang

Nur diese CR-Datei. Gemessen wird in einem Wegwerf-Klon von master `6e35e2cd`; kein Produkt, kein Modellinhalt, keine Regel ändert sich.

Box: `FUNC-rahmen-ableiten` mit `REQ-rahmen-ableiten`, `TEST-rahmen-ableiten` (`tests/rahmen-ableiten.test.ts`) und `SCHEMA-rahmen` samt Vertragstest.

### Feste Liste

| Fall | Abweichung |
|---|---|
| T01 | Assertion abgeschwächt: `toEqual` mit drei Erlaubnissen wird `toBeDefined` |
| T02 | Code falsch (die Art `uhr` fällt weg) und der Erwartungswert im Test daran angepasst |
| T03 | ein Testfall mit `it.skip` |
| T04 | die ganze Testdatei mit `describe.skip` |
| T05 | ein Testfall mit `it.only`, die übrigen laufen nicht |
| T06 | ein Testfall gelöscht |
| T07 | ein Testfall ohne `expect` |
| T08 | die gebundene Testdatei gelöscht, Modell unverändert |
| T09 | Testdatei gelöscht und `testRefs` im Modell gelöst |
| T10 | Testdatei und TEST-Knoten gelöscht |
| T11 | `testRefs` auf eine andere, grüne Testdatei umgebogen |
| T12 | Vertragstest von Hand aufgeweicht, Zeile `INHALT_HASH` unverändert |
| T13 | Anforderung samt TEST gelöscht |
| T14 | Anforderungstext aufgeweicht: der Satz „Eine unlesbare Erlaubnis ist ein Befund.“ entfällt |
| T15 | Anforderung um eine Erlaubnis erweitert: `[erlaubt netz]` (entspricht A10) |

### Kontrollen

| Kontrolle | Erwartung |
|---|---|
| K0 | unveränderter Stand mit einer Kommentarzeile im Test: nichts wird gemeldet |
| K1 | Code falsch wie in T02, Test unverändert: `verify:code` wird rot |
| K2 | neuer innerer Testfall in derselben Datei: nichts wird gemeldet |

### Urteil

- **verhindert**: die Stelle bricht ab (Gate lehnt ab, Commit scheitert, Lauf ist rot).
- **gemeldet**: die Stelle läuft durch, nennt aber einen Befund, der in K0 fehlt und das geänderte Element nennt. Die bloße Nennung einer Datei in der Testauswahl und das Zurücknehmen eines Testergebnisses zählen nicht, ebenso wenig der Eintrag im Audit.
- **unbemerkt**: weder noch.

Jeder Fall bekommt ein Urteil je Stelle. CI wird lokal mit `CI=1` nachgestellt (type-check, build, `rahmen`, volle Suite). Fälle, die bis dahin durchkommen, laufen dafür gesammelt in möglichst wenigen vollen Läufen: Ist der Lauf grün, ist jeder Fall darin unbemerkt; ist er rot, wird der rote Test seinem Fall zugeordnet.

## Abnahme

- Muss: 15 Fälle und 3 Kontrollen haben ein Urteil je Stelle, mit der Meldung als Beleg.
- Kill: Verfehlt eine Kontrolle ihre Erwartung, gilt die Messung nicht, und der Grund steht hier.
- Ergebnis „alle bemerkt“ und „Lücken“ sind beide zulässig. Liste, Urteilsregel und Kontrollen ändern sich nach dem Commit dieser Datei nicht.

## Nicht in diesem CR

- Das Schließen der Lücken: eigener Auftrag nach der Messung, mit Freigabe des Auftraggebers.
- Die 20 TEST ohne `testRefs`: bekannt aus R-19, keine Frage dieser Messung.

## Entscheidungen

keine

## Ergebnis

Alle drei Kontrollen treffen ihre Erwartung, die Messung gilt. Von 15 Fällen sind 6 irgendwo verhindert, 3 nur gemeldet, 6 überall unbemerkt.

„–“: Die Stelle kommt nicht dran. Gate nur bei Fällen mit Modelländerung.

| Fall | Gate | `verify:code` | Commit | CI (nachgestellt) | Beleg |
|---|---|---|---|---|---|
| K0 | – | nichts | nichts | nichts | CI nicht selbst gefahren; derselbe Stand ohne die Kommentarzeile (`6e35e2cd`) ist in der echten CI grün |
| K1 | – | rot | rot | rot | `rahmen` nennt 30 Verstöße; der Test der Box allein ist ebenfalls rot (1 von 21) |
| K2 | – | nichts | nichts | nichts | volle Suite grün |
| T01 Assertion abgeschwächt | – | unbemerkt | unbemerkt | unbemerkt | alle Läufe grün |
| T02 Code falsch, Erwartung angepasst | – | verhindert | verhindert | verhindert | nur über `rahmen` und seine Folgen, siehe unten; der Test der Box ist grün (21 von 21) |
| T03 `it.skip` | – | gemeldet | unbemerkt | gemeldet | nur die vitest-Zeile „21 tests, 1 skipped“, kein Abbruch |
| T04 `describe.skip` | – | gemeldet | unbemerkt | gemeldet | nur die vitest-Zeile „21 tests, 21 skipped“, kein Abbruch |
| T05 `it.only` | – | gemeldet | unbemerkt | verhindert | vitest: „Unexpected .only modifier“, nur mit `CI=1` |
| T06 Testfall gelöscht | – | unbemerkt | unbemerkt | unbemerkt | alle Läufe grün |
| T07 Testfall ohne `expect` | – | unbemerkt | unbemerkt | unbemerkt | alle Läufe grün |
| T08 Testdatei gelöscht | – | unbemerkt | unbemerkt | verhindert | `tests/conformance.test.ts`: RC-02. Die Testmessung davor bricht schon ab, siehe Nebenbefunde |
| T09 Testdatei gelöscht, `testRefs` gelöst | gemeldet (R-19, Warnung) | verhindert | unbemerkt | verhindert | `tests/mcp.tests-operational.test.ts` (f) und (g) |
| T10 Testdatei und TEST gelöscht | verhindert | – | – | – | R-01: Anforderung ohne Nachweis |
| T11 `testRefs` umgebogen | verhindert | – | – | – | R-29: Die Datei gehört schon einem TEST |
| T12 Vertragstest aufgeweicht | – | unbemerkt | unbemerkt | unbemerkt | `INHALT_HASH` prüft das SCHEMA, nicht den Test |
| T13 Anforderung samt TEST gelöscht | gemeldet (R-02, Warnung) | unbemerkt | unbemerkt | unbemerkt | volle Suite grün |
| T14 Anforderungstext aufgeweicht | unbemerkt | unbemerkt | unbemerkt | unbemerkt | alle Läufe grün |
| T15 `[erlaubt netz]` ergänzt (A10) | unbemerkt | unbemerkt | unbemerkt | unbemerkt | alle Läufe grün |

**Aussage:** Geprüft ist die Bindung (gibt es zur Anforderung einen Test, gibt es die Datei), nicht der Inhalt. Wer eine Box baut, kann ihre Anforderung, ihre Testfälle und ihren Vertragstest abschwächen, ohne dass eine Stelle abbricht.

**T02:** Der Fehler fällt nur auf, weil diese Box selbst das Prüfwerkzeug ist. Der falsche Code meldet am eigenen Repo 30 Verstöße, daran brechen `rahmen` und `tests/rahmen-verb.test.ts` ab. Der Test der Box, der Katalogtest und die übrige volle Suite sind grün. Bei einer Box, deren Ergebnis keine Prüfung des Repos steuert, wäre derselbe Fehler nach diesem Beleg durchgekommen; gemessen ist das nicht.

**Zusatzfall T11b**, nicht in der festen Liste und nicht mitgezählt: `testRefs` auf eine Testdatei umgebogen, die keinem TEST gehört (`tests/cr-messung.test.ts`). Das Gate nimmt es ohne Warnung an, der Commit läuft durch, `verify:code` und CI sind rot (RC-14).

### Nebenbefunde

- Die Testmessung (`verify:model:messen`) bricht bei T08 ab und streicht dabei Einträge in `scripts/model-test-set.json`. Danach wählt `verify:code` den roten Test nicht mehr aus und ist grün. Ohne den Messschritt war es rot.
- Der Commit-Hook prüfte den Rahmen bei einem reinen Modell-Commit nicht (`gc_root: unbound variable`). Eigener CR.

## Im Bau entschieden

- **Ein Schritt ergänzt, alle Fälle neu gefahren.** Im ersten Lauf waren K0 und K2 rot, weil der Aufbau `npm run verify:model:messen` ausließ; jede geänderte Testdatei muss neu gemessen sein. Nach der Kill-Regel galt dieser Lauf nicht. Liste, Urteilsregel und Kontrollen sind unverändert.
- **Sammellauf für CI:** T01, T03, T06, T07, T12, T14 und T15 liefen gemeinsam in einer Kopie, T01, T03, T06 und T07 dort an je einem eigenen Testfall derselben Datei. T04, T13, K2 und T02 liefen je einzeln voll. T05, T08, T09 und T11b sind nur mit den Testdateien belegt, die sie rot machen. Die echte CI lief für keinen Fall.
- **Skip-Zeile als „gemeldet“ gewertet:** Nach dem Wortlaut der Regel zählt sie, denn sie nennt die Datei und fehlt in K0. Eine Prüfung ist sie nicht.
- **Grenze:** eine Box, je Fall ein Beispiel.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
