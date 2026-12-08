# CR-GC-1109: Skills se-bau und se:author-req: Nachweis je Anforderung, Testdateien je Anforderung

**Erstellt:** 2026-12-08

---

## Root Cause

se:author-req Zeile 73 nennt für eine Testdatei, die schon einem TEST gehört, nur einen Weg: die weitere REQ an diesen TEST hängen.
Der Koordinator-Teil von se-bau nennt den Fall nicht. Der Zweck von R-29 ist ein anderer (`rule-help.ts`): Ein roter Lauf ist genau
einer Abnahme zuzuordnen. Gemessen im Gate-Protokoll von immo-infra (2026-11-24 bis 2026-12-07): fünf Ablehnungen R-29 an acht
TEST-Knoten. Sieben davon binden heute je eine eigene Testdatei mit bestandenem Lauf, einer ist gelöscht; die Sammeldatei
`tests/gate/rechercheauftrag.test.ts` für vier Anforderungen gibt es nicht mehr. Die Agenten fanden den Schnitt je Anforderung erst nach der Ablehnung.

## Solution

Beide Skills nennen das Ziel vor dem Schreiben, positiv und ohne Regel-ID: Jede Anforderung bekommt einen Nachweis, der ihr allein gehört;
die Testdateien werden je Anforderung geschnitten. Der gemeinsame TEST bleibt für den Fall, dass ein Testfall mehrere Anforderungen
untrennbar zusammen prüft.

- se-bau, Koordinator Punkt 3: ein Satz. Version 17.
- se:author-req, Absatz nach dem eingespritzten Teil: der Satz ersetzt „A file that already belongs to a TEST gets no second TEST; …“. Version 14.

Entscheidung des Autors am 2026-12-08: Ziel ist die Qualität des Modells, nicht der kürzeste Weg zur Regelerfüllung.
Der Vorschlag der Woche 48 aus aise-bok (REQ an den vorhandenen TEST hängen) ist damit verworfen.

## Impact

Zwei Skills, zwei Tests (`tests/skill-bau.test.ts`, `tests/skill-wortlaut-angleich.test.ts`) und die Messung `scripts/model-test-set.json`.
Die Kopien in den anderen Repos folgen bei der nächsten Auslieferung. Der FAQ-Eintrag `testdatei-ein-test` in aise-bok folgt dem Skill im Nachtlauf.

## Akzeptanz

1. se-bau und se:author-req nennen den Nachweis je Anforderung und den Schnitt der Testdateien je Anforderung.
2. Beide nennen den gemeinsamen TEST nur für den untrennbaren Fall.
3. Die Tests der Skills sind grün; jeder neue Test war vor der Textänderung rot.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Welchen Weg nennt ein Skill, wenn eine Testdatei mehrere Anforderungen belegen soll? | Zuerst den Schnitt der Testdateien je Anforderung. Der gemeinsame TEST gilt nur, wenn ein Testfall mehrere Anforderungen untrennbar zusammen prüft. | Entscheidung des Autors am 2026-12-08: Ein roter Lauf soll genau eine Anforderung nennen. Ziel ist die Qualität des Modells, nicht der kürzeste Weg zur Regelerfüllung. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

Die zwei Skill-Dateien binden `FUNC-se-bau` und `FUNC-author-req` (`realRef`). Der CR-Knoten zeigt mit je einer `relation`-Kante auf sie.
Gelesen aus dem Snapshot, nicht über `graph_impact`: Für graphcode lief kein Host. Kein anderer Knoten und keine andere Kante ändert sich.
Tests an den Anforderungen der zwei FUNC: `TEST-skill-bau`, `TEST-skill-faq-ergaenzung`; beide liefen grün.
