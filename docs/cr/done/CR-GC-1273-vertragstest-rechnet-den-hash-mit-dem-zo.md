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

- [x] `graphcode vertragstest SCHEMA-werkzeugbericht` im Link-Modus aus aise-bok erzeugt einen Test, der sofort grün ist (heute rot).
      Belegt an einer Kopie von aise-bok (Zod 4.6.7), graphcode aus dem Arbeitsordner (Zod 4.4.3): alter Stand 1 rot („Inhalt unverändert“), neuer Stand 138 von 138 grün.
- [x] Die Vertragstests von graphcode bleiben unverändert.
      Belegt an 21 neu erzeugten Dateien unter `tests/vertrag/`: kein Unterschied.

## Nicht in diesem CR

- Eine gemeinsame Zod-Version in der Familie.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

- Aufgelöst wird von der Wurzel des Zielrepos, nicht vom Ordner der Testdatei (`--ziel`): Der CR nennt das Zielrepo.
- Geladen wird der ESM-Einstieg (`exports['.'].import`), also dieselbe Modulinstanz, die das Schema lädt; `require` hätte den CJS-Build geladen.
- Fehlt das Zod oder kennt es `z.toJSONSchema` nicht (Zod 3), bricht der ganze Aufruf ab, bevor eine Datei entsteht. Ein Satz nur aus Vertragsdateien (`.md`) braucht kein Zod.
- `inhaltHash` verlangt das Zod als Parameter ohne Vorgabewert, damit kein stiller Rückgriff auf das eigene möglich bleibt.
- Im Test steht eine Nachbildung mit abweichendem `toJSONSchema` für die zweite Zod-Version: Eine echte liegt nicht in den Abhängigkeiten von graphcode.
- Die übrigen Werte im erzeugten Test (Beispiele, Ausgaben, Wertelisten) kommen schon aus dem Zod des Schemas selbst (`_zod.def`, `safeParse`); `toJSONSchema` war die einzige Stelle mit dem Zod von graphcode.
- `tests/vertragstest-paket-export.test.ts`: Das Wegwerf-Repo bekommt ein Zod, wie jedes Zielrepo eines hat.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
