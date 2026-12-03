# CR-GC-1058: MCP-Werkzeugflaeche, Rest aus ITEM-2026-687: (1) Service-Operationen graph_merge, graph_reseed, audit_trail, audit_stats aus der MCP-Liste in CLI-Verben (zusammen 2 Aufrufe in 32 Tagen, -5.204 Zeichen; das Verb ruft denselben Tool-Handler ueber den laufenden Host, sonst fehlt die Audit-Spur; graph_merge hinter aise integrate). (2) rules_evaluate + rules_get_violations zu einem Werkzeug mit Umfang-Parameter; graph_expand streichen (Tiefe 1 = graph_get_edges(uid), 4 Aufrufe). (3) src/surface/write.ts hat keinen FUNC-Knoten (bindWriteTools), die Testauswahl loest die Datei nur grob ueber MOD-surface auf — Ursache des Schlupfs in CR-GC-722

**Erstellt:** 2026-12-02
**Item:** bok/items/ITEM-2026-690.json (Lane: code)

---

## Root Cause

Die MCP-Werkzeugliste trägt Werkzeuge, die Agenten kaum rufen, und jedes kostet Kontext in jeder Sitzung.
Gemessen in ITEM-2026-687/690 (32 Tage): `graph_merge`, `graph_reseed`, `audit_trail` und `audit_stats` liefen zusammen
2-mal; ihre Beschreibungen kosten 5.204 Zeichen. `rules_evaluate` und `rules_get_violations` sind zwei Werkzeuge für
dieselbe Auswertung mit verschiedenem Umfang.

Stand 02.12.: `graph_merge`, `graph_reseed` in `src/surface/write.ts:401,448`; `audit_trail`, `audit_stats` in
`src/surface/audit.ts:195,224`; die Regel-Werkzeuge in `src/projections/report.ts`.

## Solution

Zwei Teile, je ein CR-Schnitt beim Bau (Grenze 10 Dateien):
1. **Service-Operationen als Verben:** `graph_merge`, `graph_reseed`, `audit_trail`, `audit_stats` verlassen die MCP-Liste
   und werden CLI-Verben. Das Verb ruft denselben Handler über den laufenden Host, damit die Audit-Spur bleibt.
   Skills und Doku, die die Werkzeuge nennen, werden umgestellt
   (per grep), der alte Pfad wird gelöscht.
2. **Ein Regel-Werkzeug:** `rules_evaluate` und `rules_get_violations` werden ein Werkzeug mit Parameter für den Umfang;
   Standard für `detail` ist `grouped` (CR-GC-1057). Alle Aufrufer in Skills, Tests und Hilfe werden umgestellt.

Nicht im Umfang: `graph_expand`. Seine Streichung klärt ITEM-2026-1822 (Entscheidung des Autors, 02.12.). Teil 3 des
Items (`write.ts` ohne FUNC) ist erledigt: die drei Werkzeuge tragen eigene FUNC mit `realRef` (CR-GC-813).

## Impact

Jeder Agent in jedem Repo mit graphcode sieht weniger Werkzeuge. Skills, die ein entfallenes Werkzeug nennen, brechen,
wenn sie nicht umgestellt werden: Der Bau greppt alle Skills in graphcode und sigloch-modules. Modellzüge für die
entfallenden Werkzeug-FUNCs und die neuen Verben. Danach: ITEM-2026-606 (ToolSearch-Zeile in die MCP-instructions).

## Akzeptanz

1. Die MCP-Liste nennt die vier Service-Operationen nicht mehr; die Verben laufen und schreiben die Audit-Spur.
2. Es gibt ein Regel-Werkzeug; kein Skill, Test oder Hilfetext nennt die alten Namen (grep).
   Nachtrag 2026-12-03: nicht in diesem CR eingelöst. Teil 2 baut CR-GC-1060 (graphcode), dazu CR-SM-466
   (`@sigloch/cr`) und CR-GVE-410 (graph-view-edit).
3. Volle Suite grün; RC-01 und RC-12 ohne neuen Befund.

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Bleiben selten gerufene Service-Operationen MCP-Werkzeuge? | Nein: `graph_merge`, `graph_reseed`, `audit_trail`, `audit_stats` werden CLI-Verben; `rules_evaluate` und `rules_get_violations` werden ein Werkzeug. `graph_expand` wird getrennt geklärt (ITEM-2026-1822). | Entscheidung des Autors am 2026-12-02 (ITEM-2026-690). |
| Wie schneidet sich dieser CR? | Dieser CR baut nur Teil 1 (Service-Operationen als Verben). Teil 2 (ein Regel-Werkzeug) wird ein eigener CR. | Entscheidung des Autors am 2026-12-02. Gezählt: 37 Dateien in graphcode nennen die vier Service-Werkzeuge, 57 die zwei Regel-Werkzeuge; dazu ruft `@sigloch/cr` `rules_evaluate` über den Host-Socket. |
| Wie heißen die Verben? | `graphcode merge`, `graphcode reseed`, `graphcode audit-trail`, `graphcode audit-stats`. | Entscheidung des Autors am 2026-12-02. |
| Wie heißt das eine Regel-Werkzeug (Teil 2)? | `rules_get_violations`; ein Parameter für den Umfang liefert das volle Bild. `rules_evaluate` entfällt. | Entscheidung des Autors am 2026-12-02: der Name mit 98 von 132 gemessenen Aufrufen bleibt. |
| Darf Teil 2 `CLAUDE.md` ändern? | Ja, Tabelle und ToolSearch-Zeile, im CR von Teil 2. | Zustimmung des Autors am 2026-12-02. |

## Schnitt Teil 1

- **Design** (im Budget von 10 Dateien): Die vier Handler bleiben im Werkzeug-Register und über den Host-Socket
  erreichbar; die MCP-Liste nennt sie nicht mehr. Vier Verben im CLI rufen sie über den laufenden Host.
- **Fan-out** (mechanisch, mit Zahl im Abschluss): Texte in Skills, README und Doku, die ein Werkzeug als
  MCP-Aufruf nennen, nennen das Verb. Tests, die den Handler im Prozess rufen, bleiben unverändert.
- Nicht in diesem CR: die Skill-Kopien in anderen Repos (Rollout). `aise integrate` ruft kein `graph_merge`
  (es integriert per git ff-merge); der frühere Satz dazu war falsch und ist gestrichen.

## Ergebnis Teil 1

- Code: Commits 6b7ab3f4, 241a5db3, 23ce7705 (Lane ITEM-2026-690). Design in vier Dateien:
  `src/surface/service-verbs.ts` (neu), `mcp-server.ts`, `cli-args.ts`, `src/cli.ts`.
- Fan-out: 12 Dateien mit Texten (Skills, README, Doku, Hinweise im Code, zwei Tests dazu), dazu fünf
  Testdateien und der neu erzeugte Vertragstest `SCHEMA-cli-command`. Tests, die den Handler im Prozess
  rufen, sind unverändert.
- Aufrufform: `graphcode <verb> ['<json>']`, Ergebnis als JSON auf stdout, Fehler auf stderr mit Exit 1.
- Läuft kein Host, endet das Verb mit Meldung und Exit 1. Einen Weg ohne Host, der die Audit-Spur hält,
  gibt es im Code nicht.
- Modell (v1733 bis v1735): `FUNC-service-verbs`, `FLOW-service-verb-aufruf`,
  `REQ-service-verb-ruft-host` mit `TEST-service-verbs`, `REQ-mcp-liste-ohne-service-operationen` an
  `TEST-agent-agnostic`; Knoten CR-GC-1059 entfernt (Datei war versehentlich angelegt und gelöscht).
- Akzeptanz 2 (ein Regel-Werkzeug) gehört zu Teil 2 (ITEM-2026-1825).
- Abweichung 1: Die erste Integration war rot an zwei Tests mit fester Erwartung (Zahl der Verben, Version des
  Skills se:import-code); beide nachgezogen.
- Abweichung 2: `aise integrate` baut vor `npm test` nicht; der Test gegen `dist/cli.js` braucht den Build
  des neuen Codes. Für die Integration lag der Build der Lane im Hauptordner.
- Befund, nicht behoben: `graph_reseed` schreibt keinen Audit-Eintrag, und `graphcode rewind` ruft
  `harness.reseed` ohne die Werkzeug-Schicht. Beides bestand vor diesem CR.

---

## Umfang laut `graph_impact`

Wurzeln: die FUNC der sechs Werkzeuge in `write.ts`, `audit.ts`, `report.ts`. Läuft nach CR-GC-1053 und CR-GC-1057.
Braucht eine laufende graphcode-Sitzung für die Modellzüge.
