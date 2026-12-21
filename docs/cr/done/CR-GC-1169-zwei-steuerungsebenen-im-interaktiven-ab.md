# CR-GC-1169: Zwei Steuerungsebenen im interaktiven Ablauf: der Agent plant selbst (Schrittfolge aus dem Vorbild-Prompt, 'Soll ich mit Schritt X…'), graphcode belegt das Eingabefeld mit dem vorschlag je Regel — die beiden stimmen nicht ueberein (Probe I Zug 4, 2026-10-03: graphcode ConOps/AF-01, Agent Module; Frontier B: vorschlag 4x gesehen, 0x befolgt). Der vorschlag kennt die offenen Fragen des Agenten nicht; Enter ueberspringt sie. Analysen (IRR, FMEA, ConOps) gehoeren als Batch-Job ans Ebenenende, nicht in den Zug-fuer-Zug-Vorschlag (Autor 2026-10-04). Entscheid offen: eine Steuerquelle — Vorbild ohne eigenen Plan, oder vorschlag folgt dem Plan des Agenten

**Erstellt:** 2026-12-21
**Item:** bok/items/ITEM-2026-729.json

---

## Befund (am Code geprüft 2026-12-21)

Zwei Stellen steuern, und sie widersprechen sich:

1. **graphcode schreibt ins Eingabefeld.** `.opencode/plugin/graphcode-vorschlag.js:36-37` ruft `clearPrompt` und `appendPrompt` mit dem `vorschlag` auf. Hatte der Agent gerade gefragt („Soll ich mit Schritt X…“), ist seine Frage weg; Enter schickt den Vorschlag ab.
2. **Der Agent darf den Vorschlag nicht sehen.** `src/surface/write.ts:376-377` rechnet ihn, `:409` sagt dem Agenten: „`vorschlag` in the result is for the user, not for you“ (CR-GC-732). Er kann ihn also nicht bewusst aufschieben.
3. **Das Gummiband reißt.** `src/loop/next-step.ts:138-150` nennt einen Eintrittspunkt zweimal (Auftrag, dann Frage nach dem Stand) und geht danach zum nächsten Schritt. Der Punkt fällt aus dem Vorschlag, obwohl er offen ist (CR-GC-734).
4. **Analysen kommen Zug für Zug.** `vorschlagOffeneAnalyse` (`next-step.ts:111`) schlägt IRR, FMEA und ConOps mitten in der Ebene vor; Probe I Zug 4 (2026-10-03): graphcode ConOps (AF-01), der Agent Module.

## Zielbild: Gummibandsteuerung (Entscheid des Autors 2026-12-21)

Der Agent steuert, denn er hält seinen Prozess ein und weiß, was gerade sinnvoll ist. graphcode ist das Gummiband: Der Agent darf einen Vorschlag aufschieben, aber nicht ignorieren. Am Ebenenende zieht ihn die Marke zurück aufs Gleis.

1. graphcode legt nichts mehr ins Eingabefeld. Das OpenCode-Plugin entfällt; `graphcode update` entfernt die ausgelieferte Datei im Ziel-Repo.
2. Die `graph_mutate`-Antwort trägt dem Agenten die offenen Punkte als Liste, nicht als Imperativ: je Punkt der Satz aus `RULE_HELP[id].vorschlag`, wie oft er schon genannt wurde, und welche Marke er hält (aus `graph_readiness.marks`).
3. Ein offener Punkt verschwindet nur, wenn er erledigt oder mit `acceptedFindings` abgenommen ist, nicht nach zwei Nennungen. Je länger aufgeschoben, desto weiter oben steht er.
4. Ebenenende sind die Marken (SRR, PDR, CDR, TRR, Bau). Es gibt kein zweites Tor: Eine Marke hält schon heute, solange ein Fehler oder ein Existenz-Befund bis zu ihrer Stufe offen ist (FAQ `marke-erreicht-wann`).
5. Bei einer Änderung oder einem Umbau ist das Ende der Abschluss des CR. In der Liste stehen dann die offenen Punkte an den Trägern des CR. Dass `aise cr close` sie meldet, ist Sache von bok, nicht dieses CR.
6. Analysen (Eintrittspunkte AF-01 bis AF-04) stehen erst in der Liste, wenn sonst nichts mehr die nächste Marke hält: als Batch am Ebenenende, nicht Zug für Zug.

## Ziel, nicht in diesem CR: Änderung an einem Modell mit erreichten Marken

Definition (Autor 2026-12-21): Nach einer Änderung muss jede Marke wieder erreicht sein, die vorher erreicht war. In der Spezifikationsphase wird das Modell dadurch nicht schlechter; ein Modell mit Marke Bau muss danach ganz stimmen. Die Prüfung durch ein Werkzeug folgt erst nach einem Spike (ITEM-2026-2067). Bis dahin prüft der Agent im Skill `se-umbau` von Hand (CR-GC-1170).

## Nicht in diesem CR: wann eine Analyse wieder fällig wird

AF-01 bis AF-04 fragen nur, ob ein Stempel vorhanden ist, und vergleichen ihn nie mit dem Modell (`sigloch-modules/packages/contracts/src/se/analysis-freshness-rules.ts:4-6`; seit contracts 11, CR-SM-395). Nach der ersten FMEA wird keine Änderung sie wieder fällig machen, auch keine neue Wirkkette. Das Gummiband dieses CR zieht deshalb bei Änderungen nicht zu IRR oder FMEA. Die Abhilfe liegt in den contracts, nicht hier.

## Abnahme (Tests, vor dem Bau rot)

- `tests/opencode-plugin.test.ts`: Nach `graphcode update` liegt `.opencode/plugin/graphcode-vorschlag.js` nicht mehr im Ziel. Heute rot: der Test `:31` verlangt die Datei byte-gleich.
- `tests/mcp.mutate-next-step.test.ts`: Derselbe Eintrittspunkt dreimal genannt und nicht befolgt, er steht in der Liste mit Zähler 3. Heute rot: `next-step.ts:144-150` lässt ihn nach dem zweiten Mal fallen (Test `:100` belegt das heutige Verhalten und wird umgeschrieben).
- Gleiche Datei: Ein offener Punkt, der PDR hält, trägt `PDR` als Marke. Heute rot: das Feld gibt es nicht.
- Gleiche Datei: Solange ein Kern-Befund die nächste Marke hält, steht kein Analyse-Eintrittspunkt in der Liste. Heute rot: `vorschlagOffeneAnalyse` liefert ihn Zug für Zug.
- Gleiche Datei, Test `:141`: Der Prompt des Schritts weist die Liste dem Agenten zu, nicht dem Nutzer. Heute rot.

## Dateien (8)

`.opencode/plugin/graphcode-vorschlag.js` (entfällt), `src/surface/scaffold.ts`, `src/surface/scaffold-templates.ts`, `src/loop/next-step.ts`, `src/surface/write.ts`, `src/surface/mutate-answer.ts`, `tests/opencode-plugin.test.ts`, `tests/mcp.mutate-next-step.test.ts`. Entfernen und Ersetzen: `/se-umbau` führt die Reihenfolge.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wer steuert im interaktiven Ablauf? | Der Agent. graphcode legt nichts ins Eingabefeld. | Der Agent hält seinen Prozess ein und weiß, was gerade sinnvoll ist; zwei Steuerquellen bedient er nur halb (ein Imperativ je Runde). Autor 2026-12-21. |
| Darf der Agent einen Vorschlag von graphcode übergehen? | Aufschieben ja, ignorieren nein (Gummibandsteuerung): der Punkt bleibt offen, bis er erledigt oder mit `acceptedFindings` abgenommen ist, und die Marke hält solange. Revidiert FAQ `vorschlag-an-nutzer` Punkt 2: der Vorschlag geht an den Agenten, nicht an den Nutzer. | Sonst entsteht kein fehlerfreies Modell, und Sicherheitsthemen bleiben ungeprüft, weil ein Skill nie aufgerufen wurde. Autor 2026-12-21. |
| Was ist das Ebenenende? | Die Marken (SRR, PDR, CDR, TRR, Bau). Analysen (AF-01 bis AF-04) laufen als Batch an der Marke, nicht Zug für Zug. | Dafür gibt es die Marken; kein zweites Tor. Autor 2026-10-04 und 2026-12-21. |
| Was ist das Ende bei einer Änderung oder einem Umbau, wo keine Marke greift? | Der Abschluss des CR: Danach ist das Modell für die Träger des CR fehlerfrei und deckungsgleich mit dem Code, jede neue Anforderung hat ihren grünen Test (FAQ `cr-fertig-kriterium`, `modell-code-abgleich`). Offene Punkte an den Trägern des CR ziehen bis dahin. | Ein Umbau darf das Modell nicht schlechter zurücklassen als vorher. Autor 2026-12-21. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

| Punkt | Entscheid | Grund |
|---|---|---|
| Host des Schnitts | Die graphcode-Werkzeuge der Schnitt-Sitzung zeigten auf den Store von bok (`.mcp.json` von bok, Port 4795, graphVersion 151). Gebaut im Strang `gummiband` mit eigenem Store (graphVersion 2089); `graph_impact` auf `FUNC-vorschlag`, `FLOW-vorschlag`, `FLOW-channel-next-step`, `FLOW-mutate-answer`, `TEST-opencode-plugin`, `FLOW-generation-step-vorschlag`. Das Plugin hat keinen eigenen FUNC-Knoten. | Befund „falscher Store“ aus dem Schnitt bestätigt. |
| Form der Liste | Feld `offenePunkte: [{ruleId, satz, genannt, marke}]` ersetzt `vorschlag` (kein zweiter Weg). Bei angewandter Mutation immer da, auch leer; bei Probelauf und Ablehnung fehlt es. | Der Agent unterscheidet „nichts offen“ von „Feld fehlt“. Kein Leser von `vorschlag` in graph-view-edit, aise, bok/scripts gefunden. |
| Zähler | Je Regel und Sitzung; ein erledigter Punkt verliert ihn. Sortierung: `genannt` absteigend, dann Stufe, Schwere, ID. Keine Obergrenze der Liste. | Zielbild Punkt 3; eine Obergrenze wäre ein Verhaltenswert, den kein Träger nennt. |
| Marke | `computeMarks` über den Befunden des Steuerungs-Snapshots (Gate-Katalog, ohne RC-Abgleich); die früheste Marke, deren `holding` die Regel enthält. Ein Test vergleicht mit `graph_readiness.marks`. | Dieselbe Quelle wie readiness, keine eigene Rechnung. RC-Befunde stellen kein Fenster. |
| info-Regeln | Stehen nicht in der Liste (kein Satz in `RULE_HELP`). | Gleich der Startprüfung `OHNE_VORSCHLAG`. |
| Sitzungsgedächtnis | `zugImGedaechtnis` führt den Zug weiter im Gedächtnis des Autopiloten (Stagnation, CR-GC-596/606); ein zweiter Regellauf je Zug. | Verhalten von `graph_generate` bleibt gleich (`tests/stagnation.test.ts`). |
| Werkzeugbeschreibung | Kurz: die Liste ist für den Agenten, aufschieben ja, ignorieren nein. Der Satz „bleibt bis erledigt oder abgenommen“ steht im Prompt von `graph_generate` und im Hilfetext. | Budget `tools/list` 24300 Zeichen (`mcp.agent-agnostic`). |
| Dateien über die 8 hinaus | `package.json` (files), `src/loop/generate-klauseln.ts`, `src/projections/tool-help.ts`, `src/loop/channel-rank.ts` (Kommentar), `tests/mcp.mutate-answer.test.ts`, `tests/generate.task.test.ts`, `tests/stagnation.test.ts`, `tests/vertrag/SCHEMA-mutate-answer.vertrag.test.ts` (neu erzeugt), `tests/typbindung/bindungen.ts` (neu erzeugt). | Konsumenten von `vorschlag`; Vertragstest und Typbindung nach Vertragsänderung (se-bau Punkt 7). |
| Modell | `FUNC-vorschlag` auf `offenePunkteNachAnwendung`, Beschreibungen von `FLOW-vorschlag`, `FLOW-channel-next-step`, `TEST-opencode-plugin`, `TEST-recommend-next-step` neu. Neu `REQ-offene-punkte-bis-erledigt` unter `REQ-recommend-next-step`; der satisfy von `FUNC-vorschlag` zieht dorthin (RD-02). `FLOW-generation-step-vorschlag` und `FLOW-target-profile -io-> FUNC-vorschlag` entfallen (kein Codebeleg mehr), dafür `FLOW-steering-snapshot -io-> FUNC-vorschlag`. | se-umbau: alter Pfad verschwindet; Fluss nur mit Codebeleg. |
| Marken bei diesem Bau | Vorher (graphVersion 2091) und nachher (2092): SRR und PDR erreicht, CDR, TRR, Bau nicht. Keine neue Wirkkette, kein Fremdsystem: kein FMEA-Nachtrag, keine IRR. | Regel aus CR-GC-1170. |
| Nicht in diesem CR | `docs/graphcode_leitlinie.md` (:98, :99, :137, T-M5 :359, S2 :445) nennt noch „`vorschlag` an den Nutzer“; FAQ `vorschlag-an-nutzer` Punkt 2 (aise-bok) ist durch die Entscheidung oben revidiert, die Datei selbst ist ungeändert. | Leitlinie ist SSOT des Autors; FAQ liegt in einem anderen Repo. |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`). Beim Schnitt am 2026-12-21 lieferte `graph_elements` dieser Sitzung zu „vorschlag“, „next-step“ und „mutate“ keinen Knoten (falscher Store); der Umfang oben steht aus dem Code. Vor dem Bau: `graph_impact` auf die FUNC zu `vorschlagNachAnwendung` und zum Plugin.

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
