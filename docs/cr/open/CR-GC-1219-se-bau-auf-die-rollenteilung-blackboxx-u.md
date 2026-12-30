# CR-GC-1219: se-bau auf die Rollenteilung Blackboxx umstellen – der Architekt modelliert, der Coding Agent schreibt nur Code und stellt Änderungswünsche an Verträge

**Erstellt:** 2026-12-30
**Item:** bok/items/ITEM-2026-2120.json

---

Konzept: `bok/docs/konzept/blackboxx.md` (§4 Punkt 9, §10). Entscheidung des Auftraggebers im Concept Talk vom 30.12.2026. Gehört zu ITEM-2026-2118.
Löst CR-GC-1193 in einem Punkt ab: wer das Modell zu einem CR schreibt.

## Befund
- `se-bau` (Version 26) lässt den Umsetzer das Modell seines CR selbst schreiben. Der Koordinator schreibt keinen Modellinhalt.
- Grund war der Engpass beim Koordinator: Jeder Bau-CR wartete auf seinen Modell-Zug, und Berichte füllten seinen Kontext (CR-GC-1193).
- Modellieren ist Architektur und eine andere Aufgabe als Umsetzen. Beides soll nicht vermischt werden.

## Zielbild
1. **Architekt** (Steuerer): Er modelliert, legt die Verträge fest und schneidet die Boxen. Er sammelt die Änderungswünsche der Coding Agents an
   Verträgen, wägt sie ab und entscheidet. Es gelten alle Modellierungsregeln, die auf die jeweilige Aktion zutreffen; der Skill führt keine
   eigene Auswahl.
2. **Verträge stehen vor dem Bau fest.** Bekommt eine neue Funktion eine Schnittstelle, wird ihr Vertrag mit ihr angelegt. Während des Baus
   bleiben nur Vertragsänderungen.
3. **Coding Agent** (Umsetzer): Er schreibt nur Code, innerhalb seiner Box und ihrer Verträge. Reicht ein Vertrag nicht, stellt er einen
   Änderungswunsch und ändert weder Vertrag noch Modell.
4. **Projektmanager:** Er sorgt dafür, dass die Änderungen umgesetzt werden (starten, prüfen, einhängen, schließen). Bei Bedarf eine eigene
   Sitzung, sonst macht der Steuerer beides.

## Umfang
- `se-bau`: Koordinator- und Umsetzer-Teil, dazu die Tests, die den Wortlaut festhalten (u. a. `tests/skill-bau-umsetzer-schreibt-modell.test.ts`).
- `se-plan`, soweit dort steht, wer wann modelliert.
- Bestehen bleibt aus CR-GC-1193: voller Bericht in eine Datei, höchstens 10 Zeilen Meldung.

## Vor dem Bau zu klären
- Wer trägt ein, was erst beim Bauen entsteht: `realRef`, `testRefs`, neue TEST-Knoten, erzeugte Vertragstests? Das ist Bindung von Code an das
  Modell, kein Entwurf. Vorschlag: Der Coding Agent meldet es im Bericht, eingetragen wird es gesammelt beim Einhängen.

## Akzeptanz
- `se-bau` nennt je Rolle, was sie schreibt; kein Satz erlaubt dem Coding Agent einen Modell-Zug.
- Der Weg eines Änderungswunsches ist beschrieben: wer ihn stellt, wer entscheidet, womit der Bau weitergeht.
- Der Engpass wird beobachtet: Wartezeit der Coding Agents auf den Architekten und Zahl der Änderungswünsche je CR, soweit aus vorhandenen
  Protokollen ablesbar. Kein neuer Messmechanismus.

## Nicht im Umfang
Neue Regeln oder Zahlen nur für Agenten. Eine Durchsetzung am Gate, wer schreiben darf.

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
