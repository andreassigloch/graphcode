# CR-GC-1110: Zählregel: Exit 1 von graphcode status ist eine Antwort, kein Fehler

**Erstellt:** 2026-12-08

---

## Root Cause

Der Werkzeugbericht in aise-bok zählt jeden Bash-Aufruf mit `is_error` als Fehler des Befehls. `graphcode status` endet mit 1, wenn Host oder
Dashboard nicht laufen (`src/cli.ts`, `process.exit(statusIsHealthy(status) ? 0 : 1)`): So fragt ein Skript den Zustand ab. Das ist eine Antwort,
kein Fehler des Werkzeugs (Autor, 2026-12-08). Die Zählregel für Befehle liegt in `scripts/retro-kpi.mjs` (`befehlsKoepfe`); aise-bok liest sie
von dort und zählt nicht selbst. Welcher Exit-Code eines Verbs eine Antwort ist, wusste die Zählregel nicht.

## Solution

`scripts/retro-kpi.mjs` exportiert `exitIstAntwort(kopf, code)`: wahr für `graphcode status` (auch über `npx`) mit Code 1. Ein Test hält die Regel
an `src/cli.ts`: Ändert sich der Exit von `status`, wird er rot.

## Impact

Ein Skript, ein Test. Verbraucher: `scripts/lib/werkzeugbericht.mjs` in aise-bok (CR-AB-058). Andere Verben mit einem Exit als Antwort
(`import-sysml`: Exit 1, wenn das Gate ablehnt) nennt die Regel nicht; ob sie dazugehören, ist nicht entschieden.

## Akzeptanz

1. `exitIstAntwort('graphcode status', 1)` ist wahr, jeder andere Code und jedes andere Verb falsch.
2. Der Test liest den Exit von `status` aus `src/cli.ts`.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Ist Exit 1 von `graphcode status` ein Fehler? | Nein, eine Antwort: Host oder Dashboard laufen nicht. | Entscheidung des Autors am 2026-12-08. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

Kein Knoten im Modell bindet `scripts/retro-kpi.mjs`: Im Snapshot (graphVersion 1845) trägt kein `realRef` den Pfad. Der CR ändert keinen Knoten
und keine Kante; er bekommt deshalb keine `relation`-Kante. Tests: `tests/exit-antwort.test.ts` (neu), `tests/sitzung-kpi.test.ts`, `tests/retro-kpi.test.ts`, grün.
