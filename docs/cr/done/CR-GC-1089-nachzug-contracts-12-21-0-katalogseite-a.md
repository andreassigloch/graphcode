# CR-GC-1089: Nachzug contracts 12.21.0: Katalogseite auf Regeln 54.4.0

**Erstellt:** 2026-12-04
sigloch-modules-a3, Zug graphcode 0.45.1, contracts 12.21.0

---

## Ausgangslage

contracts 12.21.0 (RULES_VERSION 54.4.0) und se-engine 3.1.1 sind publiziert und ausgerollt. Der Rollout-Commit
43a0751b hat nur `package-lock.json` auf diese Versionen gesetzt. contracts bringt vier neue Regeln MA-01 bis MA-04
(Modustabelle, Domäne SCHEMA, Stufe 12, Marke Bau, alle `warning`, ohne Feld `art`). Die Seite
`docs/project/systemmodell-in-bildern.html` nennt noch Regelkatalog 54.3.0, 81 Regeln und höchstens 13 Regeln je
Stufe; `tests/systemmodell-in-bildern.katalog.test.ts` ist deshalb rot (2 von 8 Fällen).

## Änderung

1. Seite: Regelkatalog 54.4.0, 85 Regeln, höchstens 15 Regeln je Stufe.
2. `package.json`: Untergrenzen `@sigloch/contracts ^12.21.0` und `@sigloch/se-engine ^3.1.1`, Lockfile dazu.
3. Drei Tests pinnten die Liste der Regeln, die das Gate nicht auswertet. MA-01 bis MA-04 sind Regeln des Profils
   `conformance` (Signatur `(graph, CodeFacts)`, wie RC-01 bis RC-13) und stehen damit in dieser Liste. Die volle Suite
   war nach dem Rollout rot (6 Tests in 3 Dateien), der Code wertet richtig aus:
   - `tests/evaluation.rule-catalog.test.ts`: MA-01 bis MA-04 in `NOT_IN_GATE`; `SKIPPED_RULES` filtert nach Profil
     statt nach Präfix `RC-`; der Vergleich mit dem Profil sortiert wie `skipped`.
   - `tests/evaluation.reconciliation.test.ts`: der Vergleich mit dem Profil sortiert wie `skipped`.
   - `tests/readiness-conformance-skip.test.ts`: filtert nach Profil statt nach Präfix `RC-`.

Geprüft, ohne Änderung:
- Gate: MA-01 bis MA-04 sind Warnungen. Warnungen blocken in keinem Modus (`blocktAmGate`, CR-GC-1088).
- Skills unter `.claude/commands`: keiner nennt MA-Regeln, Modustabellen oder die Regelversion. Die Zustandsautomaten
  im SE-Ablauf behandelt CR-GC-1086.
- Ontologie 14.1.0 und Metamodell 6.0.0 bleiben.

## Akzeptanz

- Katalog-Test erst rot (54.3.0 gegen 54.4.0, 81 gegen 85, 13 gegen 15), dann grün.
- Die drei Tests aus Punkt 3 erst rot (gegen contracts 12.21.0), dann grün.
- Volle Suite grün. Der Commit-Hook sagt die Spur VOLL nur an und fährt sie nicht (CR-GC-399); der Lauf ist eigens zu fahren.

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| keine | — | Nachzug der Doku an contracts 12.21.0. |

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
