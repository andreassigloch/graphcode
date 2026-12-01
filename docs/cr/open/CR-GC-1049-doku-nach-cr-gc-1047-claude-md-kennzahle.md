# CR-GC-1049: Doku nach CR-GC-1047: CLAUDE.md, kennzahlen.md und Spike-Kommentar ohne verify:full

**Erstellt:** 2026-12-01
**Item:** bok/items/ITEM-2026-1795.json (Lane: code)

---

Abgespalten aus CR-GC-1047 (Dateigrenze 10). Nur Text, kein Code.

- `CLAUDE.md`, Abschnitt „Test discipline": Volllauf je CR gestrichen; CI auf master und der Publish-Lauf sind der Riegel; Schlupf misst `scripts/schlupf-aus-ci.mjs` aus den CI-Läufen. Spuren-Tabelle, Zeile VOLL: „in CI und vor dem Publish".
- `docs/messung/kennzahlen.md`: Zeile je CR kommt aus CI, nicht aus `verify:full`.
- `tests/arch.optimization-dry-run.spike.test.ts` Zeile 539: Kommentar ohne `verify:full`.
- Danach: `grep` findet `verify:full` und `verify-full` nur noch in CR-/Archiv-Prosa und in `testauswahl.jsonl` (Akzeptanz aus CR-GC-1047).
- FAQ `welche-tests-fahren` in aise-bok nachziehen (Koordinator).

Startet, wenn CR-GC-1047 in master ist.

## Ergebnis (01.12.2026)

- `CLAUDE.md`: Absatz „No full run per CR“ statt Probe-Regel; Spur VOLL = `npm test` in CI, vor dem Publish und beim Rückfall von `verify:code`; Rückmeldung nur noch durch `verify:code`.
- `docs/messung/kennzahlen.md`: Zeile je CR aus `npm run schlupf:ci`; die Folge entscheidet nichts mehr.
- `tests/aenderungsmeldung.test.ts`: Kopfkommentar nennt `verify:full` nur noch als früheren Aufrufer.
- FAQ `welche-tests-fahren` (aise-bok 5038b10): Punkte 3 und 4, Stand, Variante 7.
- Bewusst stehen gelassen: `tests/arch.optimization-dry-run.spike.test.ts` Zeile 539 und `tests/test-schlupf.test.ts` Zeile 130. Beide sind datierte Befunde (CR-GC-918, CR-GC-854) und beschreiben den damaligen Stand; sie umzuschreiben fälschte die Geschichte. Damit findet `grep` `verify:full` außerhalb von CR-/Archiv-Prosa, Messdaten und Fixtures nur in diesen zwei datierten Befunden und im Kopf von `aenderungsmeldung.test.ts`.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| (keine) | Wendet die Entscheidung aus CR-GC-1047 an | — |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
