# CR-GC-1227: Bau: Bündel und Mehrfach-Eltern der Ausschnittsrechnung nach der Viewer-Regel

**Erstellt:** 2026-12-30

---

## Befund

Der Viewer (graph-view-edit, CR-GVE-423) zeichnet seine Gliederungen aus der Ausschnittsrechnung des Graph-Kerns (`sichtAusschnitt`, graph-api-core 6.3.0). Gemessen gegen seine alte Rechnung (Commit f9036fa, `explorer-state.mjs`) am Fixture graphcode-2026-12-23 weicht der Kern in zwei Fällen ab (Messbericht: `/Users/andreas/Developer/strang/sicht/bericht-spez-uc-regel.md`):

- **Bündel über ein gemeinsames Blatt (L3).** uc/ersteEbenen: 579 Bündel in der alten Rechnung, 737 im Kern (158 neue, 307 mit anderen Enden). Ursache: der Kern lässt nur das Paar gleicher Bilder entfallen; hat eine Kante ein Blatt, das unter zwei zusammengeklappten Kästen liegt, die auch ein Ende der Gegenseite tragen, entsteht ein Bündel zwischen den Kästen, die das Blatt teilen.
- **Kasten mit mehreren Eltern (L2).** Ein Element mit Kindern und mehreren nächsten Eltern (sieben FCHAIN in mehreren UC) steht im Kern im Rahmen des gemeinsamen Vorfahren (SYS), die alte Rechnung stellte es in den ersten Elternpfad. In uc/ersteEbenen stehen 7 Kästen anders.

Mit der Änderung L3 + L2A ist uc/ersteEbenen gleich der alten Rechnung bis auf 7 `rolled`-Werte (alte Doppelzählung je Elternpfad); mod und func waren schon gleich. uc/alles weicht weiter ab (6 Rahmen, 15 Knoten, Gelenk-Marken 68 gegen 62), weil die alte Rechnung offene Mehrfach-Kästen als Pfad über Gelenk-Blättern zeichnete.

## Ziel

- Die Regel steht genau einmal im Modell: REQ-sicht-ausschnitt-umgebung (Kasten mit Kindern: umgebendes Element ist das erste offene nächste Elternteil nach Kennung, Eltern bleiben alle), REQ-sicht-ausschnitt-aus-definition und REQ-sicht-ausschnitt-fluss (ein Bild, das beide Enden haben, bildet nie ein Ende der Kante).
- Der Chat-Zeichner nennt weiter jedes Elternteil ("liegt in: ...") und verliert nichts.
- Die Tests der Abnahmen fassen die neuen Regeln und die neuen erwarteten Zahlen.

## Umfang

- Träger: `FUNC-sicht-ausschnitt`; Anforderungen REQ-sicht-ausschnitt-umgebung, REQ-sicht-ausschnitt-aus-definition, REQ-sicht-ausschnitt-fluss (Text im Modell geändert, Gate durchlaufen).
- Abnahmen: TEST-sicht-ausschnitt-umgebung, TEST-sicht-ausschnitt-aus-definition, TEST-sicht-ausschnitt-fluss (Beschreibung im Modell erweitert, die Testdateien sind zu ergänzen: `tests/sicht-ausschnitt-umgebung.test.ts`, `-aus-definition.test.ts`, `-fluss.test.ts`).
- TEST-sicht-ausschnitt-gleich-gliederung: erwartete Ausnahmezahlen nachziehen. Gemessen mit dem gepatchten Kern: ueberStufe uc 69 gegen 62; req 7 gegen 3. Der Wert im req-Tab ist zu prüfen, nicht blind zu übernehmen: er sagt, wie viele Paare nur eine Seite zeigt, und muss mit dem Viewer-Stand verglichen werden.
- Zeichner (`src/projections/sicht-zeichnen.ts`): prüfen, ob etwas zu ändern ist. Erwartung: nein, weil `eltern` unverändert alle nächsten nennt und nur `in` bei 7 Elementen auf das erste offene Elternteil wechselt.
- Nach Veröffentlichung des Auftrags in sigloch-modules: Untergrenze des Graph-Kerns in diesem Repo auf die neue Version heben.
- Im Modell stehen die Regeln bereits (dieser Auftrag wurde nach der Modelländerung angelegt); der Bau fügt Tests und die Anhebung hinzu.

## Abnahme

- Die drei erweiterten Tests laufen grün gegen den neuen Kern und waren vorher rot (Rot-zuerst, `se-test`).
- `TEST-sicht-ausschnitt-gleich-gliederung` grün mit den neuen Zahlen und einer Begründung je Ausnahme.
- Der UC-Tab des Viewers am Fixture graphcode-2026-12-23: Zustände zu und ersteEbenen gleich der alten Rechnung (f9036fa) bis auf 7 `rolled`-Werte (alte Doppelzählung je Elternpfad); mod und func gleich; uc/alles weicht benannt ab (6 Rahmen, 15 Knoten, Gelenk-Marken 68 gegen 62) und folgt dem Kern.
- Im req-Tab: ueberStufe 7 gegen 3 geprüft und erklärt.
- Regelfehler 0 in `rules_get_violations`.

## Nicht in diesem CR

- Keine Pfad-Regel im Viewer für offene Mehrfach-Kästen: die Platzierung steht genau einmal im Kern, der Viewer folgt in uc/alles dem Kern.
- Keine Wege-Regel für Blätter (Variante 2, "L2B"); siehe Entscheidungen.
- Kein neues Feld in `SCHEMA-sicht-ausschnitt`: `in` und `eltern` haben beide Leser (Viewer: Baum und Gelenk-Marken; Zeichner: Verschachtelung und "liegt in").
- Die Korrektur der `rolled`-Doppelzählung der alten Rechnung (der Kern zählt richtig).
- Die Vertreterwahl `repOf` im Viewer (älteres Fixture, 2 Abweichungen in uc/zu): Sache des Viewers.

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Wie übernimmt der Kern die Platzierung des alten Viewers bei Elementen mit mehreren Eltern? | Variante 1: Bündelregel (L3) und für ein Element mit Kindern das erste offene nächste Elternteil nach Kennung als umgebendes Element (L2A). Keine Wege-Regel für Blätter (L2B), keine eigene Pfad-Regel im Viewer. | Variante 2 (mit L2B) bildet das alte Bild in allen drei Zuständen ab, lässt aber im Chat-Bild die Blätter eines Mehrfach-Kastens am Außenrahmen schweben ("liegt in: X", X leer gezeichnet) und nimmt "umgebendes Element" und "Eltern" ihre Bedeutung (ein Blatt mit einem Elternteil, dessen umgebendes Element nicht dieses Elternteil ist). Die Platzierung steht genau einmal im Kern; der Viewer folgt ihm. Entscheidung des Koordinators nach Bericht, 2026-12-30. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2320, Tiefe 1, Wurzeln: `FUNC-sicht-ausschnitt`._

Reichweite: 3 Elemente (FLOW 1, FUNC 2); Blackbox-Rand 2, nicht geoeffnet.

Dateien (realRef, 1):
- packages/graph-api-core/src/sicht-ausschnitt.ts

Tests (`graph_tests`, 11):
- tests/sicht-ausschnitt-aus-definition.test.ts
- tests/sicht-ausschnitt-eingabe.test.ts
- tests/sicht-ausschnitt-elemente.test.ts
- tests/sicht-ausschnitt-fluesse.test.ts
- tests/sicht-ausschnitt-fluss.test.ts
- tests/sicht-ausschnitt-gleich-gliederung.test.ts
- tests/sicht-ausschnitt-nennt-fehlendes.test.ts
- tests/sicht-ausschnitt-pruefwert.test.ts
- tests/sicht-ausschnitt-umgebung.test.ts
- tests/vertrag/SCHEMA-sicht-aufgeloest.vertrag.test.ts
- tests/vertrag/SCHEMA-sicht-ausschnitt.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
