# CR-GC-1175: Vertragspflicht an der Modulgrenze festschreiben, mit Ausnahmen, und T-V2 daran anpassen

**Erstellt:** 2026-12-23
**Item:** bok/items/ITEM-2026-2078.json

---

Konzept: `bok/docs/konzept/vertragspflicht-modulgrenze.md`

## Regel (Auftraggeber, 22.12.2026)
Alles, was ein Modul verlässt, hat einen Vertrag. Ausgenommen sind Sprachelemente und Bibliotheksfunktionen. Eigene Module und
Pakete sind keine Ausnahme.

## Umfang graphcode
1. Prüfen, ob die FAQ die Regel schon trägt. Wenn nein: Wortlaut mit Ausnahmen für Leitlinie §2 oder §9.3 (T-V4) vorschlagen.
2. Die in T-V4 fehlenden 6 FUNC und 4 SCHEMA (Stand 20.12.2026) einordnen: Ausnahme, Verstoß oder Messfehler. Verstöße modellieren
   und mit Vertrag versehen.
3. Weitergereichte Symbole aus eigenen Paketen: gedeckt, wenn das Herkunfts-Repo einen gebundenen Vertrag dafür hat, sonst fehlend.
4. Entscheidungsvorlage zu T-V2 mit gemessenen Werten je Variante: Schwelle ändern, oder geforderte Verträge anders zählen.

## Umfang sigloch-modules
Punkt 3 beliefern: Für die weitergereichten Symbole prüfen, ob ein gebundener Vertrag besteht; fehlende ergänzen.
Keine Änderung an BW-02 oder R-04, bevor der Auftraggeber über Punkt 4 entschieden hat.

## Akzeptanz
1. T-V4 nennt FUNC und SCHEMA zu 100 % gedeckt oder je Rest eine benannte Ausnahme.
2. Die Vorlage zu T-V2 zeigt je Variante die Zahl der Befunde und was dadurch unentdeckt bliebe.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Hat T-V2 (Vertragsrand) ein Ziel? | Nein, vorerst nicht. T-V2 ist eine Messung; BW-02 und R-04 bleiben unverändert. Leitlinie §2 (DoD Verstehen) und §9.3 entsprechend. | Autor, 24.12.2026, auf die Vorlage `t-v2-vorlage.md` (Strang vertraege). |
| Gelten Abfrage ohne Fluss, Teil einer FUNC und Fehlerklasse weiter als Ausnahme von der Modellpflicht (CR-GC-1137, Liste `scripts/grenzmenge-nicht-pflichtig.json`)? | Nein. Alles, was ein Modul verlässt, wird modelliert; jede FUNC hat ein SCHEMA. Ausnahmen sind nur Sprachelement (samt festem Wert) und Bibliotheksfunktion. Die 27 Symbole der Liste und die 8 fehlenden FUNC werden modelliert, die Liste wird abgebaut (Folge-CRs). | Autor, 24.12.2026: „Alles, was wir im Modell als FUNC definieren, hat ein SCHEMA. Alles, was die Module verlässt, müssen wir modellieren." Widerspricht FAQ `was-ins-modell-code` Punkt 1 und Varianten 2, 7, 8 (CR-GC-387, -1132, -1137); die FAQ zieht der Chat in aise-bok nach. |
| Bekommt ein Interface mit Methoden (z. B. `AutoExportHandle`, `AppliedDelta`, `HookData`) eine dritte Ausnahme? | Nein. Es wird zerlegt: die Daten als Zod-SCHEMA, die Methoden als FUNC. Gilt auch für `GraphDelta` in graph-api-core (CR-SM-533). | Autor, 24.12.2026. |

## Im Bau entschieden

- Leitlinie §2: neuer Absatz "Vertragspflicht an der Modulgrenze" mit den zwei Ausnahmen des Auftraggebers (Sprachelemente samt festen Werten, Bibliotheksfunktionen),
  nach der Entscheidung vom 24.12. ohne die Listenklassen Abfrage, Teil, Fehlerklasse und mit der Zerlegung von Interfaces mit Methoden. Der Satz zur Liste in der DoD
  und die Zeile T-V4 in §9.3 sagen, dass die Liste bis zu ihrem Abbau durch die Folge-CRs noch ausnimmt. Liste, `grenzmenge.mjs` und ihr Test bleiben in diesem CR unverändert.
- Messfehler `strenges`: `falteSchema` kürzte `strengesSchema` (eine Funktion) auf `strenges`. `kanonisch` faltet Funktionen und Klassen nicht mehr (`scripts/grenzmenge.mjs`). Zählung unverändert (8 FUNC), Name jetzt richtig.
- `readBranchLog` (`src/kernel/merge.ts`) parst jede zu replayende Zeile gegen `AuditEntrySchema` (graph-api-core), statt zu casten. Eine Zeile, die den Vertrag verletzt, bricht mit Zeilennummer
  und Feld ab; vorher wurde sie ungeprüft replayt. Abgerissener Schwanz und Checkpoint-Zeilen bleiben ohne Fehler. Annahme: Ein Log aus demselben graph-api-core hält den Vertrag.
- Keine Änderung an BW-02, R-04, contracts oder Schwellen. Keine Einträge in `grenzmenge-nicht-pflichtig.json`: Die 7 FUNC hätten zwar eine FAQ-Klasse, aber ihr Eintragen
  würde T-V4 schönen, bevor der Auftraggeber über Abfrage und Teil entschieden hat.

Einordnung der fehlenden Elemente (Messung 23.12.2026: FUNC 8, SCHEMA 5; am 20.12. 6 und 4; `zugImGedaechtnis` stammt aus CR-GC-1169, welche zwei weitere neu sind, ist nicht einzeln nachgerechnet):

| Element | Einordnung | Weg |
|---|---|---|
| `kernel/evaluation.ts#stripViolationContext` | Teil von FUNC-group-violations (Klasse teil, FAQ was-ins-modell-code) | Liste, wenn Teil bleibt |
| `kernel/measure/focus-set.ts#zaehlt` | Abfrage ohne Fluss | Liste, wenn Abfrage bleibt |
| `kernel/measure/steering-snapshot.ts#steerSpaceOf` | Abfrage (Ergebnis ist `SteerSpaceType`, ein Zod-Vertrag) | wie oben |
| `kernel/merge.ts#readBranchLog` | Teil von FUNC-merge-nodes, **Verstoß** im Parse: Cast statt Vertrag | Parse gebaut (siehe oben); FUNC/Klasse teil wie oben |
| `kernel/tool-contract.ts#strengesSchema` (gemeldet als `strenges`) | Messfehler im Namen, danach Teil von FUNC-serve-stdio | Messung behoben; Liste, wenn Teil bleibt |
| `loop/next-step.ts#zugImGedaechtnis` | Teil von FUNC-vorschlag | Liste, wenn Teil bleibt |
| `projections/test-selection-audit.ts#snapshotToGraph` | Teil von FUNC-plan-code-lane | wie oben |
| `projections/trajectory.ts#codeStateOf` | Abfrage (Ergebnis `CodeStateSchema`) | wie oben |
| `loop/next-step.ts#OffenerPunkt` | **Verstoß** im Modell: Zod-Schema `OffenerPunktSchema` ist vorhanden, es fehlt SCHEMA, Vertragstest, TEST | Modell-Züge unten, Vertragstest erzeugen nach dem Zug |
| `projections/auto-export.ts#AutoExportHandle` | **Verstoß oder dritte Ausnahme**: Interface mit Methoden (`flush`, `cancel`), nicht als Zod darstellbar | Entscheidung Auftraggeber |
| `kernel/hooks.ts#AppliedDelta` | **Verstoß**: enthält Funktion `typeOf`; `GraphDelta` hat in graph-api-core kein Zod-Schema (lokaler Nachbau `GraphDeltaSchema` in graph-store.ts) | zerlegen (Daten als Zod, Funktion getrennt) oder Ausnahme; geht auch an CR-SM-533 |
| `kernel/hooks.ts#HookData` | wie AppliedDelta (trägt `AppliedDelta`) | wie oben |
| `kernel/tool-contract.ts#CallableRegistry` | **Ausnahme Sprachelement** (generischer Abbildungstyp, kein Laufzeitwert) | benannte Ausnahme, braucht Klasse `sprachelement` für Typen in der Liste (Folge-CR) |

- Modell (Koordinator, 24.12.): SCHEMA-offener-punkt (realRef `src/loop/next-step.ts#OffenerPunktSchema`), TEST-vertrag-offener-punkt -verify-> SCHEMA,
  Vertragstest `tests/vertrag/SCHEMA-offener-punkt.vertrag.test.ts` erzeugt (19 Fälle; rot gesehen mit `z.object` statt `z.strictObject`: „lehnt ab: unbekanntes Zusatzfeld"),
  relation CR-GC-1175 -> SCHEMA-offener-punkt, FUNC-merge-nodes. Testspur des Zweigs (verify:code, 213 Dateien) grün.
- Akzeptanz 1 ist in diesem CR nicht erfüllt: Nach der Entscheidung gibt es für die Reste keine benannte Ausnahme mehr; sie gehen an die Folge-CRs (unten).

Restarbeit mit eigenen Nummern (geschnitten 24.12.2026, je höchstens 5 Quelldateien):
- CR-GC-1179 bis CR-GC-1183: die 27 Listensymbole und die 8 fehlenden FUNC modellieren (FUNC mit SCHEMA, REQ, TEST), nach Verzeichnis geteilt (Teil A bis E).
- CR-GC-1184: `AutoExportHandle`, `AppliedDelta`, `HookData` zerlegen (Daten als Zod-SCHEMA, Methoden als FUNC); startet nach CR-SM-533 (Zod-Schema `GraphDelta`).
- CR-GC-1185: Liste `grenzmenge-nicht-pflichtig.json` abbauen, Sprachelement (`CallableRegistry`) als Ausnahme in T-V4; schließt Akzeptanz 1 dieses CR.
- FAQ `was-ins-modell-code` nachziehen: Chat in aise-bok, nicht hier.
Punkt 3: Liste der weitergereichten Symbole liegt als `sm533-symbole.md` beim Koordinator. Punkt 4: `t-v2-vorlage.md`.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
