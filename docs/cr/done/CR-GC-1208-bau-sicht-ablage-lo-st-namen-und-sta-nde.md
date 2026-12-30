# CR-GC-1208: Bau: Sicht-Ablage löst Namen und Stände auf

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Die Funktion Sicht-Ablage steht im Modell (Stand 2260) ohne Code: kein realRef, keine Testdatei (R-20, R-19).

## Ziel

Eine Sicht-Anfrage wird abgelegt oder zu Freigabe und Graphen je Stand aufgelöst; jeder Fehlergrund kommt als Rückmeldung zurück.

## Umfang

Träger und Anforderungen: FUNC-sicht-ablage; Anforderungen REQ-sicht-ablage-name, REQ-sicht-ablage-staende, REQ-sicht-aufloesung-staende, REQ-sicht-vorschlag-als-stand, REQ-sicht-vorschlag-uebernommen, REQ-sicht-ablage-fehler. Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

Voraussetzung: `@sigloch/graph-api-core` mit den Sicht-Verträgen (`sicht.ts`). Im Strang zeigt der Verweis von Arbeitsordner zu Arbeitsordner (FAQ `link-modus-bedienen`), kein `npm link`; geschlossen wird gegen die veröffentlichte Version, deren Untergrenze derselbe Commit hebt. Verträge nur aus diesem Paket.

## Abnahme

- Jede Abnahme (`verify`) der genannten Anforderungen läuft grün und ist über `testRefs` gebunden (`graph_test_ingest`).
- Je berührtem Fluss ein Integrationstest: FLOW-sicht-anfrage (Eingang), FLOW-sicht-rueckmeldung und der Fluss zur Ausschnittsrechnung (Ausgang), je gegen das Zod-Schema geparst.
- Vertragstests TEST-vertrag-sicht-anfrage, TEST-vertrag-sicht-aufgeloest, TEST-vertrag-sicht-rueckmeldung gebunden.

## Nicht in diesem CR

Rechnen und Zeichnen (eigene CRs). Werkzeug an der Schnittstelle des Hosts (CR der Kette).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen“.)_

- Vertragstests der drei Sicht-Verträge mit `npx graphcode vertragstest` erzeugt (nach `npm run build`, CR-GC-1223 löst den doppelten Export auf), je an TEST-vertrag-sicht-anfrage, -aufgeloest, -rueckmeldung per `testRefs` gebunden und gefahren (554 Fälle grün). Verworfene Fälle (Längenregel an Text mit Regex) meldet das Verb selbst, kein Handschnitt.
- `tests/typbindung/bindungen.ts` mit `npx graphcode typbindung` neu erzeugt (Bindungsdatei war veraltet); `engpass-ein-leser` und `conformance` waren im Lauf grün, die Ablage nutzt nur `formatEToCommands`, keine Erlaubnisliste erweitert.
- Nachauftrag Typbindung (Koordinator): Das Modell folgt dem Code, geführte Kette statt Staffel. Neue Blatt-FUNC `FUNC-sicht-werkzeug` (Werkzeug der Sicht, Kind von FUNC-block-sicht, Glied von FCHAIN-frage-im-bild, allocate MOD-projections, ohne realRef bis CR-GC-1212) ruft die vier Schritte; je Schritt ein Anfrage-FLOW vom Werkzeug und ein Antwort-FLOW zurück. Umgehängt: FLOW-sicht-anfrage, -definition, -ausschnitt, -befund, -bild, -rueckmeldung; neu: FLOW-sicht-ablage-anfrage/-aufgeloest/-rueckmeldung, FLOW-sicht-unterschied-anfrage, FLOW-sicht-zeichnen-anfrage, FLOW-sicht-zeichnen-bild. Vorbild: FUNC-read-tools mit FLOW-impact-call/FLOW-read-request.
- Das Werkzeug trägt eine eigene funktionale Anforderung REQ-sicht-werkzeug-schritte (R-18: FUNC erfüllt nur funktionale REQ, REQ-kette-frage-im-bild-durchlauf ist nicht-funktional und bleibt an der Kette) mit TEST-sicht-werkzeug-schritte; der TEST hat noch keine Datei und wartet auf CR-GC-1212 (R-19 Warnung bis dahin).
- Die Umgebung ist Teil der Anfrage: `sichtAblage(anfrage: unknown)` parst `SichtAblageAnfrageSchema` (src/projections/sicht-ablage-contract.ts: SichtAnfrageSchema aus dem Paket plus Umgebung repoRoot, systemId, heute als z.function mit Ausgabe GraphSchema). SCHEMA-sicht-ablage-anfrage mit Vertragstest TEST-vertrag-sicht-ablage-anfrage (erzeugt, gebunden, grün). Rückgabe bleibt `SichtAufgeloest | SichtRueckmeldung`, zwei Antwort-FLOW.
- Schnittstelle: `sichtAblage(anfrage: unknown, umgebung)` in `src/projections/sicht-ablage.ts`; `umgebung` = Repo-Wurzel, Systemname des Modells, Funktion die den Graphen des Hosts liefert. Antwort: `SichtAufgeloest` (zeigen, aufrufen) oder `SichtRueckmeldung` (ablegen, jeder Fehlergrund). Die Verdrahtung ans Host-Werkzeug ist der CR der Kette. Kein neues SCHEMA: Eingang und Ausgang sind die vier Verträge aus dem Paket.
- Verstoß der Anfrage gegen `SichtAnfrageSchema` (zum Beispiel Name mit `..`, unbekannte Art) wirft, wie bei den Rechenstufen („Fehler des Aufrufers“); kein Fehlergrund der Rückmeldung (detail: Die Anforderung nennt dafür keinen Grund).
- Operationen eines Änderungssatzes, die die Anforderung nicht nennt (`update_edge`, `merge_nodes`, `strict_add_*`), rechnet die Ablage nicht und meldet `aenderungssatz-ungueltig` mit Meldung (detail, engere Annahme).
- Ändern oder Löschen prüft gegen den Stand, den die Operationen davor erzeugt haben, nicht strikt gegen den Basisstand: Ein im selben Satz angelegter Knoten darf danach geändert werden (detail).
- „Übernommen“: Name, Beschreibung und jedes Attribut des Satzes müssen im Host-Knoten tiefgleich stehen; beim Anlegen auch der Typ. Bei einer angelegten Kante zählt nur ihr Bestehen, nicht ihre Attribute.
- Ein gespeicherter Stand mit etwas anderem als Anlegen von Knoten und Kanten (löschen, ändern) oder mit einer Kante an einen nicht deklarierten Knoten ist `format-e-ungueltig`.
- Commit-Verweis, der mit `-` beginnt, gilt als unbekannt (kein Git-Schalter durch den Namen). Die Modelldatei eines Commits wird wie beim Einlesen in den Store abgebildet (`OntologyJsonSchema`, `elementToNode`, `traceToEdge`; letzteres dafür exportiert), nicht gegen das strenge `OntologyGraph` aus contracts: der echte Export trägt `created_at` und `weight` nicht.
- Werteklasse `docs/sichten`: Invariante, Konstante `SICHTEN_VERZEICHNIS` an einer Stelle; `tests/sicht-ablage-name.test.ts` belegt Pfad und Dateiname. Schreiben: Hilfsdatei im selben Verzeichnis, dann `rename` (ersetzt erst nach vollständigem Schreiben).
- Flüsse: ein TEST `TEST-sicht-ablage-fluesse` (neu, Integration, eine Datei mit einem Fall je Fluss), per verify an REQ-sicht-ablage-name, REQ-sicht-aufloesung-staende und REQ-sicht-ablage-fehler, weil die drei Flüsse diese Anforderungen gemeinsam durchlaufen. Ein TEST verifiziert nur REQ oder SCHEMA, nie einen FLOW.
- Nicht gebaut, weil die Umgebung es verhinderte: die drei Vertragstests (siehe Bericht).

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/dev/graphcode (keine host.sock).

Vom Umsetzer gerufen bei graphVersion 2280 (CR nannte 2260):

- `graph_impact(FUNC-sicht-ablage)`: FCHAIN-frage-im-bild (compose), FLOW-sicht-anfrage (io), FUNC-block-sicht (compose); Rand: fünf UC, FUNC-agent-loop, FUNC-block-grounding.
- `graph_tests({changeSet:[FUNC-sicht-ablage]})` vor dem Bau: 9 TEST, keiner mit `testRefs`. Danach 7 Dateien aufgelöst; offen die drei Vertragstests.

_(Ursprünglicher Hinweis: vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
