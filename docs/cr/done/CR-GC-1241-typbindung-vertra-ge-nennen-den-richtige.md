# CR-GC-1241: Typbindung: Verträge nennen den richtigen Gegenstand

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2026-12-31 nach CR-GC-1221. Fünf CR räumen `tests/typbindung/altlast.json` leer, je einer für eine Ursache. Reihenfolge: Gegenstand, Kernel, Projektionen, Verben, Harness. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12.

## Befund

Gemessen am 2026-12-31 auf `850e4c4a`: Altlast-Liste geleert, `node dist/cli.js typbindung`, `npm run type-check`. Ergebnis: 37 Typfehler, 5 weitere Einträge sind nicht prüfbar, ihre Markierung wirkt nicht.

Bei zehn Funktionen nennt das Modell den falschen Gegenstand. Der Code ist richtig und nimmt schon eine einzige Anfrage.

| Funktion | Vertrag sagt | Code tut |
|---|---|---|
| FUNC-compute-readiness | nimmt einen Befund | nimmt die Auswertung (SCHEMA-evaluation) |
| FUNC-score-completeness | nimmt einen Befund, gibt eine Marke | nimmt und gibt Listen |
| FUNC-function-criticality | gibt einen Eintrag | gibt eine Liste |
| FUNC-module-metrics | gibt einen Eintrag | gibt eine Liste |
| FUNC-export-marker | nimmt die Marke | nimmt den Repo-Pfad und schreibt die Marke |
| FUNC-export-marker-clear | nimmt die Marke | nimmt den Repo-Pfad |
| FUNC-schema-guard | nimmt den Fingerabdruck | nimmt die Ontologie-Beschreibung und gibt den Fingerabdruck |
| FUNC-gve-sessions | nimmt nichts, gibt einen Sitzungseintrag | nimmt den Repo-Pfad, gibt die Liste der lebenden Prozesse |
| FUNC-load-config | nicht prüfbar: zwei Anfragen (SCHEMA-metric-policy, SCHEMA-repo-pfad) | FLOW-config-request trägt die Antwort als Anfrage |
| FUNC-target-profile-load | nicht prüfbar: Richtung von FLOW-target-profile offen | lädt das Zielprofil aus der Datei |

## Ziel

Jeder Fluss dieser zehn Funktionen trägt den Vertrag, den der Code wirklich nimmt und gibt. Das Verhalten ändert sich nicht.

## Umfang

- Modell: die Verträge an den Anfrage- und Antwortflüssen der zehn Funktionen. Vorhandene Verträge zuerst nutzen (SCHEMA-repo-pfad, SCHEMA-evaluation).
- Listen bekommen einen Listenvertrag. Für FUNC-function-criticality, FUNC-module-metrics (`@sigloch/contracts`) und FUNC-score-completeness (`@sigloch/graphcode-client`) gehört er ins Paket, in dem der Eintragsvertrag liegt; nicht lokal nachbauen. Diese Paketänderung ist eine Vorbedingung und läuft über den Hüter von sigloch-modules. Bis das Paket veröffentlicht ist, bleiben diese drei Einträge stehen und der CR offen.
- Bei FUNC-load-config und FUNC-target-profile-load erst im Code nachsehen, wer wen aufruft, dann den Fluss richten.
- Vertragstests der geänderten Verträge neu erzeugen, `tests/typbindung/bindungen.ts` ebenso.

## Abnahme

- Die Einträge dieses CR stehen nicht mehr in `tests/typbindung/altlast.json`; `node dist/cli.js typbindung` meldet jede dieser Funktionen als gebunden, keine als nicht prüfbar.
- `npm run type-check` ohne Fehler, ohne neues `@ts-expect-error`, `as any` oder `as unknown` an diesen Funktionen.
- Rot-Probe: Ein Feld in einem der geänderten Verträge umbenennen, der Typprüfer meldet die Bindung; danach zurück.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler, RC-08, RC-09, RC-12 und RC-13 bleiben bei 0.
- `npm run verify:code` grün.

## Nicht in diesem CR

- Signaturen im Code ändern: hier ist nur der Vertrag falsch.
- Umlagern von Funktionen zwischen Funktionsblöcken (ITEM-2026-2130, eigener Schritt).
- Neue Regeln oder Elementtypen, Veröffentlichung.
- Die 34 Funktionen, die der Generator als nicht prüfbar meldet und die nicht auf der Liste stehen (17 Richtung offen, 10 nicht exportiert, 6 mehrere Operationen, 1 SCHEMA ohne realRef). Sie sind nicht rot, sondern ungeprüft; das ist ein eigenes Thema.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

- **Vier neue Verträge**, weil es keinen passenden gab: SCHEMA-geladene-config, SCHEMA-geladenes-zielprofil, SCHEMA-lebende-sitzungen, SCHEMA-ontologie-beschreibung. Je ein Vertragstest. Die drei Erzeuger parsen ihre Antwort, der Schema-Guard parst seine Anfrage.
- **SCHEMA-ontologie-beschreibung ohne Regeln:** Der Fingerabdruck liest sie nicht.
- **Vorhandene Verträge genutzt:** SCHEMA-evaluation an den beiden Anfragen der Marken-Rechnung, SCHEMA-repo-pfad an den drei Marker-Flüssen und an der Config-Anfrage.
- **Fünf fehlende Flüsse ergänzt**, jeder am Aufruf im Code belegt: Antwort der Config an das Harness, Anfrage der Aufsicht nach lebenden Sitzungen, drei Anfragen an das Laden des Zielprofils.
- **Eine Kante entfernt:** Das Zielprofil ging im Modell an graph_mutate. Dieses Werkzeug lädt es nicht; die Aufrufer sind graph_generate, graph_readiness und der Vorschlag.
- **Kontextgrenze:** Der Vertrag hängt nur noch an der Anfrage für die Leitplanken; dort wird er jetzt geprüft, sonst entstünde ein neuer Befund RC-04.
- **Ein Test nachgezogen:** `tests/conformance.wrapped-symbols.test.ts` nahm die Config als äußersten Vertrag der Datei an. Das ist jetzt die geladene Config.
- **Rot-Probe:** `name` in der Ontologie-Beschreibung umbenannt und den Eintrag der lebenden Sitzungen auf Text gestellt: Die Bindung wird rot. Bei Config und Zielprofil leitet der Code seinen Typ aus dem Vertrag ab; dort wird nicht die Bindung rot, sondern jeder Verwender.
- **Listenverträge aus den Paketen** (CR-SM-546, contracts 12.26.0, graphcode-client 3.5.0): Die drei vorhandenen Verträge für Kritikalität, Modulkennzahlen und Marken zeigen jetzt auf die Liste statt auf den Eintrag. Kein neuer Knoten: Jeder trägt nur einen Fluss, der Eintragsvertrag wäre ohne Fluss.
- **SCHEMA-regelbefunde neu:** die Befundliste, die die Marken-Rechnung nimmt. Zwei lokale Nachbauten derselben Liste (Anfrage der Faltung, Anfrage der Kontextentfernung) sind samt Vertragstest entfernt, ihre Flüsse tragen den Paketvertrag. Die Fokusmenge bleibt: Ihre Befundform schreibt die Felder anders.
- **Ein zweiter Test nachgezogen:** `tests/conformance.wrapped-symbols.test.ts` nennt die Listenverträge.

## Stand

Alle zehn Funktionen sind gebunden, ihre Einträge stehen nicht mehr in der Altlast-Liste. Typbindung: 71 gebunden, 29 Altlast, 53 nicht prüfbar. Regellauf: 0 Fehler, RC-08, RC-09, RC-12 und RC-13 bei 0, RC-04 von 71 auf 70. `npm run verify:code` fuhr wegen der Sperrdatei die volle Suite: 618 Dateien, 17254 Tests, grün.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2496, Tiefe 1, Wurzeln: `FUNC-compute-readiness`, `FUNC-score-completeness`, `FUNC-function-criticality`, `FUNC-module-metrics`, `FUNC-export-marker`, `FUNC-export-marker-clear`, `FUNC-schema-guard`, `FUNC-gve-sessions`, `FUNC-load-config`, `FUNC-target-profile-load`._

Reichweite: 31 Elemente (FLOW 16, FUNC 15); Blackbox-Rand 17, nicht geoeffnet.

Dateien (realRef, 9):
- packages/contracts/src/se/function-criticality.ts
- packages/contracts/src/se/metric-rules.ts
- packages/graphcode-client/src/readiness.ts
- src/kernel/config.ts
- src/kernel/evaluation.ts
- src/kernel/export-marker.ts
- src/kernel/schema-guard.ts
- src/loop/target-profile.ts
- src/surface/gve-sessions.ts

Tests (`graph_tests`, 35):
- tests/config.test.ts
- tests/flow-contracts.test.ts
- tests/flow-vertraege.test.ts
- tests/graph-timetravel.test.ts
- tests/gve-supervision.test.ts
- tests/kontextgrenze.config.test.ts
- tests/mcp.readiness.test.ts
- tests/metrics.test.ts
- tests/no-default-policy-when-judging.test.ts
- tests/policy-herkunft.test.ts
- tests/readiness.completeness.test.ts
- tests/readiness.model.test.ts
- tests/rig-measured.test.ts
- tests/schema-guard.test.ts
- tests/security.path-containment.test.ts
- tests/target-profile.test.ts
- tests/vertrag/SCHEMA-completeness.vertrag.test.ts
- tests/vertrag/SCHEMA-config-error-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-export-pending.vertrag.test.ts
- tests/vertrag/SCHEMA-function-criticality.vertrag.test.ts
- tests/vertrag/SCHEMA-graphcode-config.vertrag.test.ts
- tests/vertrag/SCHEMA-import-doc-limits.vertrag.test.ts
- tests/vertrag/SCHEMA-kontextgrenze.vertrag.test.ts
- tests/vertrag/SCHEMA-metric-policy.vertrag.test.ts
- tests/vertrag/SCHEMA-module-metrics.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-readiness-report.vertrag.test.ts
- tests/vertrag/SCHEMA-repo-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-violation.vertrag.test.ts
- tests/vertrag/SCHEMA-schema-fingerprint.vertrag.test.ts
- tests/vertrag/SCHEMA-session-registry.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-json-comments-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-strip-json-comments-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-target-profile.vertrag.test.ts
- tests/views.auditor.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
