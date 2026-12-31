# CR-GC-1238: Bau: Harness, Hook-System und Host-Brücke als Funktionen

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Teil von CR-GC-1221 (Altbestand richten). Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12, §10.

## Befund

Die Klassen `GraphCodeHarness`, `HookSystem` und `HostBridge` werden aus fast allen Blöcken benutzt. Im Modell steht keine von ihnen als Ganzes.

## Ziel

Jede Klasse ist eine Funktion, gebunden über ihren Konstruktor; jeder Nutzer hat einen Fluss.

## Umfang

Neue FUNC für den Harness; Hook-System und Host-Brücke werden an der Klasse verankert statt an einer Methode.

## Abnahme

RC-13 und RC-12 ohne Befund zu diesen Klassen. Öffentliche Namen bleiben.

## Nicht in diesem CR

Umlagern bestehender Funktionen zwischen Blöcken (ITEM-2026-2130, eigener Schritt). Neue Regeln oder Elementtypen. Veröffentlichung.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Der Harness ist eine eigene Funktion (FUNC-harness). Wer Speicher, Sperre oder Regeln braucht, geht über ihn; die direkten Flüsse der Nutzer an den Speicher entfallen.
- Hook-System und Host-Brücke hängen jetzt an ihrer Klasse, FUNC-mutate an der Klasse `Gate`.
- Die Job-Scheibe ist eine eigene Funktion (FUNC-job-scheibe) mit Anfrage- und Antwort-Vertrag, weil Host-Brücke und Lese-Werkzeuge sie über Blockgrenzen teilen.
- Das Options-Glied `open` in `ownKuzu` heißt jetzt `oeffneHarness`. Der alte Name führte die Aufrufermittlung auf das Öffnen des Speichers, das `ownKuzu` nicht ruft.
- FUNC-harness und FUNC-hook-system stehen auf der Altlast der Typbindung: ein Konstruktor mit mehreren Parametern lässt sich nicht als eine Anfrage beschreiben.
- Weil der Harness jetzt vermittelt, kann die Typbindung bei FUNC-import-sysml-verb, FUNC-render-sysml-verb und einigen Altlast-Funktionen die Richtung eines Flusses nicht mehr bestimmen. Sie stehen dort als „nicht prüfbar“; die beiden genannten waren vorher geprüft.
- RD-04 bleibt an FUNC-block-speicherwerk, FUNC-block-abfrage, MOD-kernel und MOD-surface offen: alle lagen schon über der Grenze.
- Der Constraint „Ein Schreibweg“ erlaubt fünf statt acht Eingänge in den Store: die vier einzelnen Schließen-Flüsse entfallen, das Schließen vom Harness kommt dazu (`ERLAUBT` in `tests/constraint-ein-schreibweg.test.ts`, vom Auftraggeber freigegeben am 2026-12-31).

---

## Umfang laut `graph_impact`

- Neu: FUNC-harness (REQ-schreiben-nacheinander), FUNC-job-scheibe (REQ-job-scheibe-ohne-auftraege), SCHEMA-hook-system, SCHEMA-job-scheibe-anfrage, SCHEMA-job-scheibe, zehn Flüsse.
- Entfallen: FLOW-store-open, -mit-harness, -own-kuzu, -rewind; FLOW-store-close, -cli, -mit-harness, -rewind; FLOW-seed-request, -mit-harness. Der Harness vermittelt diese Aufrufe.
- Angepasst: Anker von FUNC-hook-system, FUNC-serve-sse und FUNC-mutate.
- RC-13: 33 vorher, 27 nachher. RC-12: 0.
