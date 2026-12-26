# CR-GC-1194: Gate lässt NEUEN testRef auf fehlende Datei zu und graph_mutate nimmt Ergebnisfelder (result/ranAt/evidence) von Hand an; graph_test_ingest results prüft weder Datei noch lebende Fälle — dritter CR der 1190-Kette

**Erstellt:** 2026-12-25
**Item:** bok/items/ITEM-2026-2093.json

---

Dritter CR der Kette CR-SM-539 → CR-GC-1190 → CR-GC-1194 (Entscheidung des Autors 25.12.; Belege im Entwurf zu CR-GC-1190). Setzt das contracts-Release aus CR-SM-539 voraus.

Zielbild:
1. Gate lehnt einen NEUEN testRef auf eine fehlende Datei ab: Delta (nur im Batch neu gebundene Dateien), `existsSync(repoRoot/file)`, kein Parsen; alte Bindungen bleiben. Ort wie Step 3b `unknownTypeErrors` (gate.ts:191-204). Ohne repoRoot: „nicht geprüft" sichtbar in der Antwort.
2. graph_mutate lehnt alle Ergebnisfelder der testRefs ab (result, ranAt, evidence); nur graph_test_ingest schreibt sie. Vorher prüfen: Replay über `graphcode merge` und graph-view-edit.
3. graph_test_ingest mit `results` prüft Datei und lebende Fälle (planIngest, verification-report.ts:168-205; Feld aus CR-SM-539).
4. Aus CR-GC-1190 (Abnahme 3): nach dem contracts-Release die Gegenprobe am immo-infra-Snapshot fahren; RC-15 nennt die 56 Knoten von CR-INF-384.
5. Aus CR-GC-1190 (Abnahme 4): CR-GC-205 Punkt 4 in der Leitlinie als überholt benennen; FAQ export-weg, testref-binden, testergebnis-nur-aus-lauf im aise-bok-Chat nachziehen.

Testplan (rot zuerst): neuer testRef auf fehlende Datei → block mit TEST und Pfad; Alteintrag auf fehlende Datei + nur Namensänderung → angewandt; Alteintrag + neue vorhandene Datei → angewandt; result passed von Hand → block; ingest results passed auf todo-only-Datei → abgelehnt/unresolved.

## Zuschnitt 2026-12-26 (Autor: eine einfache Regel, Altlasten getrennt)

Es gilt: Eine Prüfung urteilt nur über das, was ein Zug neu bringt; Neues, das die Regel verletzt, ist rot. Altbestand bleibt unberührt.
Der CR umfasst genau drei Sätze:
1. Ein im Zug neu gebundener testRef auf eine fehlende Datei wird abgelehnt (alte Bindungen bleiben).
2. `graph_mutate` setzt kein Ergebnisfeld (result, ranAt, evidence) neu oder anders; Ergebnisse schreibt nur `graph_test_ingest`.
3. `graph_test_ingest` nimmt kein `passed` an für eine Datei ohne lebenden Testfall (fehlend oder nur `it.todo`).
Aus dem CR gefallen: Punkt 4 (Gegenprobe immo-infra = Altlast) und Punkt 5 (Leitlinie/FAQ → aise-bok-Chat). Vorbereitung: /private/tmp/claude-501/s/566984411633/scratchpad/vorbereitung-1194.md.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| keine | keine | Der CR wendet die Leitregel (eine Prüfung urteilt nur über das, was ein Zug neu bringt) auf drei Stellen an. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Satz 1, Ort: Step 3c im Gate (`gate.ts`, nach Step 3b), Delta über `delta.upsertNodes` gegen `snapshot`; Schlüssel nur `file` (`./` und `\` normalisiert). Prüfung `statSync().isFile()` unter `repoRoot`; ein Verzeichnis zählt als fehlend. `tool: manuell` ausgenommen. Ablehnung als `STRUCT`/error mit TEST-uid und Pfad, wie die Typfehler von Step 3b. Fehlt das Repo-Verzeichnis: keine Ablehnung, eine `STRUCT`-Warnung „nicht geprüft …“ in den Befunden (kein neues Antwortfeld). Randfall: ein `merge-nodes` erzeugt keinen upsertNode für das Ziel, ein dabei übernommener testRef wird nicht geprüft.
- Satz 2, Ort: Werkzeugschicht `mutiereAmGate` (`write.ts`), Vorbild `blocked('SKILL')`, Kennung `ERGEBNIS`, Ablehnung vor OCC und Gate; Vergleich je add-node/update-node mit testRefs gegen den alten Knotenstand, Schlüssel Datei+Fall. Gesperrt: Feld neu vorhanden oder Wert ungleich dem Alteintrag. Frei: unverändert mitgeschickt (auch ohne `ranAt`, Agentensicht), entfernt. Ingest (testreport.ts), `graph_merge`-Replay (merge.ts), Seeds und Reseed gehen am Gate vorbei und bleiben unberührt; das Gate selbst nimmt Ergebnisse weiter an (im Test belegt). Nicht im Test: der Replay eines Ingest-Eintrags über `graph_merge` (strukturell unberührt, weil die Sperre nur in `mutiereAmGate` liegt).
- Satz 3: `KopfZugang.lebendeFaelle(relFile)` (Pflichtfeld, Stub in `tests/testreport.ungueltige-testrefs.test.ts` ergänzt). Nur `passed` wird geprüft; Grund „passed refused: file … is missing“ bzw. „… has no live test case (only it.todo/it.skip)“ in `unresolved` (vorhandenes Feld), kein Schreiben, ein altes Ergebnis bleibt. `tool: manuell` ausgenommen (Lauf oder gebundener Eintrag). Eine Datei außerhalb des Repos wird nicht geprüft. `planeRuecknahme` bekommt als `frisch` nur Dateien mit angenommener Zuordnung oder Bindung (D3).
- Lieferant (gehört zu Satz 3, viertes REQ): `liveTestCases(source, fileName)` exportiert aus `conformance.ts`, eine Quelle für `FileFacts.liveTestCases` und den Ingest. Lebend: `it`/`test`, auch `.only`/`.concurrent`; nicht `.skip`/`.todo`/`xit`/`xtest`, nicht unter `describe.skip`/`describe.todo`/`xdescribe`. Ein nicht-literaler erster Parameter zählt als lebend (kein falsches Ablehnen). `shortcut: it.each nicht erkannt, ITEM-2026-2093` steht als Kommentar an der Funktion: eine Datei mit nur `it.each` gilt als ohne lebenden Fall.
- Modell: je Satz ein REQ mit eigenem TEST und eigener Testdatei; das vierte REQ für den Lieferant. compose unter `REQ-code-quality` (Eltern mit Direkt-satisfy der FUNC lösen RD-02 aus), `REQ-test-runnable-binding` für Ingest und Lieferant. CR-Knoten `CR-GC-1194` im Modell des Arbeitsordners neu angelegt (fehlte im Snapshot dieses Zweigs).
- Altbestand-Tests, die auf nicht vorhandene Dateien binden oder ein passed ohne lebenden Fall melden, legen die Datei mit einem Fall an (14 Dateien, nur Aufbau, keine Assertion gelockert, ausser `export.testref-materialize` Positivkontrolle: die Datei wird angelegt und der Export darf sie nicht anfassen, statt „bleibt fehlend“). Das Stellglied der Steuerungstests (`scriptedActor`) bindet erzeugte Pfade; `legeTestdateien` in `tests/fixtures/steering-graphs.ts` legt sie vor dem Zug an.
- Hilfetexte: je ein Satz bei `graph_mutate` und `graph_test_ingest`; bei `graph_mutate` ein Satz gekürzt.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`). Umfang von Hand aus dem Modell gelesen:

- `FUNC-mutate` (Gate): satisfy +`REQ-gate-weist-neuen-testref-auf-fehlende-datei-ab`; 39 Knoten, 96 Kanten, 62 Tests in der Spur.
- `FUNC-graph-mutate-tool`: satisfy +`REQ-mutate-nimmt-keine-ergebnisfelder`.
- `FUNC-test-ingest`: satisfy +`REQ-ingest-prueft-datei-und-faelle`; Ketten `FCHAIN-test-ingest`, `FCHAIN-verify-lane`, `FCHAIN-volle-suite-melden` melden über diesen Weg.
- `FUNC-check-code-conformance`: satisfy +`REQ-lieferant-live-test-cases`.
- `graph_tests` (changeSet die vier FUNC + neues REQ): 61 Testdateien, 5 Abdeckungen, 2 ohne testRefs.

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
