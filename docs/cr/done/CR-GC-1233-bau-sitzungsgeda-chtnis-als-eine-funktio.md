# CR-GC-1233: Bau: Sitzungsgedächtnis als eine Funktion mit Vertrag

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Teil von CR-GC-1221 (Altbestand richten). Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12, §10.

## Befund

Drei geteilte Zustände liegen nur im Code: Fokus-Gedächtnis (`stagnation.ts`), genannte Punkte (`next-step.ts`), letzter Aufruf der Umbauvorschläge (`umbau-ausloeser.ts`). Vier Funktionen greifen aus drei Modulen darauf zu.

## Ziel

Ein Sitzungsgedächtnis hält alle drei Angaben; es steht mit Vertrag im Modell.

## Umfang

Neue FUNC im Block Gedächtnis; `zugImGedaechtnis` geht im Vorschlag auf, `gedaempft` im Umbauhinweis.

## Abnahme

RC-13 nennt `focusMemoryOf`, `zugImGedaechtnis`, `gedaempft` nicht mehr. Kein geteilter Zustand in `src/loop` außerhalb der neuen Funktion.

## Nicht in diesem CR

Umlagern bestehender Funktionen zwischen Blöcken (ITEM-2026-2130, eigener Schritt). Neue Regeln oder Elementtypen. Veröffentlichung.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Aus drei verstreuten Zuständen wurde einer: Fokus des Autopiloten, Zähler der offenen Punkte und letzter Aufruf von `graph_suggest` liegen im Sitzungsgedächtnis, mit Vertrag. Zurück geht der lebende Stand, keine Kopie: die Werkzeuge schreiben ihn fort.
- `focusMemoryOf`, `zugImGedaechtnis`, `gedaempft` und `merkeSuggestAufruf` sind entfallen. Die offenen Punkte schreiben die Wiederholungen selbst fort; der Umbau-Hinweis bekommt den letzten Aufruf als Teil seiner Anfrage und entscheidet selbst, ob er schweigt.
- `RD-04` nennt `MOD-loop` neu (10 statt 9 Funktionen). Bleibt offen: ein anderer Modulschnitt ist nicht Teil dieses Auftrags, und jedes andere Modul läge falsch zur Abhängigkeitsrichtung oder zum Inhalt.

---

## Umfang laut `graph_impact`

- Neu: `FUNC-sitzungsgedaechtnis` mit eigener Anforderung und eigenem Test, drei Verträge (`SCHEMA-sitzungsgedaechtnis`, `SCHEMA-offene-punkte-anfrage`, `SCHEMA-offene-punkte`), sechs Flüsse.
- Angepasst: `SCHEMA-hinweis-aus-anfrage`, `SCHEMA-generation-request`; der Generierungsschritt ins Gedächtnis geht an die offenen Punkte statt an das Schreibwerkzeug.
- RC-13: 45 → 42, RC-12: keiner.
