# CR-GC-1262: Testauswahl spart kaum noch Laufzeit: Tests laden das gewachsene Modell je Einzelfall neu, und die Kennzahl liest nur einen CR

**Erstellt:** 2027-01-01
**Item:** bok/items/ITEM-2027-006.json

---

Board-Zeile B5 vom 02.01.2027: Die Testauswahl spare fast nichts (1413 s gegen 1450 s).

## Befund

Nachgerechnet am CI-Lauf 53015227630 (voll 934 s Rechenzeit, 651 Testdateien) über die letzten 60 Commits. Die Zahl im Board beruht auf einer einzigen Zeile, einem großen Umbau. Tatsächlich kosteten die 60 Commits 59 % des Volllaufs, gespart waren 41 %; in der Spur CODE allein 31 %.

1. **Messung:** Die Kennzahl las nur die jüngste Zeile der Spur CODE. Ein Commit mit mehreren CRs zählte je CR einmal. Die Spur KEINE (nur Modell oder Doku) war mit der Dauer des vollen Laufs gebucht.
2. **Laufzeit:** Das Modell ist von 667 (22.08.2026) auf 3049 Elemente gewachsen. Einmal laden kostet rund 5 s, und mehrere Testdateien luden es vor jedem Einzelfall neu. 35 Testdateien trugen 75 % der Laufzeit, und die teuren sind fast immer in der Auswahl.
3. **Auswahl:** Jede Testdatei, die eine geänderte Datei lädt, ist gewählt (CR-GC-1040, CR-GC-1048). Das hat den Schlupf von 35 von 55 auf 0 von 45 gesenkt und den Zeitanteil der Spur CODE von 57 % auf 78 % erhöht.

## Umfang

- Die Kennzahl fasst die jüngsten 50 Änderungen zusammen, jede einmal; KEINE kostet den Modellsatz.
- Tests, die das Modell nur lesen, laden es je Datei einmal. Tests, deren Gegenstand der Store ist, nehmen einen kleinen Snapshot.
- Der Messpunkt am lebenden Modell im Laufzeit-Spike entfällt: 61 s je Lauf, keine Prüfung.

## Ergebnis

CI-Zeiten nach dem Umbau sind hochgerechnet: lokal gemessen mal 1,35 (Verhältnis der unveränderten Testdateien desselben Laufs). Der nächste CI-Lauf ersetzt sie.

| Rechenzeit | vorher | nachher (hochgerechnet) |
|---|---|---|
| neun geänderte Testdateien | 330 s | 65 s |
| voller Lauf | 934 s | 669 s |
| Modellsatz | 353 s | 222 s |
| Anteil der Spur CODE am Volllauf | 69 % | 69 % |
| Anteil aller 60 Commits am Volllauf | 59 % | 57 % |

Der Anteil ändert sich kaum, weil der Volllauf mit schneller wird. Der Gewinn ist die absolute Zeit: je Lauf rund 28 % weniger.

## Abnahme

- [x] Die Kennzahl Nr 9 zählt jede Änderung einmal und bucht KEINE mit dem Modellsatz; zwei Tests vorher rot gesehen (`tests/messung.test.ts`, `tests/test-schlupf.test.ts`).
- [x] Kein Einzelfall ist weggefallen außer dem Messpunkt ohne Prüfung; alle geänderten Testdateien grün.
- [x] Der Wachstumsfaktor im Laufzeit-Spike bleibt unter der unveränderten Schranke 3 (fünf Läufe: 2,58 bis 2,77).
- [x] `npm run type-check` und `npm run verify:code` grün (100 Testdateien, 2083 Tests).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Ursache 3 bleibt.** „Geladen" ist weiter als „benutzt", macht die Auswahl aber verlässlich. Eine Auswahl nach ausgeführten Funktionen (V8-Coverage) könnte enger sein; der Gewinn ist ungewiss, und ein übersehener Test kostet mehr als die Laufzeit. Zurückgestellt.
- **Kein Store-Cache über Dateien hinweg:** Er würde die Messung, welche Testdatei was lädt, blind machen.
- **Aufwärmrunde im Laufzeit-Spike:** Der gestrichene Messpunkt lief als erster und hat den Prozess warm gefahren. Ohne ihn lag der Faktor bei 2,9 bis 3,2 und riss die Schranke. Statt die Schranke zu lockern, läuft eine Runde fester Größe vorweg (rund 6 s).
- **Altzeilen:** Zeilen der Spur KEINE mit der Dauer des Volllaufs bleiben in der Datei und fallen in der Rechnung heraus.
- **Modell unverändert:** Die Beschreibungen der beiden betroffenen Funktionen stimmen weiter, kein Vertrag ändert sich.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2562, Tiefe 1, Wurzeln: `FUNC-schlupf-aus-ci`, `FUNC-dauer-von`._

Reichweite: 10 Elemente (FLOW 7, FUNC 3); Blackbox-Rand 5, nicht geoeffnet.

Dateien (realRef, 2):
- scripts/schlupf-aus-ci.mjs
- src/projections/test-schlupf.ts

Tests (`graph_tests`, 17):
- tests/cli.scaffold.test.ts
- tests/gitignore.test.ts
- tests/knowledge-binding.test.ts
- tests/test-schlupf.test.ts
- tests/test-selection.audit.test.ts
- tests/vertrag/SCHEMA-cli-command.vertrag.test.ts
- tests/vertrag/SCHEMA-code-lane-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-code-lane-plan.vertrag.test.ts
- tests/vertrag/SCHEMA-dauer-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-dauer.vertrag.test.ts
- tests/vertrag/SCHEMA-lauf-urteil.vertrag.test.ts
- tests/vertrag/SCHEMA-schlupf-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-schlupf-antwort.vertrag.test.ts
- tests/vertrag/SCHEMA-schlupf-zeile.vertrag.test.ts
- tests/vertrag/SCHEMA-vitest-bericht-text.vertrag.test.ts
- tests/vertrag/SCHEMA-vitest-dateien.vertrag.test.ts
- tests/vertrag/SCHEMA-vitest-lauf.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
