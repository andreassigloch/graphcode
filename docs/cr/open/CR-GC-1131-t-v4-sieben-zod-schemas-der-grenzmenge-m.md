# CR-GC-1131: T-V4: sieben Zod-Schemas der Grenzmenge modellieren

**Erstellt:** 2026-12-13

---

Entscheidung des Auftraggebers am 2026-12-13: Die Zod-Schemas, die eine Modulgrenze kreuzen und im Modell fehlen, werden als SCHEMA modelliert.

---

## Befund

`node scripts/grenzmenge.mjs` nennt am 2026-12-13 (graphVersion 1946) sieben Zod-Schemas, die eine Modulgrenze kreuzen und keinen Knoten haben:

| Symbol | Geholt von |
|---|---|
| `src/kernel/config.ts#GraphcodeConfigSchema` | MOD-projections, MOD-surface |
| `src/kernel/config.ts#PolicySourceSchema` | MOD-projections |
| `src/kernel/config.ts#FrameTextLanguageSchema` | MOD-projections |
| `src/kernel/evaluation.ts#GroupedViolationSchema` | MOD-surface |
| `src/kernel/measure/fit-advisory.ts#SteerAdvisory` | MOD-loop, MOD-surface |
| `src/kernel/measure/work-order.ts#WorkOrder` | MOD-surface |
| `src/loop/umbau-ausloeser.ts#UmbauHinweis` | MOD-projections |

## Auftrag

1. Je Symbol ein SCHEMA mit Beschreibung und `realRef` auf das Zod-Symbol.
2. Je SCHEMA ein Vertragstest, erzeugt mit `graphcode vertragstest <uid>`, und ein TEST mit `verify` auf das SCHEMA und `testRefs` auf die Datei.
3. Kein neuer FLOW: Ein SCHEMA ohne FLOW darf stehen, wenn ein Vertragstest es prüft (FAQ `flow-ein-schema`, Punkt 5). Wo ein bestehender FLOW genau diese Form trägt, nennt der Bau ihn im CR; er hängt ihn nicht um.

## Akzeptanz

1. `node scripts/grenzmenge.mjs` nennt kein Zod-Schema und keinen abgeleiteten Typ mehr als fehlend.
2. Die sieben Vertragstests laufen grün und sind über `graph_test_ingest` gemeldet.
3. `rules_get_violations` mit `scope: "all"` meldet keinen Fehler.

## Abgrenzung

- Kein Code ändert sich. Lehnt `vertragstest` ein Schema ab, bleibt dieses SCHEMA aus dem CR, und der CR nennt den Grund.
- Die 18 TS-Typen ohne Zod sind Arbeit eigener CRs.

## Dateien

`docs/graph/graphcode.graph.json`, sieben Dateien `tests/vertrag/SCHEMA-*.vertrag.test.ts`, `scripts/model-test-set.json`.

---

## Ergebnis (2026-12-13, graphVersion 1951)

- Sieben SCHEMA, sieben TEST, sieben Vertragstests mit zusammen 297 Fällen, alle grün und gemeldet.
- SCHEMA: 27 von 45 im Modell, 18 fehlen (vorher 20 von 45). Es fehlt kein Zod-Schema und kein abgeleiteter Typ mehr.
- `rules_get_violations` mit `scope: "all"`: kein Fehler.

## Im Bau entschieden

- Der Erzeuger verwarf bei `SCHEMA-graphcode-config` drei Fälle an `metricPolicy.apTable` (Obergrenze 10 wird angenommen). Die Stelle gehört zum Vertrag `MetricPolicySchema` aus contracts, nicht zu diesem CR.
- Kein bestehender FLOW trägt genau eine dieser sieben Formen; keiner wurde umgehängt.
- RC-09 meldete nach der Bindung von `SCHEMA-graphcode-config`: `src/surface/config-nachziehen.ts` parst den Vertrag, das Modell kannte die Datei nicht. Neu sind `FUNC-config-nachziehen` (`policyNachziehen`), `FLOW-config-nachziehen-aufruf` von `FUNC-upgrade` und `FLOW-config-nachgezogen` zu `FUNC-load-config`. `REQ-update-traegt-policy-ein` erfüllt jetzt `FUNC-config-nachziehen` statt `FUNC-upgrade`. `FUNC-load-config` steht zusätzlich in `FCHAIN-repo-lifecycle`; `tests/config-nachziehen.test.ts` prüft die Übergabe.
- Der Steuerwert steigt von 16,25 auf 16,50: Die Grenze von `MOD-surface` trägt einen Vertrag mehr (70 statt 69).

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Bekommt ein Zod-Schema, das eine Modulgrenze kreuzt, aber nur Teil eines größeren Vertrags ist, einen eigenen Knoten? | Ja, als SCHEMA mit erzeugtem Vertragstest, ohne eigenen FLOW. | FAQ `flow-ein-schema`, Punkt 5. Entscheidung des Auftraggebers am 2026-12-13. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
