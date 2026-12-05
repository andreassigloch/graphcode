# CR-GC-1097: se-bau: Koordinator je Strang, Modell im Arbeitsordner, Rueckfragen in drei Faellen

**Erstellt:** 2026-12-05
Entscheidung des Autors, 2026-12-05

---

**Erstellt:** 2026-12-05
**Herkunft:** Entscheidung des Autors am 2026-12-05 (Durchsicht der parallelen Arbeit vom 03. bis 05.12.)

---

## Befund

Vom 03. bis 05.12. liefen drei Themen nebeneinander. Die Agenten stellten dem Autor 85 Rückfragen, rund 26
davon zu Release, Rollout und Sperren, rund 30 zu Fachfragen während des Baus.

**Root Cause:** se-bau kennt nur eine Hauptsitzung, die das Modell im Hauptordner schreibt und je CR
ausrollt. Mehrere Themen teilen sich damit einen Ordner und veröffentlichen, um über eine Repo-Grenze zu testen.

**Impact:** Am 04.12. fuhren 9 Züge. Zwei Themen im selben Repo warten aufeinander.

## Zielbild

Ein Strang ist ein Thema mit seinen CRs und einem eigenen Arbeitsordner je Repo. Die Sitzung des Strangs
ist der Koordinator. Sie schreibt das Modell in ihrem Arbeitsordner, fragt den Autor nur in drei Fällen
und rollt einmal am Abend aus.

## Umfang

1. `.claude/commands/se-bau.md`, Version 13: Koordinator ist die Sitzung eines Strangs; Punkt 3 (Modell im
   Arbeitsordner des Strangs), Punkt 4 (Ausrollen am Abend, kein Veröffentlichen zum Testen), Punkt 5 (Rückfragen).
2. `tests/skill-bau.test.ts`: drei neue Fälle, Version 13.

Nicht im Umfang: die erzeugten Sichten in git, die Meldung eines doppelt geänderten Knotens in `graphcode merge`.

## Akzeptanzkriterien

- se-bau nennt keine Hauptsitzung mehr.
- se-bau sagt: Das Modell schreibt der Koordinator im Arbeitsordner seines Strangs, nie im Hauptordner.
- se-bau sagt: Ein Konflikt in `docs/graph/` beim Aufsetzen wird gemeldet, nicht von Hand gelöst.
- se-bau nennt die drei Fälle, in denen der Koordinator den Auftraggeber fragt.
- `tests/skill-bau.test.ts` ist grün; die drei neuen Fälle waren vorher rot.

## Erwartete Dateien (2)

- `.claude/commands/se-bau.md`
- `tests/skill-bau.test.ts`

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Wo schreibt ein Agent das Modell, wenn mehrere Themen parallel laufen? | Jedes Thema (Strang) hat je Repo einen eigenen Arbeitsordner mit eigenem Store und Host. Die Sitzung des Strangs schreibt das Modell dort, nie im Hauptordner. Die Antwort „Graph-Arbeit nur im Haupt-Worktree“ (BOK-CR-031, CR-GC-896, CR-GC-924) ist damit abgelöst. | Geprüft am 2026-12-05: Ein frischer Arbeitsordner legt seinen Store in 3,5 s aus dem Snapshot an; R-08 meldet eine hängende Kante nach dem Zusammenführen (Entscheidung des Autors, 2026-12-05). |
| Wann fragt ein Agent im Bau den Auftraggeber? | Nur in drei Fällen: Der Schritt ist nicht umkehrbar, er geht nach außen, oder er ändert einen Regeltext oder einen Vertrag, den der CR nicht nennt. Alles andere entscheidet er selbst und schreibt es in den Abschnitt „Entscheidungen“ des CR. | 85 Rückfragen in drei Tagen; die meisten waren umkehrbare Einzelheiten oder gehörten vor den Bau (Entscheidung des Autors, 2026-12-05). |
| Wann wird veröffentlicht und ausgerollt? | Einmal am Abend, alle fertigen CRs zusammen, nach Freigabe. Ein Zug am Tag braucht einen Grund. Zum Testen über eine Repo-Grenze wird nicht veröffentlicht. | Am 2026-12-04 fuhren 9 Züge mit je einem Paket (Entscheidung des Autors, 2026-12-04). |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
