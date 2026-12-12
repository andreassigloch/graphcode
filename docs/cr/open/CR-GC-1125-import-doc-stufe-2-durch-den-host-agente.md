# CR-GC-1125: import-doc Stufe 2 durch den Host-Agenten, Vergleichsmessung, Durchlauf

**Erstellt:** 2026-12-12
Rest aus CR-GC-910 beim Schliessen am 2026-12-12 (FAQ cr-schliessen-offene-kriterien)

---

## Befund

CR-GC-910 hat Stufe 1 von import-doc als Werkzeug `graph_import_doc_structure` gebaut (Skelett mit Typ-Vorschlag, ohne LLM) und den Skill `se/import-doc.md` in Stufe 1 darauf umgestellt. Drei Punkte aus CR-GC-910 sind nicht gebaut und gehen in diesen CR über:

1. **Stufe 2 läuft weiter über den Sidecar** (`LLM_*`-Variablen, Skript unter `.graphcode/tmp/`). Zielbild 2 und 3 von CR-GC-910 verlangen: Der Host-Agent schreibt die Extraktion als Format-E durch `graph_mutate`, geführt von der Anleitung; ein Pfad, nicht zwei.
2. **Akzeptanz 3 von CR-GC-910:** ein Durchlauf in Claude Desktop ohne Terminal (Dokument einfügen, Skelett sehen, Typen entscheiden, Knoten durchs Gate).
3. **Akzeptanz 4 von CR-GC-910:** Vergleichsmessung Sidecar gegen Host-Agent mit Entscheidung.

## Entscheidung, die der Auftraggeber im Zug trifft

Aus CR-GC-910 übernommen: Die Extraktion über den Sidecar ist im Rig gemessen, die durch den Host-Agenten nicht. Vor dem Löschen der Sidecar-Stufe läuft dasselbe Dokument auf beiden Wegen; verglichen werden Knotenzahl, Kantenzahl und Gate-Verstöße. Ist der Host-Weg schlechter, bleibt der Sidecar-Weg für Claude Code, und dieser CR wird geteilt.

## Umfang

1. Vergleichsmessung: ein Dokument je Dokumenttyp aus `tests/fixtures/import-doc/` oder ein vom Autor benanntes, beide Wege, Tabelle im CR. Der Lauf über den Host-Agenten ruft ein kostenpflichtiges Modell; er braucht die Freigabe des Autors.
2. Nach der Entscheidung: Stufe 2 des Skills als Anleitung für den Host-Agenten (Typ-Entscheidungen, verify-Zuordnung, Merge nur Ergänzungen, nie Reseed). Die Sidecar-Stufe samt `LLM_*` und Skript entfällt, wenn der Host-Weg gleich gut oder besser ist.
3. `tests/skill-import-doc-modell.test.ts` gilt dann für den ganzen Skill: kein `npx tsx`, kein `.graphcode/tmp/`, keine `LLM_*`-Variable.
4. Durchlauf in Claude Desktop, Protokoll im CR.

## Abnahme

1. Tabelle der Vergleichsmessung im CR, mit der Entscheidung des Autors.
2. Je nach Entscheidung: Der Skill enthält keinen Sidecar-Weg mehr (Test), oder der CR ist geteilt und der Rest benannt.
3. Protokoll des Durchlaufs in Claude Desktop im CR.

## Nicht in diesem CR

Die Eingabegrenzen (CR-GC-1122, gebaut). Die Werkzeugliste (CR-GC-1123). PDF im gehosteten Eingang (CR-GS-002 in graphspec).

---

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
