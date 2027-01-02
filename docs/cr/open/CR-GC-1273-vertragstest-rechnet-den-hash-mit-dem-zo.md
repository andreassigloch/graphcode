# CR-GC-1273: Vertragstest rechnet den Hash mit dem Zod des Zielrepos

**Erstellt:** 2027-01-02

---

## Befund

`inhaltHash` (`src/projections/vertragstest.ts:862`) rechnet den Hash der Schemaform mit dem Zod von graphcode, der erzeugte Test mit dem Zod des Zielrepos (`import { z } from 'zod'`). Liegen zwei Zod-Versionen vor, unterscheidet sich `z.toJSONSchema`, und der frisch erzeugte Test „Inhalt unverändert“ ist rot. Gesehen am 2027-01-02 in aise-bok (Zod 4.6.7) mit graphcode im Link-Modus (Zod 4.4.3) an SCHEMA-werkzeugbericht. Bei installiertem graphcode teilen beide ein Zod, dort tritt der Fehler nicht auf.

## Ziel

Der Erzeuger rechnet mit dem Zod, das auch der erzeugte Test lädt.

## Umfang

- `src/projections/vertragstest.ts`: Zod vom Ort des Zielrepos auflösen und `inhaltHash` damit rechnen. Findet sich dort keins, bricht der Befehl mit Meldung ab.
- Test mit einem Zielrepo, dessen Zod eine andere Version hat.

## Abnahme

- [ ] `graphcode vertragstest SCHEMA-werkzeugbericht` im Link-Modus aus aise-bok erzeugt einen Test, der sofort grün ist (heute rot).
- [ ] Die Vertragstests von graphcode bleiben unverändert.

## Nicht in diesem CR

- Eine gemeinsame Zod-Version in der Familie.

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
