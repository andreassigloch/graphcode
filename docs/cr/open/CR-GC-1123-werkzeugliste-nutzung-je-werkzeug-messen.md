# CR-GC-1123: Werkzeugliste: Nutzung je Werkzeug messen und Kuerzungen untersuchen

**Erstellt:** 2026-12-11
Entscheidung des Auftraggebers am 2026-12-11 im Bau von CR-GC-910: Schranke 24 300 angenommen, Untersuchung als eigener CR

---

## Befund

Jeder MCP-Client lädt die Werkzeugliste (`tools/list`) mit jeder Anfrage; ihre Größe ist fester Sockel
im Kontext des Agenten (CR-GC-722). `tests/mcp.agent-agnostic.test.ts`, Fall (d), begrenzt die Summe der
Zeichen. Die Schranke soll nur sinken. Mit `graph_import_doc_structure` (CR-GC-910) stieg sie von
23 600 auf 24 300 Zeichen. Der Auftraggeber hat das am 2026-12-11 angenommen und diesen CR für die
Untersuchung beauftragt.

Messung am 2026-12-11 am Stand von CR-GC-910, `tools/list` über MCP-stdio: 19 Werkzeuge,
24 290 Zeichen (`JSON.stringify` der ganzen Antwort; der Test zählt je Werkzeug und kommt auf 24 260).

| Werkzeug | Zeichen |
|---|---|
| `graph_mutate` | 3 240 |
| `graph_test_ingest` | 2 012 |
| `graph_generate` | 1 914 |
| `graph_export` | 1 633 |
| `graph_get_edges` | 1 264 |
| `graph_import_doc_structure` | 1 155 |
| `graph_test_report` | 1 004 (davon Beschreibung 786) |
| `graph_expand` | 962 |

Nicht gemessen: wie oft welches Werkzeug seit CR-GC-722 gerufen wird, und ob ein Agent ein Werkzeug
mit kürzerer Beschreibung noch richtig wählt und aufruft.

## Auftrag

1. **Nutzung messen.** Aufrufe je Werkzeug und je Client (Claude Code, OpenCode) über einen benannten
   Zeitraum, mit der Zählung aus CR-GC-722. Dazu je Werkzeug: Anteil der Aufrufe mit Fehler am Eingang.
2. **Größe aufschlüsseln.** Je Werkzeug Zeichen der Beschreibung und des Eingabe-Schemas, je Parameter
   die Zeichen seiner Beschreibung. Texte, die in mehreren Werkzeugen gleich stehen, einzeln ausweisen.
3. **Kürzungen benennen.** Je Kandidat: Text vorher und nachher, gesparte Zeichen, was der Agent danach
   nicht mehr aus der Liste erfährt und wo er es stattdessen liest (`graph_help`, `graph_authoring_guide`).
   Erste Kandidaten aus der Messung oben: die Beschreibungen von `graph_test_report` und
   `graph_get_edges`, zusammen geschätzt 700 Zeichen.
   Dazu `graph_generate` (1 914 Zeichen, kein Aufruf seit mehreren Wochen laut Werkzeugbericht in aise-bok).
4. **Werkzeuge mit Ersatz benennen.** `graph_expand` gegen `graph_get_edges` (ITEM-2026-1822): Nutzung
   und Ersatz aus Schritt 1 belegen.
5. **Wirkung prüfen.** Für jede vorgeschlagene Kürzung ein Vergleich vorher und nachher: wählt der
   Agent das Werkzeug bei derselben Aufgabe, und ist der erste Aufruf gültig? Ein Lauf gegen ein
   kostenpflichtiges Modell braucht die Freigabe des Auftraggebers.

## Ergebnis

Eine Vorlage für den Auftraggeber: Tabelle der Kandidaten mit Nutzung, gesparten Zeichen und Befund
aus Schritt 5. Dieser CR kürzt nichts und streicht kein Werkzeug; jede angenommene Kürzung wird ein
eigener CR und senkt die Schranke im selben Zug.

## Akzeptanz

1. Die Nutzung je Werkzeug und Client steht mit Zeitraum, Quelle und Zählweise im CR.
2. Die Aufschlüsselung der Größe ist aus einem Skript reproduzierbar, das im Repo liegt.
3. Jeder Kandidat nennt gesparte Zeichen und den Befund des Vergleichs, oder „nicht gemessen" mit Grund.
4. Der Auftraggeber hat je Kandidat entschieden; die Entscheidung steht im Abschnitt „Entscheidungen".

## Abgrenzung

- Das Werkzeugprofil am MCP-Server (CR-GC-722, Punkt 3) ist nicht Teil dieses CR.
- Die Größe der Antworten der Werkzeuge behandelt CR-GC-613, nicht dieser CR.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Bleibt `graph_generate`, obwohl es lange niemand aufrief? | Ja, mit kürzerer Beschreibung (Autor, 2027-01-02) | Der Skill se:generate braucht es für den Kaltstart eines Modells; die lange Beschreibung kostet jede Sitzung Platz |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 1914, Tiefe 1, Wurzeln: `REQ-mcp-liste-ohne-service-operationen`._

Reichweite: 1 Elemente (FUNC 1); Blackbox-Rand 4, nicht geoeffnet.

Dateien (realRef, 1):
- src/surface/mcp-server.ts

Tests (`graph_tests`, 1):
- tests/mcp.agent-agnostic.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
