# CR-GC-1212: Bau: Kette Frage im Bild als ein Werkzeug des Hosts

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Die vier Funktionen der Kette sind einzeln gebaut, aber nicht verbunden und von außen nicht aufrufbar.

## Ziel

Die Ablaufsteuerung erreicht die Kette über genau ein Werkzeug des Hosts: Sicht-Anfrage hinein, Bild oder Rückmeldung heraus.

## Umfang

Träger: FUNC-sicht-werkzeug (ruft nacheinander Sicht-Ablage, Ausschnittsrechnung, Unterschied und Zeichner; kein Schritt ruft den nächsten). Anforderungen: REQ-sicht-werkzeug-schritte (TEST-sicht-werkzeug-schritte), REQ-kette-frage-im-bild-durchlauf (TEST-kette-frage-im-bild-durchlauf). Das Werkzeug heißt `graph_sicht`; seine Eingabe ist SichtAnfrageSchema, seine Ausgabe SichtBildSchema oder SichtRueckmeldungSchema, beide aus `@sigloch/graph-api-core` ab 6.3.0 (veröffentlicht, Untergrenze ist gehoben). Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

Voraussetzung: `@sigloch/graph-api-core` mit den Sicht-Verträgen (`sicht.ts`). Im Strang zeigt der Verweis von Arbeitsordner zu Arbeitsordner (FAQ `link-modus-bedienen`), kein `npm link`; geschlossen wird gegen die veröffentlichte Version, deren Untergrenze derselbe Commit hebt. Verträge nur aus diesem Paket.

Reihenfolge: nach CR-GC-1208, CR-GC-1209, CR-GC-1210 und CR-GC-1211 (die vier Funktionen der Kette; untereinander unabhängig, eine Gruppe).

## Abnahme

- Jede Abnahme (`verify`) der genannten Anforderungen läuft grün und ist über `testRefs` gebunden (`graph_test_ingest`).
- TEST-kette-frage-im-bild-durchlauf: jede Zwischenübergabe gegen ihr Zod-Schema geparst.
- Das Werkzeug steht in der Werkzeugliste des Hosts und in der Anleitung (`graph_help`).

## Nicht in diesem CR

Systemtests je Use Case (eigene CRs).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Die Eingabe von `graph_sicht` ist `{ anfrage: SichtAnfrageSchema }`, nicht die Anfrage selbst. Grund: der MCP-Server legt die Felder aus der `shape` eines `z.object` offen; eine Union an der Spitze zeigte dem Agenten keine Felder. Gleiches Muster wie `ingest` bei `graph_test_ingest`.
- `heute` der Umgebung der Sicht-Ablage ist `harness.getGraph()`, die `systemId` kommt aus `harness.getScope()`, der Repo-Wurzel aus `harness.getRepoRoot()`. Keine eigene Quelle.
- Eine Rueckmeldung der Sicht-Ablage beendet die Kette: Ausschnitt, Unterschied und Zeichner laufen dann nicht.
- Eine verletzte Anfrage (Vertragsverstoss) wirft, sie wird keine Rueckmeldung. Rueckmeldungen sind die zwei Faelle des Vertrags (abgelegt, fehler).
- Jede Uebergabe zwischen den Schritten wird im Werkzeug gegen ihr Zod-Schema geparst (Aufgeloest, Ausschnitte, Befund, Bild), ohne Cast.
- Der Beweis, dass kein Schritt den naechsten ruft, ist eine statische Importpruefung im Test (TEST-sicht-werkzeug-schritte), kein Laufzeit-Spion.
- `graph_sicht` hat einen Eintrag in `TOOL_HELP` (graph_help) und eine Zeile in der README-Werkzeugtabelle; `tests/mcp.agent-agnostic.test.ts` kennt es in der Liste.
- Kein neuer PARAM: die Invarianten (Bildbreite u. a.) bleiben im Zeichner; die Anfrage ist ein Aufrufwert im Vertrag des Aufrufs.
- Kein neuer SCHEMA-Knoten fuer die Huelle `GraphSichtInputSchema`: RC-09 verlangt ihn nicht (conformance gruen).
- `realRef` von FUNC-sicht-werkzeug ist das Symbol `graph_sicht` (die Werkzeug-Konstante, wie bei graph_import_doc_structure); `bindSichtTools` als Symbol brach die Typbindung (Signatur Anfrage -> Bild|Rueckmeldung).
- FUNC-sicht-zeichnen bekam seinen `realRef` (fehlte seit CR-GC-1211): sonst meldet RC-09 die Schemas Befund und Bild als in sicht-zeichnen.ts ungebunden geparst.
- Die Sperrklinke der Werkzeugliste (tests/mcp.agent-agnostic.test.ts, d) steigt von 24.300 auf 29.500 Zeichen; die Beschreibungen des Vertrags SichtAnfrageSchema tragen ca. 5.200 Zeichen. Praezedenz CR-GC-910.
- TEST-sicht-zeichnen-anfrage und TEST-sicht-zeichnen-bild fehlten im Speicher, standen aber in HEAD; aus HEAD wiederhergestellt (ohne result/ranAt).
- README, Artikel 03 und 05 und die Kanarienliste in claims.conformance nennen 24 Werkzeuge.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/dev/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
