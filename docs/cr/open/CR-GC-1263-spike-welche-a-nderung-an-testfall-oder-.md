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

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
