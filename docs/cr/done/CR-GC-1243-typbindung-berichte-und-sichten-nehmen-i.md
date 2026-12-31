# CR-GC-1243: Typbindung: Berichte und Sichten nehmen ihre Anfrage als ein Objekt

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2026-12-31 nach CR-GC-1221. Fünf CR räumen `tests/typbindung/altlast.json` leer, je einer für eine Ursache. Reihenfolge: Gegenstand, Kernel, Projektionen, Verben, Harness. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12.

## Befund

Gemessen am 2026-12-31 auf `850e4c4a`: Altlast-Liste geleert, `node dist/cli.js typbindung`, `npm run type-check`. Ergebnis: 37 Typfehler, 5 weitere Einträge sind nicht prüfbar, ihre Markierung wirkt nicht.

Acht Funktionen, die berichten oder schreiben, nehmen mehrere Argumente, ihr Vertrag nennt nur eines.

| Funktion | Vertrag nennt | im Vertrag fehlt oder ist falsch |
|---|---|---|
| FUNC-code-urteil | Readiness-Bericht | Graph |
| FUNC-emit-trajectory | einen Audit-Eintrag | Protokoll und Ablageordner |
| FUNC-erzeuge-vertragstests | die Liste der Verträge | Repo-Pfad, Zielordner, Ladefunktion |
| FUNC-export-markdown | Name der Sicht | Graph, Konfiguration, Systemname |
| FUNC-lauf-urteil | Testlauf | Auflösung der Dateipfade |
| FUNC-measure-test-schlupf | eine fertige Schlupf-Zeile | rote Tests, Auswahl, Auswahl aus dem Graphen; die Antwort ist nur der Schlupf |
| FUNC-plan-code-lane | den fertigen Plan | geänderte Dateien und Prüfkontext |
| FUNC-audit-trail | die Abfrage | die Einträge; die Antwort ist eine Liste |

## Ziel

Jede dieser Funktionen nimmt ihre Anfrage als ein Objekt, so wie ihr Vertrag sie beschreibt, und gibt die Antwort ihres Vertrags. Sichten, Berichte und Testauswahl bleiben inhaltlich gleich.

## Umfang

- Code: die acht Signaturen und alle Aufrufer. Die alte Signatur entfällt, es gibt keine zweite daneben.
- Modell: Anfrage- und Antwortverträge der acht Funktionen.
- Funktionen als Argument (`laden` bei den Vertragstests, `relativ` beim Laufurteil) beschreibt kein Vertrag: Daten übergeben oder den Schritt in den Aufrufer legen.
- `codeVerdict`, `exportMarkdown` und `materializeTrajectory` sind Exporte von `src/index.ts`. Name und Pfad bleiben, die Signatur ändert sich; das gehört als inkompatible Änderung in den Changelog. In `src` und `scripts` der Schwester-Repos ruft sie niemand auf (gesucht am 2026-12-31).

## Abnahme

- Die Einträge dieses CR stehen nicht mehr in `tests/typbindung/altlast.json`; `node dist/cli.js typbindung` meldet jede dieser Funktionen als gebunden, keine als nicht prüfbar.
- `npm run type-check` ohne Fehler, ohne neues `@ts-expect-error`, `as any` oder `as unknown` an diesen Funktionen.
- Rot-Probe: Ein Feld in einem der geänderten Verträge umbenennen, der Typprüfer meldet die Bindung; danach zurück.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler, RC-08, RC-09, RC-12 und RC-13 bleiben bei 0.
- `npm run verify:code` grün.
- Die Sichten unter `docs/views` sind vor und nach dem Umbau bei gleichem Modell bytegleich.

## Nicht in diesem CR

- Umlagern von Funktionen zwischen Funktionsblöcken (ITEM-2026-2130, eigener Schritt).
- Neue Regeln oder Elementtypen, Veröffentlichung.
- Die 34 Funktionen, die der Generator als nicht prüfbar meldet und die nicht auf der Liste stehen (17 Richtung offen, 10 nicht exportiert, 6 mehrere Operationen, 1 SCHEMA ohne realRef). Sie sind nicht rot, sondern ungeprüft; das ist ein eigenes Thema.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

- **Testlauf-Urteil:** Statt der Funktion `relativ` nennt die Anfrage die Wurzel (`wurzel`), gegen die die Namen der roten Dateien gekürzt werden. Bei einem CI-Lauf auf einem anderen Rechner leitet der Aufrufer sie aus den Namen im Bericht ab.
- **Vertragstests:** Die Ladefunktion entfällt, der Erzeuger lädt selbst. Ein Paketvertrag wird aus der Zieldatei des Exports im Zielrepo geladen; bei Paketen mit eigener `node`-Variante eines Exports kann das eine andere Datei sein als vorher.
- **Testspur:** Der Prüfkontext trägt Listen und Verzeichnisse statt `Map` und `Set`, weil der Vertragstest-Erzeuger diese Typen nicht kennt.
- **Audit-Projektion:** Anfrage sind die gelesenen Einträge und die Schalter. Die Werkzeugeingabe von `audit_trail` prüft weiter `AuditTrailInputSchema` im Code; im Modell hat dieser Vertrag keinen Fluss mehr, Element und Vertragstest sind entfernt.
- **Code-Urteil:** Die Anfrage kommt vom Leser außerhalb des Repos. Dafür bekam die Funktion eine eigene Wirkkette „Code-Urteil für externe Leser"; in der Kette der Skill-Berichte hätte der zweite Akteurseingang deren Auslöser aufgehoben und fünf andere Typbindungen ungeprüft gemacht.
- **Abgelöste Verträge:** Der reine Satz der Vertragstests steht nur noch als Feld der neuen Anfrage; sein Element und sein Vertragstest sind entfernt.

**Inkompatible Änderungen** (Name und Pfad bleiben, die Signatur nimmt ein Objekt): `codeVerdict`, `exportMarkdown`, `materializeTrajectory` (Exporte des Pakets); intern `laufUrteil`, `schlupfVon`, `planCodeLane`, `erzeugeVertragstests`, `projectAuditEntries`.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2498, Tiefe 1, Wurzeln: `FUNC-code-urteil`, `FUNC-emit-trajectory`, `FUNC-erzeuge-vertragstests`, `FUNC-export-markdown`, `FUNC-lauf-urteil`, `FUNC-measure-test-schlupf`, `FUNC-plan-code-lane`, `FUNC-audit-trail`._

Reichweite: 31 Elemente (FLOW 19, FUNC 12); Blackbox-Rand 15, nicht geoeffnet.

Dateien (realRef, 11):
- src/projections/exporter.ts
- src/projections/incose.ts
- src/projections/kongruenz.ts
- src/projections/test-schlupf.ts
- src/projections/test-selection-audit.ts
- src/projections/trajectory.ts
- src/projections/vertragstest.ts
- src/surface/audit.ts
- src/surface/host-shim.ts
- src/surface/tool-context.ts
- src/surface/vertragstest-verb.ts

Tests (`graph_tests`, 52):
- tests/aenderungsmeldung.test.ts
- tests/aspice-zuordnung.test.ts
- tests/audit.trail-projection.test.ts
- tests/auto-export.shutdown-flush.test.ts
- tests/auto-export.test.ts
- tests/contracts.kernel.test.ts
- tests/exporter.test.ts
- tests/hooks.learning-emit.test.ts
- tests/kongruenz.test.ts
- tests/mcp.export.test.ts
- tests/mcp.member-name.test.ts
- tests/rtm-ebene.test.ts
- tests/se-plan.groups.test.ts
- tests/smoke.create-harness.test.ts
- tests/test-auswahl.verify-code-fehlende-datei.test.ts
- tests/test-schlupf.test.ts
- tests/test-selection.audit.test.ts
- tests/test-selection.geladen.test.ts
- tests/test-von-hand.test.ts
- tests/testuebersicht-folgt-rtm.test.ts
- tests/trajectory-stamps.test.ts
- tests/trajectory.feed-anchor.test.ts
- tests/vertrag-ausdruck.test.ts
- tests/vertrag/SCHEMA-audit-record.vertrag.test.ts
- tests/vertrag/SCHEMA-audit-trail-input.vertrag.test.ts
- tests/vertrag/SCHEMA-code-lane-plan.vertrag.test.ts
- tests/vertrag/SCHEMA-code-urteil.vertrag.test.ts
- tests/vertrag/SCHEMA-cr-groups-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-cr-groups.vertrag.test.ts
- tests/vertrag/SCHEMA-impacted-tests.vertrag.test.ts
- tests/vertrag/SCHEMA-lauf-urteil.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-text.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-view.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-readiness-report.vertrag.test.ts
- tests/vertrag/SCHEMA-schlupf-zeile.vertrag.test.ts
- tests/vertrag/SCHEMA-store-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-test-impact-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-testergebnis-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-testergebnis.vertrag.test.ts
- tests/vertrag/SCHEMA-trajectory.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-bericht.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-satz.vertrag.test.ts
- tests/vertrag/SCHEMA-vitest-bericht-text.vertrag.test.ts
- tests/vertrag/SCHEMA-vitest-dateien.vertrag.test.ts
- tests/vertrag/SCHEMA-vitest-lauf.vertrag.test.ts
- tests/vertragstest-paket-export.test.ts
- tests/vertragstest.test.ts
- tests/view-fmea.test.ts
- tests/views.auditor.test.ts
- tests/views.conformance.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
