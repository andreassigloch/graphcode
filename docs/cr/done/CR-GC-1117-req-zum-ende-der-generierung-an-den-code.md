# CR-GC-1117: REQ zum Ende der Generierung an den Code angleichen

**Erstellt:** 2026-12-09
CR-GC-1113

---

**Bezug:** CR-GC-1113 (offene Frage „stalled“ gegen `REQ-done-iff-no-focus`), CR-GC-596, CR-GC-608.

## Befund

Zwei REQ beschreiben das Ende der Generierung anders, als der Code es tut.

- `REQ-done-iff-no-focus` sagt: done genau dann, wenn kein offener Fund mehr existiert, und kein Zustand sagt zugleich „nichts zu tun“ und „nicht fertig“. Der Code (`src/loop/generate-step-core.ts`) meldet aber `stalled` mit `done: false` und `focusKey: null`, wenn jeder offene Fund zurückgestellt ist (CR-GC-596). Er meldet außerdem done, obwohl Funde der Steuerregeln offen sind, wenn diese am lokalen Optimum stehen (CR-GC-608).
- `REQ-steer-local-optimum` sagt: am lokalen Optimum meldet das System done. Der Code nimmt dort nur die Steuerregeln aus dem Fokus. Done folgt erst, wenn kein anderer Fund offen ist; sonst kommt der nächste Fokus.

Die Leser von `stalled` sind der Agent über `graph_generate`, der Vorschlag in der Antwort von `graph_mutate` (`src/loop/next-step.ts`) und die Merksätze in `src/loop/decisions.ts`. Alle drei behandeln `stalled` als „nicht fertig, an den Menschen übergeben“.

## Zielbild

Nur Modell. Beide REQ beschreiben das Verhalten des Codes (Entscheidung des Autors, 2026-12-09: REQ an den Code anpassen).

## Akzeptanz

- Beschreibung beider REQ entspricht `generate-step-core.ts` und `stagnation.ts`.
- `rules_get_violations` ohne Fehler.
- Die TEST beider REQ bleiben grün.

## Umfang

`docs/graph/graphcode.graph.json` (Modell), dieser CR-Text.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Bleibt `stalled`, wenn jeder offene Fund zurückgestellt ist? | Ja: kein Fokus, nicht done, Übergabe an den Menschen. Die REQ folgen dem Code. | Entscheidung des Autors am 2026-12-09. |

## Im Bau entschieden

Kein Satz korrigiert: beide Sätze stimmen mit `generate-step-core.ts` und `stagnation.ts` überein.
Der Task-Fall (`generate-step-core.ts:350`, Task fertig → done ohne Fokus) bleibt ungenannt; er erfüllt „kein Fund der Fokusmenge offen“ (Autor, 2026-12-09).

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
