# CR-GC-1275: Testauswahl: fehlende Messung nie still grün, auch wenn nur Tests geändert sind

**Erstellt:** 2027-01-02

---

## Befund

`npm run verify:code` ist grün, obwohl ein Test rot wäre, wenn die Testmessung vorher abgebrochen ist. Gefunden in CR-GC-1263, Fall T08 (gebundene Testdatei gelöscht):

- `scripts/model-test-set.measure.mjs` bricht bei einem roten Test ab und lässt die Einträge aller noch nicht gemessenen Dateien weg. Das ist richtig, der rote Test ist danach ohne Messung.
- `src/projections/test-selection-audit.ts:295` erzwingt den vollen Lauf bei fehlender Messung nur, wenn auch eine Quelldatei geändert ist (`sources.length > 0 && unmeasured.length > 0`). Ist nur eine Testdatei gelöscht oder geändert, bleibt der rote Test ungenannt aus der Auswahl.

Ursache am Code gelesen; ein eigener Testfall belegt sie noch nicht.

## Ziel

Fehlt einer Testdatei die Messung, ist `verify:code` nie still grün, auch wenn nur Testdateien geändert oder gelöscht sind.

## Umfang

- `src/projections/test-selection-audit.ts`: Eine geänderte oder gelöschte Testdatei löst bei fehlender Messung denselben vollen Lauf aus wie eine Quelldatei.
- Ein Testfall in der Testdatei von `TEST-selective-test-audit`.
- Modell: Anforderung `REQ-auswahl-folgt-ladung` prüfen; nennt sie den Fall nicht, wird sie ergänzt.

## Abnahme

- Testfall: nur eine Testdatei gelöscht, eine andere ohne Messung. Die Auswahl ist der volle Lauf und nennt die fehlende Messung. Vor der Korrektur ist er rot.
- Eine Änderung nur an Dokumenten löst keinen vollen Lauf aus.
- T08 aus CR-GC-1263 nachgestellt, samt Messschritt: `verify:code` ist rot.

## Nicht in diesem CR

- Der Abbruch der Messung bei einem roten Test: gewollt, eine unvollständige Messung wäre schlimmer.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| keine | keine | Der CR wendet die bestehende Rückfallregel auf einen weiteren Fall an. |

## Im Bau entschieden

- Auslöser ist eine geänderte oder gelöschte Quell- oder Testdatei, sobald eine nicht mitgewählte Testdatei ohne Messung ist. Grund: Der Umfang nennt nur Testdateien als neuen Fall; Dokumente, Modellstand und Messdatei lösen allein nichts aus.
- Den Fall nennt `REQ-selective-code-lane`, nicht `REQ-auswahl-folgt-ladung`. Grund: Dort stehen die Rückfälle auf die volle Suite, und ihr Test trägt den neuen Testfall; `REQ-auswahl-folgt-ladung` sagt nur, welche Tests gewählt werden. So steht die Regel an einer Stelle.
- Eine neue, noch ungemessene Testdatei bleibt wie bisher: Sie läuft selbst, und die Auswahl nimmt den Vollständigkeitstest der Messung mit, dessen Meldung die Datei nennt. Grund: Die Meldung ist schon eindeutig.
- Der Nachweis „rot" für T08 ist über die Auswahl plus den einen roten Test geführt: Die Messung brach an `tests/conformance.test.ts` ab; mit Korrektur wählt `verify:code` die volle Suite (enthält den Test), ohne Korrektur 11 Testdateien ohne ihn. Die volle Suite wurde dafür nicht gefahren.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2680, Tiefe 1, Wurzeln: `FUNC-testauswahl-pruefen`._

Reichweite: 9 Elemente (FLOW 7, FUNC 2); Blackbox-Rand 7, nicht geoeffnet.

Dateien (realRef, 3):
- src/kernel/modell-datei.ts
- src/projections/sicht-ablage.ts
- src/projections/test-selection-audit.ts

Tests (`graph_tests`, 12):
- tests/test-selection.audit.test.ts
- tests/vertrag/SCHEMA-datei-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-datei-text.vertrag.test.ts
- tests/vertrag/SCHEMA-git-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-git-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-impacted-tests.vertrag.test.ts
- tests/vertrag/SCHEMA-manuell-werkzeug.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-stand.vertrag.test.ts
- tests/vertrag/SCHEMA-test-impact-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-testauswahl-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-testauswahl-bericht.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
