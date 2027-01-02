# CR-GC-1267: Bindungsquote zählt externe Funktionen nicht mit (T-V4)

**Erstellt:** 2027-01-02

---

## Befund

`src/projections/kongruenz.ts` (`binding`, Stand 1ab68508) zählt jede Blatt-Funktion ohne `realRef` als ungebunden, auch eine mit `external: true`. R-20 nimmt externe Funktionen aus (FAQ `external-realisierung-oder-struktur`). Folge am eigenen Modell: 205 von 206 gebunden, offen nur `FUNC-agent-loop`, die Ablaufsteuerung des Agenten; ihr Code liegt im Agent-Host, nicht im Repo. T-V4 verlangt 100 % und wäre damit nie erreichbar. Bis CR-GC-1264 verdeckte die Rundung auf 100 % den Fehler.

## Ziel

Die Bindungsquote nimmt dieselben Funktionen aus wie R-20. T-V4 nennt nur noch echte Lücken.

## Umfang

- `src/projections/kongruenz.ts` (`binding`), `tests/kongruenz.test.ts`.
- Modell: REQ-code-urteil-mit-reichweite nennt die Ausnahme.

## Abnahme

- [x] Externe Funktionen zählen nicht mit, `external: false` zählt mit (`tests/kongruenz.test.ts`, vor der Änderung rot).
- [x] Am eigenen Modell ist jede gezählte Funktion gebunden.

## Nicht in diesem CR

- Die Halter der Marke Bau und die Grenzmenge (45 von 53): eigene Befunde, den Zuwachs der Grenzmenge trägt CR-GC-1195.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Auch eine externe Funktion mit `realRef` auf ein Paket zählt nicht mit, wie in R-20: 198 statt 206 Funktionen im Nenner. Ob der Verweis stimmt, prüft RC-06.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2680, Tiefe 1, Wurzeln: `FUNC-code-urteil`._

Reichweite: 3 Elemente (FLOW 1, FUNC 2); Blackbox-Rand 1, nicht geoeffnet.

Dateien (realRef, 1):
- src/projections/kongruenz.ts

Tests (`graph_tests`, 3):
- tests/kongruenz.test.ts
- tests/vertrag/SCHEMA-code-urteil-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-code-urteil.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
