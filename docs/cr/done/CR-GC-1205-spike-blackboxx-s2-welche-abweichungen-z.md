# CR-GC-1205: "Spike Blackboxx S2: Welche Abweichungen zwischen Modell und Code sind nach Typbindung und RC-Regeln heute noch möglich, und welche davon verhindert eine Importsperre?"

**Erstellt:** 2026-12-29
**Item:** bok/items/ITEM-2026-2115.json

---

Konzept: `bok/docs/konzept/blackboxx.md` (§4, §6, §8). Spike, ändert kein Produkt.

## Befund
- Ziel des Auftraggebers: Divergenz zwischen Modell und Umsetzung ist prinzipbedingt abgestellt, nicht nachträglich abgeglichen.
- CR-GC-957 fragte nach eingespartem Code (No-Go), CR-GC-1024 nach Drift (No-Go, weil viele Funktionen Positionsargumente statt eines
  Aufrufvertrags nehmen). Daraus entstand die Typbindung in der CI (CR-GC-1026, CR-GC-1027).
- Stand 28.12.2026: 71 Funktionen gebunden, 40 davon in der Altlast.

## Frage
Welche Divergenz kann heute noch entstehen, ohne dass etwas sie meldet oder verhindert?

## Umfang
- Eine feste Liste von Abweichungen einzeln einbauen, im Wegwerf-Arbeitsordner. Mindestens: Aufruf einer nicht modellierten Funktion,
  Aufruf über die Modulgrenze am Fluss vorbei, direkter Zugriff auf Datei oder Netz, geändertes SCHEMA, geänderte Signatur,
  neues exportiertes Symbol ohne FUNC, gelöschte Realisierung.
- Je Abweichung: verhindert, gemeldet (wodurch, wann) oder unbemerkt.
- Zweiter Durchgang mit einer probeweisen Importsperre: Ein Rumpf darf nur importieren, was ihm der Rahmen zuteilt.
  Vorhandenes nutzen (`tests/import-boundaries.test.ts`, `tests/engpass-ein-leser.test.ts`), keinen zweiten Mechanismus bauen.

## Akzeptanz
- Die Liste der Abweichungen steht fest, bevor der erste Lauf startet.
- Kontrolle: Eine Abweichung, die heute sicher gemeldet wird, wird gemeldet; ohne Abweichung meldet nichts.
- Ergebnis: Tabelle je Abweichung in beiden Durchgängen und die Aussage, was die Altlast der Typbindung davon verdeckt.
- Empfehlung, welche Lücke als Nächstes geschlossen wird. Gebaut wird in diesem CR nichts.

## Nicht im Umfang
Eingesparter Code und Tokens. Danach hat CR-GC-957 schon gefragt.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| keine | | |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Ergebnis:** 17 Abweichungen, Liste vorab festgelegt: 6 verhindert, 1 gemeldet, 10 unbemerkt. Eine Importsperre macht 2 der 10 sichtbar. Bericht: `bok/docs/konzept/spike-divergenz.md`.
- **Altlast der Typbindung:** verdeckt an ihren 32 FUNC jede Signaturänderung.
- **Empfehlung:** als Nächstes je Datei die erlaubten Wirkungsquellen sperren, samt `fetch` und `process.env` (nicht erprobt). Kein Folge-Item: Es hängt an der offenen Entscheidung aus CR-GC-1206.
- **Grenzen:** je Abweichung ein Beispiel; die volle Suite lief für 12 Abweichungen gemeinsam, für die übrigen gezielt; die CI selbst lief nicht.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
