# CR-GC-1100: se-bau: vierter Fall Kosten, Abschnitt Im Bau entschieden; link:siblings entfaellt

**Erstellt:** 2026-12-05
Entscheidung des Autors, 2026-12-05

---

## Befund

Die Gegenprüfung der FAQ am 2026-12-05 fand drei Stellen, an denen se-bau Version 13 und das Repo anderen Vorgaben widersprechen.

1. se-bau schickt jede Bau-Entscheidung in den Abschnitt „Entscheidungen“ des CR. Der Regeltext begrenzt diesen Abschnitt auf Festlegungen, die über den CR hinaus gelten; der Nachtlauf der FAQ liest ihn als allgemeine Entscheidung.
2. se-bau nennt drei Fälle für eine Rückfrage. Ein kostenpflichtiger Live-Aufruf braucht nach geltender Entscheidung ebenfalls die Freigabe des Auftraggebers.
3. Das Script `link:siblings` ruft `npm link`. Das gilt für den ganzen Rechner und zeigt auf den Hauptordner.

**Root Cause:** CR-GC-1097 hat die neuen Sätze ohne Abgleich mit Regeltext und FAQ geschrieben.

**Impact:** Die FAQ füllte sich mit Einzelheiten eines Baus. Ein Agent könnte Geld ausgeben, ohne zu fragen. Ein Strang zöge über `link:siblings` den Stand des Hauptordners.

## Zielbild

se-bau Version 14 nennt vier Fälle und den Abschnitt „Im Bau entschieden“. Das Script `link:siblings` gibt es nicht mehr.

## Umfang

1. `.claude/commands/se-bau.md`, Version 14, Koordinator Punkt 5.
2. `tests/skill-bau.test.ts`.
3. `package.json`: Script `link:siblings` gelöscht.
4. `README.md`: der Satz zu `link:siblings`.
5. `tests/distribution.test.ts`: Kommentar ohne `link:siblings`.

## Akzeptanzkriterien

- se-bau nennt als vierten Fall den Schritt, der Geld kostet.
- se-bau schickt eigene Entscheidungen in den Abschnitt „Im Bau entschieden“ und lässt „Entscheidungen“ für das, was über den CR hinaus gilt.
- `package.json` und `README.md` nennen `link:siblings` nicht mehr.
- `tests/skill-bau.test.ts` ist grün; der geänderte Fall war vorher rot.

## Erwartete Dateien (5)

- `.claude/commands/se-bau.md`
- `tests/skill-bau.test.ts`
- `package.json`
- `README.md`
- `tests/distribution.test.ts`

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Wohin schreibt ein Agent, was er im Bau selbst entscheidet? | In den Abschnitt „Im Bau entschieden“ des CR. Der Abschnitt „Entscheidungen“ bleibt für Festlegungen, die über den CR hinaus gelten. | Der Nachtlauf der FAQ liest „Entscheidungen“ als allgemeine Entscheidung; Einzelheiten eines Baus gehören dort nicht hinein (Entscheidung des Autors, 2026-12-05). |
| Ist ein kostenpflichtiger Live-Aufruf ein Fall für eine Rückfrage im Bau? | Ja, als vierter Fall neben nicht umkehrbar, nach außen und Regeltext oder Vertrag. | Kostenpflichtige Aufrufe brauchten schon vorher die Freigabe des Auftraggebers; se-bau nannte sie nicht (Entscheidung des Autors, 2026-12-05). |
| Bleibt das Script `link:siblings`? | Nein. Der Verweis läuft von Arbeitsordner zu Arbeitsordner eines Strangs. | `npm link` gilt für den ganzen Rechner und zeigt auf den Hauptordner (Entscheidung des Autors, 2026-12-05). |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
