# CR-GC-1126: T-E2: Whitebox an graph_impact messen, Anhängepunkte getrennt, Laufstempel nicht zählen

**Erstellt:** 2026-12-12

---

Entscheidung des Auftraggebers am 2026-12-12: T-E2 misst die Whitebox an `graph_impact`. Ein bestehender Knoten, an den der CR nur Neues hängt, ist keine Verfehlung. Die Messung wird korrigiert, der Wortlaut der Leitlinie folgt.

---

## Befund

`npm run messung` meldet T-E2 seit 2026-12-04 als nicht bestanden, zuletzt mit 4 von 10 CRs. Nachmessung am 2026-12-12 an den 14 jüngsten CR-Commits (`node scripts/whitebox-messung.mjs --n=30`):

| Fehler der Messung | Wirkung |
|---|---|
| Ein TEST zählt als geändert, wenn der Commit nur `ranAt` oder `result` in `testRefs` neu schreibt. Die Werte schreibt die Testspur beim Rückmelden (CR-GC-800). | 1042 von 1082 fehlenden Knoten |
| CR- und MS-Knoten anderer CRs zählen als geändert, wenn eine ihrer Kanten auf einen gelöschten Knoten zeigte. | 6 Knoten |
| Ein gelöschter Knoten kann nie zum Umfang gehören: Der Umfang kommt aus den `relation`-Kanten nach dem Commit, und dort gibt es den Knoten nicht mehr. | 2 Knoten, dazu ihre 4 Nachbarn |
| Die Treffer sind die Umfangsknoten selbst. In keinem der 14 CRs traf die Whitebox mehr geänderte Knoten, als der CR Umfangsknoten hat. | Das Urteil sagt nichts über die Nachbarn |

Die Whitebox ist heute die Antwort von `graph_context` mit Tiefe 1. `graph_impact` rechnet das Skript als Kontrolle und berichtet es nicht.

Gegenmessung mit der Festlegung des Auftraggebers (Whitebox = `graph_impact` Tiefe 1, gelöschte Knoten im Umfang, Laufstempel und fremde CR- und MS-Knoten nicht gezählt, Anhängepunkte getrennt):

| Größe | `graph_impact` | `graph_context` |
|---|---|---|
| geänderte Knoten in der Whitebox | 26 von 30 | 24 von 30 |
| davon Knoten außerhalb des Umfangs | 7 von 11 | 5 von 11 |
| CRs ohne verfehlten Knoten | 11 von 14 | 10 von 14 |
| CRs mit Whitebox über 5 % des Modells | 2 (CR-GC-1116: 6,5 %, CR-GC-1118: 6,9 %) | 0 |

Die vier von `graph_impact` verfehlten Knoten:

| CR | Knoten | Ursache |
|---|---|---|
| CR-GC-1006 | `FUNC-graph-import-doc-structure`, `FLOW-read-bind` | Der CR nennt Readiness als Umfang und ändert `realRef` und eine `io`-Kante am Import. Der Umfang am CR ist unvollständig. |
| CR-GC-1120 | `TEST-focus-memory-abbruchregel` | Ein bestehender TEST bekommt eine neue `verify`-Kante auf eine REQ des Umfangs und eine neue Beschreibung. |
| CR-GC-1090 | `TEST-code-conformance` | `graph_context` liefert den Knoten, `graph_impact` nicht. |

46 bestehende Knoten bekamen nur neue Kanten (Anhängepunkte). Beispiel CR-GC-1116: 14 REQ wurden erstmals Elter einer REQ des Umfangs.

Nicht geklärt: `graph_context` mit Tiefe 2 lieferte in allen 14 CRs dieselbe Knotenmenge wie mit Tiefe 1.

## Auftrag

1. **Laufstempel.** Eine Änderung, die nur `ranAt` oder `result` in `testRefs` betrifft, ist keine Änderung des Knotens.
2. **Fremde CR- und MS-Knoten.** Sie gehören nicht zu den geänderten Knoten. Heute nimmt die Messung nur den eigenen CR-Knoten aus.
3. **Gelöschte Knoten.** Ein Knoten, den der Commit entfernt, gehört zum Umfang des CR.
4. **Whitebox.** Die Whitebox ist die Antwort von `graph_impact` mit Tiefe 1 je Umfangsknoten. Die Antwort von `graph_context` steht als zweite Zahl in der Zeile, ohne Urteil.
5. **Zähler.** Das Urteil zählt die geänderten Knoten außerhalb des Umfangs. Die Umfangsknoten selbst stehen in der Zeile, zählen aber nicht als Treffer.
6. **Anhängepunkte.** Ein bestehender Knoten, der nur neue Kanten bekommt, zählt getrennt und ohne Urteil. Die Zeile nennt die Zahl je CR.
7. **Leitlinie.** §9.4, Zeile T-E2, und der DoD-Satz in §4 nennen zwei Fragen: Enthält die Whitebox die geänderten Nachbarn des Umfangs (Urteil, Schwelle 100 % bei höchstens 5 % des Modells)? Wie viele Anhängepunkte wählte der CR außerhalb der Whitebox (Zahl, ohne Schwelle)?
8. **Tiefe.** Prüfen, warum Tiefe 2 von `graph_context` in der Messung dieselbe Menge liefert wie Tiefe 1, und das Ergebnis im CR nennen. Liegt ein Fehler im Werkzeug vor, wird er ein eigener CR.

## Akzeptanz

1. Je Punkt 1 bis 6 steht ein Testfall in `tests/whitebox-messung.test.ts`, der vor der Änderung rot war.
2. `npm run messung` schreibt die Zeile T-E2 mit beiden Zahlen (Urteil und Anhängepunkte) nach `docs/messung/stand.json`.
3. Die Schwelle 5 % bleibt. Die Zeile nennt je CR die Größe der Whitebox.
4. Die Leitlinie und die Zeile in `stand.md` nennen dasselbe Kriterium.
5. Der CR nennt das Ergebnis der Prüfung aus Punkt 8.

## Abgrenzung

- Der Umfang kommt weiter aus den `relation`-Kanten nach dem Commit. Vor der Arbeit trägt der CR-Knoten meist noch keine. Ob der Umfang beim Anlegen gesetzt werden muss, entscheidet dieser CR nicht.
- Die Auswahl der Tests (`graph_tests`, `verify:code`) ist nicht Teil dieses CR.
- Die Aufnahme von `stand.json` in den Nachtlauf von aise-bok ist ein eigener CR dort.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Woran misst T-E2 die Whitebox? | An `graph_impact`. Ein bestehender Knoten, an den der CR nur Neues hängt, ist keine Verfehlung. | Auftraggeber, 2026-12-12: `graph_impact` liefert die richtige Whitebox; neue Elemente außerhalb können nicht darin sein. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Punkt 1 (Laufstempel).** `aenderungen` vergleicht den Inhalt mit einem `JSON.stringify`-Replacer, der `ranAt` und `result` überall weglässt. Grund: Nur `testRefs[]` trägt diese Schlüssel am Element; ein Replacer braucht keine Sonderbehandlung je Typ.
- **Punkt 2 (CR/MS).** Die Ausnahme geht über den Typ (`CR`, `MS`), nicht über die uid. Der Parameter `ohne` ist gelöscht. Typen kommen aus Vorher- und Nachher-Graph, damit auch ein entfernter CR- oder MS-Knoten zählt. Ein CR- oder MS-Knoten als relation-Ziel bleibt Seed (der Umfang kommt unverändert aus den Kanten).
- **Punkt 3 (gelöscht).** Jeder entfernte Knoten (kein CR/MS) ist Seed, auch wenn der CR ihn nicht als relation-Ziel nennt. Sein Blast-Radius wird im Vorher-Graphen gerechnet, dort gibt es den Knoten noch.
- **Punkt 5 (geändert).** `geaendert` im Job = Inhalt geändert, entfernt, Kante verloren (Klasse `kanteVerloren`). Eine Kante zu einem entfernten Knoten zählt als verlorene Kante des Nachbarn. Jeder Knoten hat genau eine Klasse: Inhalt geändert vor Kante verloren vor angehängt. Ein Knoten mit geändertem Inhalt und neuer Kante ist `geaendert`, kein Anhängepunkt.
- **Punkt 6 (Anhängepunkte).** Die Zeile nennt je CR die Zahl und davon die Zahl außerhalb der Whitebox, ohne Urteil. Anhängepunkte, die zugleich Umfangsknoten sind, zählen mit (die Zahl ist die des Auftrags „nur neue Kanten", nicht „außerhalb des Umfangs").
- **Punkt 7 (Größe).** Die Größe ist `|W|/|G|` mit W = `graph_impact` Tiefe 1 (Umfang eingeschlossen). Die Zeile nennt je CR `|W|`, `|C|`, `|W+C|` und den Anteil von W am Modell. Die Zeile im Messstand steht jetzt: „außerhalb a/b in W (graph_impact), c/b in C (graph_context), d/b in W+C".
- **Jobauswahl.** Ein Job braucht Seeds und mindestens einen geänderten oder angehängten Knoten (vorher: mindestens ein geänderter, entfernter oder berührter Knoten). Ein Commit, dessen einzige Änderung Laufstempel sind, ist damit kein Job mehr. Folge: Das Fenster `--n=30` liefert andere CRs als die Gegenmessung (siehe Abschlussbericht).
- **Kalibrier-Fixture.** Bleibt als berichtete Zeile ohne Urteil. Sie hat jetzt keinen geänderten Knoten außerhalb des Umfangs (der Seed ist der einzige geänderte Knoten).

**Punkt 8 (Tiefe 2), Ergebnis:** Das Werkzeug wirkt. Ein Aufruf von `graph_context` am Stand dieses Commits liefert für `FUNC-graph-import-doc-structure` bei Tiefe 1/2/3 `nodeCount` 14/66/196. Die Messung las die Antwort mit `uidsAus` (`scripts/whitebox-messung.mjs:136`), und die liest nur den Format-E-Teil. Der äußere Ring steht ab Tiefe 2 unter `## Rand (Ring 2 …)` als Liste `QUELLE kante> ZIEL,…` (`src/surface/read.ts:290`, angehängt in `src/surface/read.ts:649`, Innenring aus `src/surface/read.ts:640`), und `codec.parse` übergeht diese Zeilen: `uidsAus` ergab bei Tiefe 2 weiter 14 uids, bei Tiefe 3 66. Kein Fehler im Werkzeug, kein eigener CR. Die Messung nutzt Tiefe 1 und ist davon nicht berührt; wer Tiefe 2 messen will, muss den Rand-Abschnitt selbst lesen.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
