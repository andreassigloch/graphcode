# CR-GC-1200: se:author-req hinterlässt keine Befunde RD-07, RD-04, VR-01

**Erstellt:** 2026-12-27

---

## Befund

Der Skillbericht 2026-W52 (aise-bok, `docs/pflege/berichte/skills-2026-W52.md`, Block 5) zählt für `se:author-req` in 51 angenommenen Zügen Befunde, die nach 14 Tagen noch am selben Element stehen:

| Regel | hinterlassen | je 100 Züge |
|---|---:|---:|
| RD-07 | 14 | 27,5 |
| RD-04 | 13 | 25,5 |
| VR-01 | 12 | 23,5 |

Die Schwelle ist 20. Jeder stehende Befund wird später ein eigener CR oder eine Rückfrage. Die Übergabe vom 26.12. nennt „Folge-CRs aus Befunden“ als erste Ursache dafür, dass ein Auftrag von 10 CRs rund 30 Folge-CRs nach sich zog. Welche Stelle des Skills die drei Befunde zulässt, ist nicht gelesen; das ist der erste Schritt dieses CR.

## Ziel

- Ein Zug nach `se:author-req` hinterlässt keinen neuen Befund RD-07, RD-04 oder VR-01 an den Elementen, die er anlegt oder ändert.
- Der Skill sagt je Regel, was der Agent vor dem Zug prüft und wie er den Zug baut, damit das Modell die Eigenschaft hat, für die die Regel steht. Kein Satz zielt darauf, die Regel zu umgehen oder den Befund abzunehmen.
- Altbestand bleibt: Befunde, die vor dem Zug schon standen, behebt der Skill nicht.

## Umfang

- Zuerst die Ursache belegen: je Regel drei Züge aus den Gate-Protokollen (`.graphcode/audit.jsonl` der Familie, Angabe `skill: se:author-req`), bei denen der Befund neu entstand; Regeltext über `graph_help <Regel>`.
- `.claude/commands/se/author-req.md` (Quelle des Pakets) ändern, Version erhöhen (FAQ `skill-ablage-und-version`); die OpenCode-Ablage folgt aus derselben Datei.
- Steht die Ursache in einem Beispiel oder einer Vorlage des Skills, dort ändern; steht sie im Werkzeug (Antwort von `graph_mutate` nennt den neuen Befund nicht), das als Befund im CR nennen und nicht hier bauen.
- Test der Skill-Konformanz (FAQ `skill-konformanz-test`), falls der Skill einen hat.

## Abnahme

- Der CR nennt je Regel die belegte Ursache mit drei Zügen (Zeit, Element, Befund).
- Gegenprobe: ein frischer Agent ohne Vorwissen legt mit dem geänderten Skill in einem Wegwerf-Store drei Anforderungen an, die den belegten Fällen gleichen; `rules_get_violations` zeigt danach keinen neuen Befund RD-07, RD-04, VR-01. Mit dem alten Skill entsteht in derselben Probe mindestens einer (Positivkontrolle).
- `npm run verify:code` grün.

## Nicht in diesem CR

- **`se-umbau` hinterlässt RD-04** (5 von 18 Zügen): gleiche Art Befund, anderer Skill; eigener CR, wenn die Ursache hier dieselbe ist, im Bericht nennen.
- **BW-02, CR-01, R-04** nach `se:author-req` (unter der Schwelle).
- **Regeltexte in contracts**: gibt der Autor frei.
- **Bestehende Befunde abbauen**: Altbestand, Entscheidung des Autors vom 26.12.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| keine | keine | Der CR wendet FAQ req-elternteil, zerlegungsbreite und testergebnis-nur-aus-lauf an. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- `se:author-req` Version 15 auf 16: neuer Absatz vor dem Format-E-Beispiel, drei Punkte (RD-07, RD-04, VR-01). Alter Satz: keiner (der Skill nannte `UC -compose-> REQ` und `<FUNC or MOD> -satisfy-> REQ` ohne Hinweis auf Ebene des Erfüllers, Breite des Elternteils oder Ergebnis des TEST). Neuer Text: "Read three places before you write the batch ..." (Ebene des Erfüllers: Elternanforderung zuerst, Kind trägt satisfy; Breite: keine weitere Funktion in eine volle Ebene, gruppieren und die Ebene schmaler machen, sonst Frage nennen; Ergebnis nur aus Lauf über graph_test_ingest, sonst pending nennen).
- Test `tests/skill-author-req-befunde.test.ts` pinnt den Absatz. Kein Modellinhalt geschrieben (keine Zahl im Skill, kein REQ/TEST-Knoten ergänzt).

- **Koordinator, 27.12.:** Punkt 2 des neuen Absatzes (RD-04) hängt keine bestehenden Geschwister um. Der Entwurf des Umsetzers ließ den Skill bei voller Ebene Geschwister unter eine neue Zwischenfunktion verschieben; das ist ein Umbau am Bestand und widerspricht der Entscheidung des Autors vom 26.12. (Altbestand lassen, Zuwachs verhindern). Neu: unter eine vorhandene Gruppe hängen, sonst stoppen und die Frage nennen; Umgruppieren ist ein eigener CR mit `se-umbau`.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.