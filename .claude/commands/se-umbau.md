---
name: se-umbau
version: 10
description: Bestehendes ändern, ersetzen, entfernen — graph_impact und graph_tests VOR dem Löschzug, Modell-Zug im selben CR. Bei „entfernen", „ersetzen", „refactoren", „keine parallelen Pfade". Neues anlegen: se:author-req.
---

# se-umbau — was bricht, steht im Graphen, nicht im Testlauf

## Wofür dieser Skill da ist

Ein neuer Knoten bricht nichts. Ein **entfernter** schon. Der Umbau ist die einzige Lage, in der
ein übersehener Impact teuer wird — und die einzige, für die die Hausregel „keine parallelen
Pfade" überhaupt geschrieben ist.

**Gemessen am Referenz-Change vom 2026-09-23** (`rig/referenz-change/`, CR-GC-630/631): 0
Graph-Leseaufrufe, 27 Suchoperationen, 3 volle Testläufe à 5 Minuten. Die Gegenprobe sagt, was
die vier Fragen unten geantwortet hätten: **4 Testdateien statt 172**, und die 20 Kanten an den
zwei Knoten, deren Bindung der Löschzug brach. Gefunden hat sie stattdessen die Testsuite, 300
Sekunden später.

Dieser Skill ist die Reihenfolge, die dort teuer nachgeholt wurde.

---

## 0. Marken lesen — vor dem ersten Zug

Vor dem ersten Zug liest du `graph_readiness` und nimmst das Feld `marks`. Schreibe die erreichten Marken in den CR.

Übergangsregel, bis das Änderungsmanagement auf Elementebene entschieden ist (ITEM-2026-2067): nach einer Änderung ist jede vorher erreichte Marke wieder erreicht. Du führst sie von Hand.

---

## 1. Umfang benennen — welche Knoten hängen an den Dateien?

```
graph_elements({ search: "<Dateiname ohne Endung>" })
```

Die Bindung heißt `realRef`. Eine Datei ohne Knoten ist kein Freibrief, sondern ein blinder
Fleck: die abgeleitete Testspur fällt dann still auf die volle Suite zurück und meldet grün,
**weil sie weniger gesehen hat**.

## 2. `graph_impact` — VOR der ersten Löschung

```
graph_impact("<uid>")      # für JEDEN Knoten aus Schritt 1
```

Lies die Kanten, nicht die Zahl. Drei davon sind Stoppschilder:

| Kante | Was sie bedeutet |
|---|---|
| `X -satisfy-> REQ` | Nach dem Löschen steht diese REQ unerfüllt da — RD-01, und bei fehlendem verify auch R-01. |
| `realRef` am Knoten | Zeigt nach dem Löschen ins Leere — **RC-01**. Die volle Suite meldet das erst nach Minuten. |
| `FCHAIN -compose-> X` | Die Wirkkette verliert ein Glied und beschreibt danach etwas, das es nicht gibt. |

Wer hier nicht liest, erfährt dasselbe später vom Testlauf — nur ohne die Liste, was zu tun ist.

`graph_impact` kennt nur die Nutzungskanten, die im Modell stehen. Fehlt dort ein Aufrufer, fehlt er in der Antwort: fahre den Trockenlauf (`dryRun: true`) und greppe nach den Pfaden, denn Tests lesen Dateien als Testdaten.

## 3. `graph_tests` — die Spur fahren, nicht die Suite

```
graph_tests({ changeSet: ["src/…", "tests/…"] })
```

Die volle Suite ist der **Riegel vor dem Schließen des CR**, kein Suchwerkzeug. Lies die
Bindungsquote mit: fällt die Auswahl auf VOLL zurück, sagt sie warum, und das ist selbst ein
Befund.

## 4. Der Modell-Zug gehört in denselben CR

**Reihenfolge:** Erst steht der Ersatz, dann ziehen alle Verbraucher um (Erzeuger, Skills, Tests, Leser in anderen Repos), dann fällt das Alte. Die Nachweise der alten Sache wandern an den Ersatz, bevor du ihre Tests löschst. Nutzen mehrere Repos die Schnittstelle, stelle erst die Konsumenten um und entferne sie danach im besitzenden Repo.

Der Modell-Zug läuft **vor** dem Löschen der Dateien: wer erst löscht, lässt das Modell falsch zurück, nicht veraltet (RC-01 auf jede `realRef`, eine Bindung auf eine gelöschte Testdatei, die `graph_tests` unter `unresolved` nennt). Der Zug geht durchs Gate
(`graph_mutate`, nie an der JSON-Datei), in deinem Arbeitsordner: Er hat seinen eigenen Store. Läuft dort kein Host, starte das graphcode des Repos, statt den Zug zu vertagen. Was in den Zug gehört:

- Knoten, dessen Code weg ist → löschen, **nachdem** seine `satisfy`-Kanten einen neuen Erfüller
  haben. Beides in EINEM Batch, sonst blockt das Gate zurecht.
- Knoten, dessen Code umgezogen ist → `realRef` umhängen, `allocate` auf das neue MOD prüfen.
- Knoten, dessen Aufrufe sich geändert haben → seine Flüsse mitziehen. Je ein- und ausgehendem
  Fluss: ruft der Code den Abnehmer noch, und kommt die Antwort beim Aufrufer an? Die Prüfung je
  Fluss steht in `se-vorbereitung`, Schritt 4. Ein CR, der nur den Knoten nachzieht, lässt die
  Flüsse der Nachbarn stehen. So liefen in graphcode Modell und Code auseinander (CR-GC-832..838).
  Nenne bei jedem `graph_mutate` dieses Skills `skill: "se-umbau"`; so zählt das Audit den Zug unter diesem Skill.
- `dryRun: true` zuerst. Das Verdict nennt die Regelverstöße, bevor irgendetwas persistiert.

**Lies vor dem Zug die Breite der Ebenen, die er berührt, damit eine Ebene die Breite behält, für die RD-04 steht** (CR-GC-1201). Das Gate nennt RD-04 erst im Verdict, und dort steht der Befund auch dann, wenn die Ebene schon vor dem Zug zu voll war. Lies deshalb vor dem `dryRun` mit `graph_context` oder `graph_get_node` für jede FUNC, die der Zug anlegt, ersetzt oder umhängt, zwei Ebenen: ihre Eltern-FUNC (Zahl der Kinder per `compose`; eine FUNC ohne Eltern liegt in der Wurzelebene unter dem SYS, die RD-04 ebenso zählt) und ihr MOD (Zahl der Untermodule und Funktionen per `allocate`). Den Wortlaut der Regel gibt `graph_help RD-04`.

- *Neu anlegen:* Eine neue FUNC ist ein Kind mehr ihres Elternteils und ein Element mehr ihres MOD. Trägt eine vorhandene FUNC das Verhalten schon, ändere sie und lege keine an. Liegt eine der beiden Ebenen an der Grenze oder darüber, hänge die FUNC unter eine vorhandene Zwischen-FUNC (beim MOD: ein Sub-MOD) mit derselben Aufgabe. Gibt es keine, halte an und nenne die offene Frage; hänge die FUNC nicht neben die anderen.
- *Ersetzen und Auflösen:* Die neuen Elemente rücken an die Stelle der alten, unter denselben Elternteil. Zähle vorher: Hat der Elternteil nach dem Zug mehr Kinder als vor ihm, baue den Zug anders: die neuen unter eine Zwischen-FUNC, die selbst an die Stelle der alten tritt; einen Zwischenknoten löse nicht auf, wenn seine Kinder die Ebene breiter machen.
- *Löschen:* Der Zug macht die Ebene nicht breiter; ihre Zahl sinkt. Mehr verlangt er nicht.
- *Umhängen:* Der neue Elternteil bekommt ein Kind mehr; dort gilt dasselbe wie beim Neuanlegen. Der alte Elternteil wird schmaler.
- *Das Verdict lesen:* Nennt das `dryRun`-Verdict RD-04 an einem Element des Zugs, vergleiche die Zahl mit der vor dem Zug. Liegt sie höher, ändere den Zug vor dem echten Lauf. Liegt sie nicht höher, war die Ebene schon zu breit: Der Zug räumt sie nicht nebenbei auf und hängt keine Geschwister um, die der Umbau nicht berührt; die Ebene aufzuteilen ist ein eigener CR.

**„Fertig" heißt kongruent oder benannt.** Eine Abweichung, die im CR steht, ist erlaubt; eine
unbenannte ist der Fehler.

## 5. VOLL erst als Riegel

Einmal, vor dem Schließen. Nicht dreimal als Suchlauf.

## 6. Marken lesen — nach dem letzten Zug

Nach dem letzten Zug liest du `graph_readiness` mit `marks` noch einmal und vergleichst mit dem CR. Fehlt eine Marke, gilt: zurückholen oder begründen, im CR, mit Grund.

Fügt die Änderung eine Wirkkette, ein Fremdsystem oder eine Anforderung mit externer Abhängigkeit hinzu, nennt der CR als offenen Punkt einen FMEA-Nachtrag (`se-fmea`) bzw. eine IRR (`se-irr`). Der Autor entscheidet, ob sie läuft. Du startest sie nicht von selbst.

## Bugfix

Ein Bugfix ändert Bestehendes und folgt denselben Schritten.

- Rufe vor der Änderung `graph_impact` für jeden Knoten am Fehler. So kennst du alle Aufrufer.
- Behebe die Ursache einmal, im gemeinsamen Code, nicht je Aufrufer.
- Verschobener Code behält seine Fehlerbehandlung und seine Validierung.

---

## Die zwei Fallen, die dieser Umbau wirklich gestellt hat

**Ein Test, der die gelöschte Datei behauptet.** `tests/test-selection.audit.test.ts` sicherte die
Testauswahl für eine Datei zu, die verschwand. Er wurde nicht rot — die Auswahl fiel auf VOLL
zurück und war formal „vollständig". Grep nach dem alten Pfad **in den Tests**, nicht nur in
`src/`.

**Der Ersatz ist oft selbst ein zweiter Pfad.** Nach dem Löschen eines Lesers braucht der
Aufrufer einen neuen — und der naheliegende ist ein eigener. Genau das passierte in CR-GC-631,
und CR-GC-632 musste es zurücknehmen. Die Frage lautet nicht „wie lese ich das hier?", sondern
„wer liest es schon, und kann ich den rufen?".

Prüfbar gemacht: `tests/engpass-ein-leser.test.ts` führt die benannten Engpässe und ihre
erlaubten Aufrufer. Wer einen neuen Aufrufer einträgt, begründet ihn im CR.

**Warum kein Ähnlichkeitsmaß hilft:** an sieben belegten Paaren gemessen (CR-GC-637) erreicht
keines die ND-Schwelle — Name-Jaccard 0,000, Rumpf-Jaccard 0,03–0,41. Ein zweiter Pfad ist dem
ersten nie ähnlich; er ist kürzer, anders benannt und kann weniger. Gemeinsam ist der **Eingang**.

---

## Abschluss-Prüfliste

- [ ] `graph_impact` für jeden Knoten am Umfang gelesen, **vor** der Löschung
- [ ] Testspur aus `graph_tests`, VOLL nur als Riegel
- [ ] alter Pfad gelöscht — kein „deprecated, funktioniert aber noch"
- [ ] `grep` nach dem alten Namen in `src/` **und** `tests/`
- [ ] Modell-Zug im selben CR, durchs Gate, RC-* sauber oder Abweichung benannt
- [ ] die Flüsse jedes Knotens mit geänderten Aufrufen am Code geprüft
- [ ] ausgeworfene Zeilen im CR beziffert
- [ ] Breite der Eltern-FUNC und des MOD vor dem Zug gelesen; der Zug lässt keine Ebene breiter zurück als sie war (RD-04)
- [ ] Bugfix: alle Aufrufer über `graph_impact` gelesen, Ursache einmal im gemeinsamen Code
- [ ] Marken: `graph_readiness` (`marks`) vor dem ersten und nach dem letzten Zug gelesen, im CR genannt; fehlende Marke zurückholen oder begründen
- [ ] neue Wirkkette, neues Fremdsystem oder Anforderung mit externer Abhängigkeit: `se-fmea` bzw. `se-irr` als offener Punkt im CR genannt, Autor entscheidet
