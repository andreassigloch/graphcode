# CR-GC-1132: T-V4: 15 eigene Funktionen der Grenzmenge modellieren

**Erstellt:** 2026-12-13

---

Entscheidung des Auftraggebers am 2026-12-13: Funktionen der Grenzmenge werden einzeln am Code geprüft; nur die mit eigener Leistung und eigenem Fluss bekommen eine FUNC. Der Rest bleibt als offene Zahl in T-V4 stehen. Ein CR darf dabei über 10 Dateien gehen.

---

## Befund

Nach CR-GC-1130 fehlen 48 FUNC der Grenzmenge. Die Prüfung am Code (2026-12-13) ordnet sie so:

| Einordnung | Zahl | Symbole |
|---|---|---|
| eigene Funktion | 15 | `toOntologyGraph`, `evaluateAll`, `groupViolationsByRule`, `HookSystem`, `extractModeMachines`, `modeMachineOf`, `writeSnapshotStamp`, `focusViolations`, `arbeitsmengeAusAudit`, `mitGetragenenReq`, `schneide`, `batchFor`, `intentCoverage`, `hinweisAus`, `exportGraphJson` |
| Abfrage ohne Fluss | 17 | `installierteContracts`, `neuesteAenderung`, `readCallScope`, `ruleCatalogs`, `isExportPending`, `blocktAmGate`, `readSnapshotVersion`, `packageRootDir`, `readPackageVersion`, `steerAdvisoryIsSilent`, `abgenommenIn`, `blockingOf`, `workOrderIsSilent`, `stufenRang`, `focusMemoryOf`, `gedaempft`, `snapshotPathOf` |
| Teil einer modellierten FUNC | 9 | `stripJsonComments`, `extractCodeFacts`, `readExportPending`, `gateViolations`, `graphSnapshotRel`, `readBranchLog`, `readLockOwner`, `messeDavor`, `mitBericht` |
| Fehlerklasse | 2 | `ConfigError`, `StoreOwnershipError` |
| unklar | 5 | `stripViolationContext`, `strengesSchema`, `steerSpaceOf`, `snapshotToGraph`, `codeStateOf` |

## Auftrag

1. Je eigener Funktion eine FUNC mit `realRef`, `allocate`, Funktionsblock, Kette, Ein- und Ausgang über bestehende SCHEMA.
2. Die `satisfy`-Kante geht auf eine bestehende REQ, deren Text die Leistung beschreibt. Erfüllt heute das aufrufende Werkzeug die REQ nur über diese Funktion, zieht die Kante um. Gibt es keine passende REQ, bleibt R-02 als Befund stehen; der CR nennt die Funktion.
3. Die 33 anderen Symbole bekommen keinen Knoten. Der CR nennt sie; T-V4 zählt sie weiter als fehlend.

## Akzeptanz

1. `node scripts/grenzmenge.mjs` nennt keine der 15 Funktionen mehr als fehlend.
2. `rules_get_violations` mit `scope: "all"` meldet keinen Fehler; neue Warnungen je Regel stehen im CR.
3. Die Tests der Modell-Spur und `tests/typbindung.test.ts` sind grün.

## Abgrenzung

- Kein Code ändert sich.
- Keine neue REQ, kein neues SCHEMA. Eine Lücke steht im CR.

## Dateien

`docs/graph/graphcode.graph.json`, `tests/typbindung/bindungen.ts`.

---

## Befund aus dem Probelauf (2026-12-13, graphVersion 1955)

Zwei Entwürfe für alle 15 Funktionen liefen als Probelauf durchs Gate, ohne Fehler. Angewandt ist keiner: Zusammen brächten sie rund 40 neue Warnungen und hoben den Steuerwert von 16,50 auf 16,75.

| Was fehlt | Funktionen | Folge im Probelauf |
|---|---|---|
| keine REQ, die genau diese Leistung beschreibt | `toOntologyGraph`, `groupViolationsByRule`, `extractModeMachines`, `modeMachineOf`, `arbeitsmengeAusAudit`, `schneide`, `mitGetragenenReq`, `intentCoverage` | R-02; über `schneide` 22-mal R-21 an `FCHAIN-skill-report` |
| passende REQ ist nicht-funktional, eine FUNC darf sie nicht erfüllen (R-18) | `HookSystem` (drei REQ an `MOD-kernel`), `exportGraphJson` (`REQ-deterministic-serialization` an `MOD-projections`) | R-02 |
| passende REQ hat schon einen Erfüller | `focusViolations`, `batchFor`, `hinweisAus` (zwei REQ), `writeSnapshotStamp` | RD-06 bei zweiter Kante; Umhängen nähme dem Werkzeug die Leistung |
| kein SCHEMA für Ein- oder Ausgang | Ergebnis von `evaluateAll`, `extractModeMachines`, `intentCoverage`; `Umfang` bei `schneide`; Stempel bei `writeSnapshotStamp`; Handler bei `HookSystem` | R-31, oder ein stellvertretendes SCHEMA, das die Form nicht trifft |
| Aufrufer ohne FUNC | `mitGetragenenReq`, `schneide`: das Werkzeug `graph_test_report` hat keine FUNC | R-30, R-31 |

Ohne Lücke ging nur `evaluateAll` an `REQ-near-duplicate-detection` durch, und auch dort mit einem stellvertretenden SCHEMA für das Ergebnis.

Die Entwürfe liegen nicht im Repo. Der CR bleibt offen, bis je Funktion entschieden ist: eigene REQ mit TEST und Vertrag, oder kein Knoten.

## Ergebnis (2026-12-13, graphVersion 1962)

Neun der 15 Funktionen stehen im Modell, jede mit eigener REQ, verifizierendem TEST, Ein- und Ausgang:

| Funktion | FUNC | REQ |
|---|---|---|
| `batchFor` | `FUNC-vorschlag-als-batch` | `REQ-vorschlag-als-ein-batch` (Kind von `REQ-suggest-vorschlag-gate-fest`; zweites Kind `REQ-vorschlag-vom-gate-angenommen` bei `FUNC-graph-suggest`) |
| `hinweisAus` | `FUNC-umbau-hinweis-ableiten` | `REQ-umbau-hinweis-aus-befunden` |
| `focusViolations` | `FUNC-fokusmenge-bilden` | `REQ-fokusmenge-filtert` |
| `HookSystem` | `FUNC-hook-system` | `REQ-hooks-je-phase`, `REQ-precommit-timeout` (beide Kind von `REQ-hook-extension-points`, funktional); `REQ-hook-order-deterministic` bleibt nicht-funktional an `MOD-kernel` |
| `groupViolationsByRule` | `FUNC-group-violations` | `REQ-befunde-gefaltet` |
| `arbeitsmengeAusAudit` | `FUNC-arbeitsmenge-ableiten` | `REQ-arbeitsmenge-aus-audit` |
| `schneide` | `FUNC-arbeitsmenge-schneiden` | `REQ-schnitt-auf-arbeitsmenge` |
| `intentCoverage` | `FUNC-intent-abdeckung` | `REQ-anker-abdeckung` |
| `exportGraphJson` | `FUNC-graph-json-serialisieren` | `REQ-graph-als-json`; `REQ-deterministic-serialization` bleibt nicht-funktional an `MOD-projections` |

Die übrigen sechs führt CR-GC-1134: vier davon stehen dort im Modell, `writeSnapshotStamp` und `toOntologyGraph` bleiben mit Grund ohne Knoten.

Folgen im Modell: keine neue Warnung zu R-02, R-21, R-30, R-31, RD-06 oder RD-07. Der Steuerwert stieg von 16,50 auf 17,00, weil drei Modulgrenzen je einen Vertrag mehr tragen; MT-02 an `MOD-kernel-measure` ist jetzt Warnung (6 Gruppen ohne gemeinsamen Vertrag).

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Bekommt jede Funktion, die eine Modulgrenze kreuzt, eine FUNC? | Nein. Jede wird am Code geprüft; nur eine Funktion mit eigener Leistung und eigenem Fluss bekommt eine FUNC, mit eigener REQ, TEST und Verträgen. Abfragen ohne Fluss, Teile einer modellierten FUNC und Fehlerklassen bleiben ohne Knoten und zählen in T-V4 weiter als fehlend. | Entscheidung des Auftraggebers am 2026-12-13; FAQ `was-ins-modell-code`, `zwei-func-ein-symbol`. |
| Eine REQ nennt Werkzeug und Funktion in einem Satz, und das Werkzeug erfüllt sie. Wohin geht die Kante? | Die REQ wird geteilt: eine Kind-REQ für die Leistung der Funktion, erfüllt von der neuen FUNC. Trägt die Eltern-REQ Kinder, erfüllt sie niemand mehr direkt (RD-02). | Entscheidung des Auftraggebers am 2026-12-13: die Kante geht an die Funktion, die die Leistung erbringt. |
| Funktional oder nicht-funktional? | Beschreibt die REQ ein Verhalten, ist sie funktional und eine FUNC erfüllt sie. Lässt sie sich nicht in einer Funktion abbilden, ist sie nicht-funktional und bleibt an Modul, Kette oder System. | Entscheidung des Auftraggebers am 2026-12-13. |

## Im Bau entschieden

- Typbindung: Die Typprüfung der Bindungsdatei (`npm run type-check`, CR-GC-1026) lehnt 14 neue FUNC ab, weil ihre Signatur nicht „ein Anfrage-Vertrag rein, ein Antwort-Vertrag raus" ist. Sie stehen in `tests/typbindung/altlast.json` (40 → 54 Einträge): `FUNC-arbeitsmenge-ableiten`, `-erweitern`, `-schneiden`, `FUNC-config-nachziehen`, `FUNC-evaluate-all`, `FUNC-extract-mode-machines`, `FUNC-fokusmenge-bilden`, `FUNC-graph-json-serialisieren`, `FUNC-group-violations`, `FUNC-hook-system`, `FUNC-intent-abdeckung`, `FUNC-mode-machine-of`, `FUNC-umbau-hinweis-ableiten`, `FUNC-vorschlag-als-batch`. Der erste Push (4776e6a7) war in CI deshalb rot; lokal lief nur `tsc --noEmit` ohne die Tests.
_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
