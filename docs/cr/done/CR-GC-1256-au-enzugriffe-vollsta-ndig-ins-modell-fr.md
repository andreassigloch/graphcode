# CR-GC-1256: Außenzugriffe vollständig ins Modell: fremde Programme als Akteure, Umgebungswerte als Parameter

**Erstellt:** 2026-12-31
CR-GC-1206 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2026-12-31, nur geschnitten, Bau nicht freigegeben. Erster von zwei CR: Dieser zeigt im Modell, was das System von außen nutzt. Der zweite leitet daraus je Box den Rahmen ab und sperrt den Rest. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 2 und 3.

## Befund

Ein Zugriff nach außerhalb der Systemgrenze ist ein Fluss zu einem Akteur, ein vorab gelieferter Wert ist ein Parameter (Festlegung des Auftraggebers, 2026-12-31). Eine eigene Art „Effekt“ gibt es nicht. Das Modell kennt drei Akteure: ACTOR-auftraggeber, ACTOR-dashboard, ACTOR-learning-engine. Der Code startet weitere fremde Programme, die im Modell fehlen (Textsuche in `src/` auf `2a084d22`):

| Außen | Stelle im Code | Funktion im Modell |
|---|---|---|
| git | `src/surface/measured.ts:146` | FUNC-messaufbau |
| git | `src/surface/rewind.ts:59` | FUNC-rewind |
| git | `src/projections/sicht-ablage.ts:54` | FUNC-sicht-ablage |
| git | `src/projections/trajectory.ts:110` | FUNC-codestand |
| git | `src/projections/verlauf-repo.ts:36` | FUNC-stand-verlauf |
| git | `src/projections/test-selection-audit.ts:498`, `:520` | Datei von FUNC-plan-code-lane und FUNC-testauswahl-pruefen; Zuordnung im Bau belegen |
| Dokumentwandler (pandoc und PDF-Werkzeug) | `src/surface/render-verb.ts:65`, `:116` | FUNC-render-verb |
| Prozessliste des Betriebssystems (`ps`) | `src/surface/tool-context.ts:98` | FUNC-tool-context |
| Paketmanager (npm, pnpm, yarn) | `src/surface/init-verb.ts:41`, `src/surface/upgrade.ts:180` | FUNC-init-verb, FUNC-upgrade |

Kein fremdes Programm: `src/surface/vertragstest-verb.ts:103` startet den eigenen Erzeuger in einem Kindprozess, das bleibt innerhalb der Grenze. Der Viewer, den `src/surface/gve.ts` startet, ist mit ACTOR-dashboard schon da.

Werte aus der Umgebung ohne Parameter im Modell sind Kandidaten: `src/surface/mcp-server.ts:318` (Port des Hosts), `src/surface/init-verb.ts:47` (PATH), `src/surface/gve.ts:154`, `:227`, `:301`, `src/cli.ts:142`.

Die Liste ist eine Textsuche und damit eine Untergrenze.

## Ziel

- Jeder Zugriff auf ein fremdes Programm oder Netzziel steht im Modell als Akteur mit Anfrage- und Antwortfluss, je mit Vertrag.
- Jeder Wert aus der Umgebung steht als Parameter in genau einer Anforderung.
- Zustand, den mehrere Funktionen teilen, gehört einer Funktion mit Vertrag.

## Umfang

- Zuerst vollständig zählen, über den Syntaxbaum statt über Textsuche: Prozessstart, Netz, Umgebung, Dateizugriff, Uhr, Zufall, je Funktion. Die Zählung ist die Grundlage für den zweiten CR.
- Akteure nach FAQ `fremdsystem-als-akteur` anlegen, so wenige wie möglich: ein Akteur je fremder Rolle, nicht je Befehl. Flusspaar an jede rufende Funktion, eine Adapter-Funktion nur, wo der Code eine hat.
- Rufen mehrere Funktionen git je für sich, den vorhandenen Constraint „ein Adapter je Akteur“ (FUNC-ein-adapter-je-akteur) prüfen: einen gemeinsamen Zugang im Code schaffen oder begründen, warum nicht.
- Parameter nach FAQ `systemparameter`: Wert in eckiger Klammer in der Anforderung, kein eigener Knoten.
- Dateizugriffe: geteilte Dateien nach FAQ `geteilter-zustand`. Dateien, die nur eine Funktion nutzt, sowie Uhr und Zufall nur zählen; ihre Form klärt der zweite CR.

## Abnahme

- Die Zählung liegt je Funktion vor. Gegenprobe: Sie findet alle Stellen der Tabelle oben und meldet eine probeweise eingebaute neue Stelle.
- Jeder gezählte Prozessstart, Netzzugriff und Umgebungswert hat einen Fluss zu einem Akteur oder einen Parameter; die Ausnahme „eigener Kindprozess“ ist genannt.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler, keine neue Warnung.
- Neue Verträge haben ihren Vertragstest; `node dist/cli.js typbindung` meldet nicht mehr nicht prüfbare Funktionen als vorher.
- `npm run type-check` und `npm run verify:code` grün.

## Nicht in diesem CR

- Sperren: Solange das Modell unvollständig ist, würde eine Sperre richtigen Code ablehnen. Das ist der zweite CR.
- Neue Elementtypen, Merkmale oder Regeln in contracts: Akteur, Fluss, Vertrag und Parameter reichen dafür.
- Funktionen zwischen Funktionsblöcken umlagern: eigener Schritt in ITEM-2026-2130.
- Andere Repos: Jedes Projekt vervollständigt sein eigenes Modell.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Ist die Antwort eines Akteurs, den eine Funktion selbst fragt, ein Parameter ihrer Signatur? | Nein (Typbindung, Regel 2b). | Die Antwort entsteht in der Funktion, sie wird ihr nicht übergeben. |
| Wie kommt git ins System? | Über die eine Funktion `git-aufruf`. | Vorhandene Vorgabe „ein Adapter je Akteur". |

## Im Bau entschieden

- **Fünf Akteure statt vier:** Versionsverwaltung, Dokumentwandler, Paketmanager, Betriebssystem und neu **Viewer-Server**. Abweichung vom Befund („Viewer = ACTOR-dashboard"): Das Dashboard im Browser fragt graphcode, den Viewer-Server startet, beendet und fragt graphcode. Das sind zwei Rollen; mit einem Akteur meldet FC-06 zwei Ketten mit widersprüchlichen Auslösern. Start und Ende des Viewers sind auf den neuen Akteur umgehängt.
- **Neue Funktion `sitzungsprozess`** (`resolveOwnerPid`, eine vorhandene Funktion): Die Prozessauskunft hängt an ihr statt am Werkzeug-Kontext. Am Werkzeug-Kontext macht die Antwort des Betriebssystems zwei Ketten auslöserlos (FC-06).
- **Umgebungswerte** sind die Umgebungsvariablen samt HOME und TMPDIR. Prozessnummer, Arbeitsordner, Argumente, Plattform und Rechnername sind gezählt, aber nicht als Parameter modelliert. `env` unverändert an Kindprozesse weiterzureichen ist kein gelesener Wert.
- **Anforderungen der Umgebungswerte** hängen als Kinder unter vorhandenen Anforderungen.
- **Verhalten:** unverändert. Neu sind nur Parse-Schritte an den Grenzen; ein unpassender Wert, den es bisher nicht gab, wirft.
- **Sicht-Ablage:** Die Hilfsfunktion `git` entfällt, das Lesen des Commit-Standes steht in `loeseFest`. Mit dem gemeinsamen git-Zugang lag der Aufruf sonst vier Aufrufe tief, RC-12 sieht drei.
- **Unverträgliche Exporte:** keine.

## Offen

- Gemeinsam genutzte Dateien (Tabelle oben) gehören noch nicht je einer Funktion mit Vertrag. Ausgegliedert nach CR-GC-1258, vor CR-GC-1257: je Datei eine Funktion, teils Umbau im Code.
- `tests/aussenzugriffe.test.ts` liest ganz `src/`, die Testauswahl je Änderung wählt ihn dabei nicht; eine neue Stelle meldet erst der volle Lauf. Die Sperre in Hook und CI bringt CR-GC-1257.

## Zählung (Stand Bauende)

`node scripts/aussenzugriffe.mjs` über `src/`, 446 Fundstellen: prozessstart 7, netz 4, umgebung 86, signal 7, datei 309, uhr 29, zufall 3, unklar 1. Gegenprobe: `tests/aussenzugriffe.test.ts`; über den Stand vor dem Bau (1cacebf8) findet sie alle Stellen der Tabelle im Befund. Nicht sichtbar: Zugriffe innerhalb fremder Pakete (u. a. ruft `@sigloch/graphify` selbst `pdftotext`), berechnete Namen und Verweise, die erst in einer anderen Datei benutzt werden. Zugeordnet wird über `realRef`; eine Hilfsfunktion zählt bei den Funktionen, die sie benutzen.

| Funktion | Prozessstart | Netz | Umgebung | Signal | Datei | Uhr | Zufall | unklar |
|---|---|---|---|---|---|---|---|---|
| (keine) build-stamp.ts |  |  |  |  |  | 2 |  |  |
| (keine) scaffold-docs.ts |  |  |  |  | 1 |  |  |  |
| aufrufbereich |  |  |  |  | 1 |  |  |  |
| auto-export |  |  |  |  |  | 1 |  |  |
| bind-tools |  |  | TMPDIR |  | 3 |  |  |  |
| check-code-conformance |  |  |  |  | 25 |  |  |  |
| claim-store-lock |  |  | hostname, pid | 1 | 11 | 3 |  |  |
| cli-dispatch |  |  | GRAPHCODE_HOST_PORT, argv, cwd | 2 |  |  |  |  |
| codestand |  |  |  |  | 1 |  |  |  |
| collect-status |  | Viewer fragen | hostname, pid | 1 | 8 |  |  |  |
| config-nachziehen |  |  |  |  | 3 |  |  |  |
| create-harness |  |  |  |  | 1 | 1 |  |  |
| deduce-tests |  |  |  |  | 1 |  |  |  |
| emit-trajectory |  |  |  |  | 2 |  |  |  |
| emit-update-event |  |  |  |  |  | 1 |  |  |
| erzeuge-vertragstests |  |  |  |  | 6 |  |  | 1 |
| evaluate-all |  |  |  |  | 1 |  |  |  |
| export-marke-lesen |  |  |  |  | 2 |  |  |  |
| export-marker |  |  |  |  | 2 | 1 |  |  |
| export-marker-clear |  |  |  |  | 1 |  |  |  |
| extract-code-facts |  |  |  |  | 25 |  |  |  |
| extract-mode-machines |  |  |  |  | 2 |  |  |  |
| git-aufruf | git |  |  |  |  |  |  |  |
| graph-export-snapshot |  |  | pid |  | 9 |  |  |  |
| graph-generate-tool |  |  |  |  | 4 |  |  |  |
| graph-mutate-tool |  |  |  |  | 2 |  |  |  |
| guardrails-content |  |  |  |  | 5 |  |  |  |
| gve-sessions |  |  | hostname, pid | 1 | 5 |  |  |  |
| gve-supervise | Viewer | Viewer fragen | CI, GRAPHCODE_GVE_BIN, GRAPHCODE_NO_GVE, VITEST, alle weitergereicht, execPath, hostname, pid | 2 | 16 | 6 |  |  |
| harness-cli |  |  | HOME |  | 88 |  |  |  |
| held-back-traces |  |  |  |  | 2 |  |  |  |
| host-socket |  | eigener Socket |  |  | 2 |  |  |  |
| import-code-verb |  |  |  |  | 4 | 1 |  |  |
| import-sysml-verb |  |  |  |  | 1 |  |  |  |
| init-verb | Paketmanager |  | PATH, platform |  | 3 |  |  |  |
| installierte-contracts |  |  |  |  | 2 |  |  |  |
| load-config |  |  |  |  | 1 |  |  |  |
| merge-nodes |  |  |  |  | 1 |  |  |  |
| messaufbau |  |  | TMPDIR |  | 8 | 1 |  |  |
| mitgliedsname |  |  |  |  | 1 |  |  |  |
| mutate |  |  |  |  | 2 |  |  |  |
| neueste-aenderung |  |  |  |  | 2 |  |  |  |
| open-store |  |  |  |  | 12 |  |  |  |
| paketstand |  |  |  |  | 2 |  |  |  |
| precommit-hooks |  |  |  |  |  | 1 |  |  |
| render-sysml-verb |  |  |  |  | 3 |  |  |  |
| render-verb | pandoc/weasyprint |  |  |  | 5 |  |  |  |
| rewind |  |  |  |  | 3 |  |  |  |
| seed-from-json |  |  |  |  | 1 |  |  |  |
| serve-sse |  | Bridge (HTTP) |  |  |  |  |  |  |
| serve-stdio |  |  | GRAPHCODE_HOST_PORT, alle weitergereicht, cwd |  |  |  |  |  |
| service-verbs |  |  |  |  | 1 |  |  |  |
| session-shutdown |  |  |  | 1 |  | 1 |  |  |
| sicht-ablage |  |  | pid |  | 9 |  |  |  |
| sitzungsprozess | ps |  | ppid |  |  |  |  |  |
| snapshot-pfad |  |  |  |  | 2 |  |  |  |
| sperrbesitzer |  |  |  |  | 1 |  |  |  |
| stand-verlauf |  |  | pid |  | 5 | 2 |  |  |
| sync-skills |  |  |  |  | 17 |  |  |  |
| target-profile-load |  |  |  |  | 2 |  |  |  |
| test-ingest |  |  |  |  | 2 | 1 |  |  |
| testauswahl-pruefen |  |  |  |  | 10 |  |  |  |
| tool-context |  |  | ppid |  | 4 | 6 | 3 |  |
| typbindung-verb |  |  |  |  | 5 |  |  |  |
| upgrade | Paketmanager |  | execPath, hostname, pid | 2 | 10 | 1 |  |  |
| verlauf-ohne-host |  |  |  |  | 1 |  |  |  |
| vermerkter-viewer |  |  | pid |  | 1 |  |  |  |
| vertragstest-verb | eigener Kindprozess |  | execPath |  | 2 |  |  |  |
| write-snapshot-stamp |  |  |  |  | 3 |  |  |  |

Dateien, die mehr als eine Funktion nutzt (aus dem Code zusammengestellt, nicht maschinell; **noch nicht im Modell**, siehe „Offen"):

| Datei | genutzt von |
|---|---|
| `.graphcode/owner.lock` | claim-store-lock, collect-status, upgrade |
| `.graphcode/sessions/` | gve-sessions, Aufsicht über den Viewer (gve-supervise) |
| `docs/views/dashboard.url` | gve-supervise, collect-status (schreibt der Viewer) |
| Modell-Snapshot unter `docs/graph` | graph-export-snapshot schreibt; rewind, sicht-ablage, stand-verlauf, vertragstest-verb lesen |
| `.mcp.json` | harness-cli, collect-status |
| `graphcode.config.jsonc` | harness-cli schreibt, load-config liest |
| `.claude/settings.json` | harness-cli, config-nachziehen |
| Audit-Protokoll und Trajektorie unter `.graphcode/` | tool-context, emit-trajectory, audit-trail, audit-stats |

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2559, Tiefe 1, Wurzeln: `FUNC-messaufbau`, `FUNC-rewind`, `FUNC-sicht-ablage`, `FUNC-codestand`, `FUNC-stand-verlauf`, `FUNC-plan-code-lane`, `FUNC-testauswahl-pruefen`, `FUNC-render-verb`, `FUNC-tool-context`, `FUNC-init-verb`, `FUNC-upgrade`._

Reichweite: 63 Elemente (FLOW 46, FUNC 17); Blackbox-Rand 39, nicht geoeffnet.

Dateien (realRef, 12):
- src/kernel/harness.ts
- src/kernel/own-kuzu.ts
- src/projections/sicht-ablage.ts
- src/projections/test-selection-audit.ts
- src/projections/trajectory.ts
- src/projections/verlauf-repo.ts
- src/surface/init-verb.ts
- src/surface/measured.ts
- src/surface/render-verb.ts
- src/surface/rewind.ts
- src/surface/tool-context.ts
- src/surface/upgrade.ts

Tests (`graph_tests`, 99):
- tests/aenderungsmeldung.test.ts
- tests/audit.code-state.test.ts
- tests/cli.scaffold.test.ts
- tests/config-nachziehen.test.ts
- tests/config.test.ts
- tests/contracts.kernel.test.ts
- tests/flow-vertraege.test.ts
- tests/gitignore.test.ts
- tests/graph-version.start-from-snapshot.test.ts
- tests/harness-handle.test.ts
- tests/init-verb.test.ts
- tests/knowledge-binding.test.ts
- tests/mit-harness.test.ts
- tests/mutate.schema-guard.test.ts
- tests/no-default-policy-when-judging.test.ts
- tests/occ-delta.test.ts
- tests/policy-herkunft.test.ts
- tests/render-verb.test.ts
- tests/rewind.test.ts
- tests/rig-measured.test.ts
- tests/sicht-ablage-fehler.test.ts
- tests/sicht-ablage-fluesse.test.ts
- tests/sicht-ablage-name.test.ts
- tests/sicht-ablage-staende.test.ts
- tests/sicht-aufloesung-staende.test.ts
- tests/sicht-vorschlag-als-stand.test.ts
- tests/sicht-vorschlag-uebernommen.test.ts
- tests/store-lock.test.ts
- tests/test-auswahl.verify-code-fehlende-datei.test.ts
- tests/test-selection.audit.test.ts
- tests/test-selection.geladen.test.ts
- tests/test-von-hand.test.ts
- tests/tool-context.test.ts
- tests/tool-contract.test.ts
- tests/upgrade.test.ts
- tests/verlauf.test.ts
- tests/vertrag/SCHEMA-arbeitsmenge-aus-audit-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-audit-record.vertrag.test.ts
- tests/vertrag/SCHEMA-aufrufbereich.vertrag.test.ts
- tests/vertrag/SCHEMA-cli-command.vertrag.test.ts
- tests/vertrag/SCHEMA-code-lane-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-code-lane-plan.vertrag.test.ts
- tests/vertrag/SCHEMA-codestand.vertrag.test.ts
- tests/vertrag/SCHEMA-emit-trajectory-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-evaluate-all-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-evaluation.vertrag.test.ts
- tests/vertrag/SCHEMA-export-answer.vertrag.test.ts
- tests/vertrag/SCHEMA-export-markdown-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-marke-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-marke.vertrag.test.ts
- tests/vertrag/SCHEMA-fremdaufruf-schritt.vertrag.test.ts
- tests/vertrag/SCHEMA-fremdaufruf-tiefe.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-config.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-hook-system.vertrag.test.ts
- tests/vertrag/SCHEMA-impacted-tests.vertrag.test.ts
- tests/vertrag/SCHEMA-init-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-init-report.vertrag.test.ts
- tests/vertrag/SCHEMA-install-result.vertrag.test.ts
- tests/vertrag/SCHEMA-lock-owner.vertrag.test.ts
- tests/vertrag/SCHEMA-markdown-text.vertrag.test.ts
- tests/vertrag/SCHEMA-mcp-tool-registry.vertrag.test.ts
- tests/vertrag/SCHEMA-messaufbau-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-messaufbau.vertrag.test.ts
- tests/vertrag/SCHEMA-mitgliedsname.vertrag.test.ts
- tests/vertrag/SCHEMA-mutate-command.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-paketstand.vertrag.test.ts
- tests/vertrag/SCHEMA-policy-nachziehen-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-policy-nachziehen-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-render-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-render-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-rewind-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-rewind-summary.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-violation.vertrag.test.ts
- tests/vertrag/SCHEMA-scaffold-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-ablage-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-aufgeloest.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-rueckmeldung.vertrag.test.ts
- tests/vertrag/SCHEMA-skill-sync-result.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-stand.vertrag.test.ts
- tests/vertrag/SCHEMA-sperrbesitzer.vertrag.test.ts
- tests/vertrag/SCHEMA-steering-snapshot.vertrag.test.ts
- tests/vertrag/SCHEMA-store-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-take-steering-snapshot-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-test-impact-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-testauswahl-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-testauswahl-bericht.vertrag.test.ts
- tests/vertrag/SCHEMA-tool-context.vertrag.test.ts
- tests/vertrag/SCHEMA-upgrade-report.vertrag.test.ts
- tests/vertrag/SCHEMA-verlauf-request.vertrag.test.ts
- tests/vertrag/SCHEMA-verlauf.vertrag.test.ts
- tests/vertrag/SCHEMA-work-set.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-entwurf-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-zug-entwurf.vertrag.test.ts
- tests/werkzeug-register-typ.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
