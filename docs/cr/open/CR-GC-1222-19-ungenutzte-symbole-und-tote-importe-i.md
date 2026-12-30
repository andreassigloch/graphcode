# CR-GC-1222: 19 ungenutzte Symbole und tote Importe in src entfernen

**Erstellt:** 2026-12-30
**Item:** bok/items/ITEM-2026-2128.json

---

Konzept: `bok/docs/konzept/blackboxx.md` (§6, „Code ohne Modell“). Vom Auftraggeber am 30.12.2026 beauftragt. Reines Aufräumen, kein Verhalten ändert sich.

## Befund
19 Symbole in `src/` haben keinen Nutzer in `src/`, `tests/`, `scripts/` und den Skills und werden nicht über `src/index.ts` angeboten (geprüft über den TypeScript-Compiler und per Textsuche).
Dazu meldet `eslint src` 9 Fehler: ungenutzte Importe und Variablen.

## Umfang
Entfernen:
- `kernel/config.ts`: `ConfigErrorDaten`, `metricPolicyOf`
- `kernel/evaluation.ts`: `FindingSource`, `RuleCatalogProvenance`, `StripViolationContextAnfrage`, `StripViolationContextAntwort` (nur die Typen, die Schemas bleiben)
- `kernel/measure/fit-advisory.ts`: `computeSteerAdvisory` (der Kommentar an `steerAdvisoryFrom` verweist darauf und wird angepasst)
- `kernel/measure/focus-set.ts`: `istAnalyse`
- `kernel/merge.ts`: `MergeConflict`
- `kernel/mode-machines.ts`: `ModeMachineFinding`, `ModeMachineOf`
- `kernel/schema-fingerprint-contract.ts`: `SchemaFingerprint`
- `loop/target-profile.ts`: `CoverageElement`
- `projections/test-schlupf.ts`: `BindungsTeil`
- `projections/verification-report.ts`: `VitestDatei`
- `surface/mcp-server.ts`: `rawShapeOf`
- `surface/repo-pfad-contract.ts`: `RepoPfad`
- `surface/scaffold-docs.ts`: `skillTableRows`
- `surface/write.ts`: `GraphMutateInput`

Danach die Importe und Variablen entfernen, die `eslint src` als ungenutzt meldet.

## Vorarbeit
In einer Kopie auf Version 0.53.2 ausgeführt: 16 Dateien, 66 Zeilen weniger, 5 geändert. Build und eslint ohne Fehler, 108 passende Testdateien mit 3.471 Tests grün. Die volle Suite lief dort nicht zu Ende.

## Akzeptanz
- Build, eslint und die volle Suite sind grün.
- Vor dem Entfernen je Symbol noch einmal geprüft, dass seitdem kein Nutzer dazugekommen ist.

## Nicht im Umfang
Die 7 Symbole ohne gefundenen Nutzer, die öffentlich exportiert sind (u. a. `buildMcpServer`, `discriminate`, `ResponseCache`, `helpForRules`): Andere Repos könnten sie nutzen.
Umzug der Messwerkzeuge nach graphanalyze.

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
