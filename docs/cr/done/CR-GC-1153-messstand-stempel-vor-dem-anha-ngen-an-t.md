# CR-GC-1153: Messstand: Stempel vor dem Anhängen an testauswahl.jsonl lesen

**Erstellt:** 2026-12-16
aise-bok CR-AB-070, 2026-12-16: Stempel des Messstands immer +dirty

---

## Befund

- `npm run messung` (`scripts/messung.mjs`) hängt zuerst die Zeilen der CI-Läufe an `docs/messung/testauswahl.jsonl` an (etwa Zeile 193 bis 196) und öffnet erst danach den Messkontext (`dist.openMeasured`, etwa Zeile 223). Dessen Stempel prüft `git status --porcelain` (`codeStamp` in `src/surface/measured.ts`) und sieht die eigene Änderung an `testauswahl.jsonl`.
- Folge: Der Stempel jedes Messlaufs trägt `code <sha>+dirty`, auch in einem frischen, sauberen worktree (nachgestellt am 2026-12-16 von aise-bok, CR-AB-070: sauber nach dem Bau, `+dirty` nach rund 20 s).
- Der Stempel soll den gemessenen Stand nennen; `+dirty` soll heißen, dass uncommittete Änderungen am gemessenen Code lagen, nicht dass der Lauf selbst schrieb.

## Ziel

- Der Stempel des Messstands zeigt den Zustand des Repos vor dem Lauf: In einem sauberen Baum steht kein `+dirty`.

## Umfang

- `scripts/messung.mjs`: Der Stempel wird gelesen, bevor der Lauf eine Datei schreibt oder anhängt (Messkontext vor dem Anhängen öffnen, oder den Stempel vorher festhalten). Kein Eingriff in `src/`.
- Ein Test, der zeigt, dass der Stempel vor dem Anhängen entsteht (an der Reihenfolge oder an einem Wegwerf-Repo), vor der Änderung rot gesehen.
- Höchstens 10 Dateien.

## Abnahme

- Test wie im Umfang, vor der Änderung rot.
- `npm run messung` in einem frischen, sauberen worktree: Der Stempel in `stand.json` trägt kein `+dirty`.
- Die Tests des Repos grün.

## Nicht in diesem CR

- `codeStamp` in `src/surface/measured.ts` ändern: Sein Urteil ist richtig; falsch war nur die Reihenfolge im Skript.

---

## Entscheidungen

keine

## Im Bau entschieden

- `sammleEin()` läuft jetzt in `erhebe()` direkt nach dem Öffnen des Messkontexts (Stempel gelesen), nicht mehr vor `erhebe()` im Aufrufer. Die späteren Leser von `testauswahl.jsonl` (G6, G7, G9, G13) lesen weiter nach dem Anhängen.
- Der Test prüft die Reihenfolge am Quelltext von `erhebe()` und des Aufrufers (Textreihenfolge der Funktionen allein wäre falsch, deshalb getrennt je Abschnitt); ein Wegwerf-Repo wäre ein Lauf mit Netz (`gh`), daher nicht gewählt.
- `scripts/model-test-set.json` für `tests/messung.test.ts` nachgemessen.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
