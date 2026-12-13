# CR-GC-1138: Typbindung: Anfrage-Vertraege fuer 13 Funktionen der Altlast

**Erstellt:** 2026-12-13

---

Entscheidung des Auftraggebers am 2026-12-13: Die FUNC, die seit CR-GC-1132 und CR-GC-1134 in der Altlast der Typbindung stehen, bekommen einen Anfrage-Vertrag im Code. Der CR darf über 10 Dateien gehen.

---

## Befund

`npm run type-check` prüft je Blatt-FUNC die Signatur `(p1: Anfrage) => Antwort | Promise<Antwort>` gegen die SCHEMA ihrer synchronen Flüsse (CR-GC-1026). 13 Funktionen erfüllen das nicht und stehen in `tests/typbindung/altlast.json`:

| Funktion | Datei | heutige Signatur |
|---|---|---|
| `arbeitsmengeAusAudit` | `src/kernel/measure/working-set.ts` | Liste von Audit-Einträgen → Arbeitsmenge |
| `mitGetragenenReq` | `src/kernel/measure/working-set.ts` | Arbeitsmenge, Kanten → Arbeitsmenge |
| `schneide` | `src/kernel/measure/working-set.ts` | Liste, Arbeitsmenge, Funktion → genommene Zeilen und Umfang |
| `focusViolations` | `src/kernel/measure/focus-set.ts` | OntologyGraph, Befunde, Arbeitsschritt → Befunde |
| `evaluateAll` | `src/kernel/evaluation.ts` | Harness → Auswertung |
| `groupViolationsByRule` | `src/kernel/evaluation.ts` | Befunde → gefaltete Befunde (Liste) |
| `extractModeMachines` | `src/kernel/mode-machines.ts` | Graph, Repo-Wurzel, Dateien → Automaten |
| `modeMachineOf` | `src/kernel/mode-machines.ts` | Graph, OntologyGraph, Repo-Wurzel, uid → Automat oder nichts |
| `intentCoverage` | `src/loop/target-profile.ts` | Anker, Elemente → Abdeckung je Anker (Liste) |
| `hinweisAus` | `src/loop/umbau-ausloeser.ts` | Befunde → Hinweis oder null |
| `batchFor` | `src/loop/suggest.ts` | Vorschlag → Kommandos (Liste) |
| `exportGraphJson` | `src/projections/exporter.ts` | Graph → Text |
| `policyNachziehen` | `src/surface/config-nachziehen.ts` | Repo-Wurzel, Optionen → Liste der Felder |

## Auftrag

1. Je Funktion ein Anfrage-Vertrag `<Name>AnfrageSchema` (Zod, in derselben Datei, exportiert). Die Funktion nimmt genau einen Parameter vom Typ dieses Vertrags. Vorbild: `zugBericht` mit `ZugAnfrage` in `src/kernel/measure/zug-bericht.ts`.
2. Je Funktion ein Antwort-Vertrag: ein vorhandenes Zod-Schema, wenn die Rückgabe genau dessen Typ ist, sonst ein neues `<Name>AntwortSchema` in derselben Datei (zum Beispiel für eine Liste, für „Hinweis oder null", für genommene Zeilen mit Umfang). Der Rückgabetyp der Funktion ist `z.infer` dieses Vertrags.
3. Alle Aufrufer ziehen um. Die Funktion bleibt rein; kein neuer Parse-Aufruf außer dort, wo der Typ es erzwingt.
4. Kein `z.custom`, kein `superRefine`, kein `transform`; Wurzel `z.` oder ein Zod-Wert derselben Datei. Ein Funktionsmitglied ist `z.function()`. Ein generischer Parameter entfällt, wenn der Vertrag ihn nicht tragen kann; der Bericht nennt die Stelle.
5. Lässt sich eine Funktion so nicht umbauen, ohne Verhalten zu ändern, bleibt sie, wie sie ist; der Bericht nennt sie mit Grund.

Nach dem Zusammenführen bindet der Koordinator die neuen Verträge als SCHEMA mit Vertragstest, hängt die Flüsse um und nimmt die FUNC aus `tests/typbindung/altlast.json`.

## Akzeptanz

1. `npx tsc --noEmit` und `npm run type-check` laufen ohne Fehler.
2. Je umgebauter Funktion belegt der Bericht die Signatur `(anfrage: z.infer<typeof Anfrage>) => z.infer<typeof Antwort>`.
3. Die Tests, die eine der geänderten Dateien laden, sind grün; Testaufrufe der Funktionen ziehen mit um.
4. Nach dem Modellzug steht keine der umgebauten FUNC mehr in `tests/typbindung/altlast.json`.

## Abgrenzung

- `HookSystem` ist eine Klasse und nicht Teil dieses CR; ihre FUNC bindet der Koordinator an eine Methode.
- Die 40 älteren Einträge der Altlast sind nicht Teil dieses CR.

## Dateien

Die neun Quelldateien der Tabelle, ihre Aufrufer unter `src/` und `scripts/`, die Tests, die die Funktionen direkt rufen; nach dem Zusammenführen `docs/graph/graphcode.graph.json`, Vertragstests, `tests/typbindung/altlast.json`, `tests/typbindung/bindungen.ts`, `scripts/model-test-set.json`.

---

## Stand zur Übergabe (2026-12-13)

Der Code ist gebaut, aber nicht zusammengeführt: Commit c0f44f6b auf dem Zweig `worktree-agent-a1951839c67dd3a57` (Arbeitsordner `.claude/worktrees/agent-a1951839c67dd3a57`), aufgesetzt auf 57e7f2fb.

Gebaut sind 12 von 13 Funktionen, je mit `<Name>AnfrageSchema` und, wo nötig, `<Name>AntwortSchema` in der Datei der Funktion. `npx tsc --noEmit` und `npm run type-check` liefen im Arbeitsordner ohne Fehler; 260 von 261 Testdateien grün (rot: `tests/skill-kinds-werte.test.ts`, findet im Arbeitsordner keine Skill-Texte).

Offen, in dieser Reihenfolge:

1. **Entscheidung des Autors:** `exportGraphJson` steht in `src/index.ts`. Die öffentliche Signatur ändert sich von `exportGraphJson(graph)` zu `exportGraphJson({ graph })`. Das bricht externe Aufrufer und braucht einen Versionssprung. Ohne Freigabe diesen Teil aus dem Commit nehmen.
2. **`schneide`** bleibt unverändert und in der Altlast: Ein Vertrag mit `z.array(z.unknown())` nähme den Aufrufern die Zeilentypen. Geprüft ist das nur aus den Typen, nicht mit dem Typprüfer.
3. **Zusammenführen** des Commits, dann `npm run type-check`.
4. **Modellzug:** je neuem Vertrag ein SCHEMA mit erzeugtem Vertragstest; die Anfrage- und Antwort-Flüsse der zwölf FUNC auf diese SCHEMA umhängen; die FUNC aus `tests/typbindung/altlast.json` nehmen; Bindungsdatei neu erzeugen.
5. **Fünf Aufrufe ohne Fluss (RC-13)**, die der Commit-Hook am gestagten Stand meldet: `FUNC-evaluate-all` ruft `FUNC-check-code-conformance`, `FUNC-generation-step` ruft `FUNC-intent-abdeckung`, `FUNC-graph-suggest` ruft `FUNC-vorschlag-als-batch`, `FUNC-mode-machine-of` ruft `FUNC-extract-mode-machines`, `FUNC-take-steering-snapshot` ruft `FUNC-fokusmenge-bilden`. Je Aufruf fehlt ein Anfrage-FLOW; die Lücke stammt aus CR-GC-1132 und CR-GC-1134.
6. **Noch ohne Knoten:** `toOntologyGraph` (braucht erst einen Test, der die Funktion direkt prüft, und ein SCHEMA für den Graphen des Stores, gebunden an `GraphSchema` aus graph-api-core) und `writeSnapshotStamp` (braucht einen Anfrage-Vertrag; der Ausgang `FLOW-snapshot-stempel` kommt als zehnter Eingang in `tests/constraint-ein-schreibweg.test.ts`, Entscheidung des Autors am 2026-12-13).

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
