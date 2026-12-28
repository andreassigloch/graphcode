# CR-GC-1150: GRAPHCODE.md auf Hausregeln kürzen und Trade-off-Regel für den Auftraggeber aufnehmen

**Erstellt:** 2026-12-15
**Item:** bok/items/ITEM-2026-1971.json

---

## Befund
- Die Vorlage GRAPHCODE.md (`guardrailsContent`, 95 Zeilen) trägt etwa 50 Zeilen, die einen anderen Ort haben:
  - Die Liste der Skills zeigt der Host ohnehin an.
  - Format-E, uid-Schreibweise und OCC gehören in die Werkzeugbeschreibung, das Gate lehnt Fehler ab.
  - Live-Ansicht, Lebenszyklus und „What is here“ sind Information für den Menschen (GRAPHCODE-STEERING.md).
  - Was ein deny-Hook erzwingt, braucht höchstens eine Zeile („enforced, not documented“).
- Lücke: „Bei einer Architekturentscheidung mit Trade-off zwei Optionen dem Auftraggeber vorlegen“ steht nur in
  GRAPHCODE-STEERING.md. Der Agent liest diese Datei nicht.
- Widerspruch: Die Vorlage nennt die volle Suite als Gate vor dem Abschluss. CR-GC-1047 sagt: keine volle Suite je CR,
  das macht CI.

## Zielbild
GRAPHCODE.md trägt nur Hausregeln, die in jeder Sitzung gelten und die kein Hook und kein Werkzeug schon sagt.
Der Auftraggeber definiert Use Cases und entscheidet Trade-offs. Alles darunter entscheidet der Agent und hält es im Modell fest.

## Umfang
- `guardrailsContent` auf höchstens 45 Zeilen kürzen. Ausgelagerte Inhalte an ihren einen Ort verschieben.
- Zwei Regeln aufnehmen: Ein neuer Use Case wird formuliert, nicht umgesetzt. Ein Trade-off geht mit zwei Optionen an den Auftraggeber.
- Die Testregel an CR-GC-1047 angleichen.
- `upgrade` in den Member-Repos zieht die neue Fassung nach.

## Akzeptanz
- GRAPHCODE.md hat höchstens 45 Zeilen und keinen Widerspruch zu CLAUDE.md von graphcode oder zur globalen CLAUDE.md.
- Rig-Serie vor und nach der Änderung (S2 lokal, Aufgabe todo).
- Die Ausbeute fällt nicht aus der Streuung (T-E6). Die Prompt-Bilanz der ersten Anfrage sinkt.
- Fällt die Ausbeute heraus: Zeilen einzeln zurücknehmen, bis sie hält. Die zurückgenommenen Zeilen nennt der CR.

---

## Überholt (28.12.2026)

Geschlossen ohne Bau, Entscheidung des Autors vom 28.12.2026. Gegenprüfung: Kein Repo importiert `GRAPHCODE.md`, die Datei lädt nicht dauerhaft; ihre Kürzung senkt den Dauerkontext nicht. Den Widerspruch zur vollen Suite hat CR-GC-1202 behoben, die Schnittstelle zum Auftraggeber trägt CR-GC-1158. Beleg: bok `docs/konzept/claude-md-schlank-vorbereitung-2026-12-28.md`.

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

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
