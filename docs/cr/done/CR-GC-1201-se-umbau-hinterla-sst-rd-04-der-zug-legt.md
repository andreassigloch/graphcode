# CR-GC-1201: se-umbau hinterlässt RD-04: der Zug legt eine FUNC unter einer vollen Ebene an (20 Züge in W52 zusammen mit se:author-req, CR-GC-1200 hat nur author-req behoben)

**Erstellt:** 2026-12-28
**Item:** bok/items/ITEM-2026-2111.json

---

## Befund

Der Skillbericht 2026-W52 (aise-bok, `docs/pflege/berichte/skills-2026-W52.md`, Block 5) zählt für `se-umbau` 5 hinterlassene Befunde RD-04 in 18 angenommenen Zügen (27,8 je 100, Schwelle 20). CR-GC-1200 hat dieselbe Art Befund für `se:author-req` behoben und die Ursache dort belegt: Der Zug legt eine FUNC unter einem Elternteil an, das schon an der Grenze der Breite liegt. Für `se-umbau` (Version 9) ist die Ursache nicht gelesen; der Skill nennt die Breite der Ebene an keiner Stelle.

## Ziel

- Ein Zug nach `se-umbau` hinterlässt keinen neuen Befund RD-04 an den Elementen, die er anlegt, umhängt oder deren Elternteil er ändert.
- Der Skill sagt, was der Agent vor dem Zug liest und wie er den Zug baut, damit die Ebene die Breite behält, für die die Regel steht. Kein Satz zielt darauf, die Regel zu umgehen oder den Befund abzunehmen.
- Altbestand bleibt: Eine Ebene, die vor dem Zug schon zu breit war, behebt der Skill nicht nebenbei. Der Umbau darf sie nicht breiter machen.

## Umfang

- Zuerst die Ursache belegen: die Züge aus den Gate-Protokollen (`.graphcode/audit.jsonl` der Familie, Angabe `skill: se-umbau`), bei denen RD-04 neu entstand, mindestens drei mit Zeit, Element, Befund; Regeltext über `graph_help RD-04`. Je Zug die Art nennen: ersetzen (eine FUNC weg, mehrere neu), auflösen (Zwischenknoten weg, Kinder rücken hoch), umhängen, neu anlegen.
- `.claude/commands/se-umbau.md` (Quelle des Pakets) ändern, Version erhöhen (FAQ `skill-ablage-und-version`). Der Text folgt der belegten Ursache, nicht der Vermutung aus CR-GC-1200. Wortwahl und Ort wie in `se/author-req.md` Version 16 („Read three places before you write the batch“, Punkt 2), ohne dessen Text zu kopieren, wo ein Verweis reicht.
- Steht die Ursache im Werkzeug (Antwort von `graph_mutate` oder `graph_impact` nennt die Breite nicht), das als Befund im CR nennen und nicht hier bauen.
- Test der Skill-Konformanz nach dem Muster von `tests/skill-author-req-befunde.test.ts`.

## Abnahme

- Der CR nennt die belegte Ursache mit mindestens drei Zügen.
- Gegenprobe mit der Fassung, die eingehängt wird: Ein frischer Agent ohne Vorwissen führt mit dem geänderten Skill in einem Wegwerf-Store die Art Umbau aus, die die Belege zeigen; `rules_get_violations` zeigt danach keinen neuen RD-04. Mit dem alten Skill entsteht in derselben Probe RD-04 (Positivkontrolle). Entsteht er mit dem alten Skill nicht, steht das im Bericht als nicht belegt.
- `npm run verify:code` grün, Modell ohne neuen Fehler.

## Nicht in diesem CR

- **Regeltext RD-04 in contracts**: gibt der Autor frei.
- **Bestehende Befunde RD-04 abbauen**: Altbestand, Entscheidung des Autors vom 26.12.
- **Andere Befunde nach `se-umbau`** unter der Schwelle.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Ursache (Gate-Protokolle, `skill: se-umbau`, result applied, 47 Züge, 7 mit RD-04):** Der Skill nennt die Breite nicht und sagt nicht, was der Agent mit RD-04 im `dryRun`-Verdict tut. Neu angelegt: 2026-11-22 08:23 und 08:24 graphcode, FUNC-sync-skills unter MOD-surface (29 Elemente); 2026-12-13 21:17 graphcode, FUNC-mit-harness unter FUNC-block-bedienung (25 Kinder) und MOD-surface (37); 2026-12-10 22:40 website-baukasten, FUNC-astro-config und FUNC-richte-ein ohne Elternteil in der Wurzelebene unter SYS (113). Löschen: 2026-12-10 22:40, 22:42, 22:43 website-baukasten, SYS 110 bzw. 47 Wurzel-FUNC und ein MOD mit 14: Der Zug macht die Ebene schmaler, das Gate nennt den Altbestand am berührten Elternteil. Ersetzen, Auflösen, Umhängen kommen in den Protokollen nicht mit RD-04 vor. Das Werkzeug nennt die Breite im Verdict (kein Werkzeugbefund).
- `se-umbau` Version 9 auf 10: neuer Absatz „Lies vor dem Zug die Breite der Ebenen, die er berührt“ nach dem `dryRun`-Punkt in Schritt 4, eine Zeile je Art (neu anlegen, ersetzen/auflösen, löschen, umhängen, Verdict lesen), eine Zeile in der Prüfliste. Keine Zahl; Altbestand bleibt (der Zug räumt eine schon zu breite Ebene nicht auf und hängt keine unberührten Geschwister um, eigener CR).
- Ersetzen, Auflösen und Umhängen stehen im Text, obwohl die Protokolle dafür keinen Beleg zeigen: der CR nennt die Arten, die Gegenprobe (ersetzen 1 durch 3) belegt sie.
- Modell: REQ-umbau-breite-vor-zug (unter REQ-risk-skill-instructs-rejected-move, satisfy von FUNC-se-umbau), TEST-skill-umbau-breite, CR-Knoten CR-GC-1201 angelegt. Test `tests/skill-umbau-breite.test.ts` (5 Fälle; gegen Version 9 rot, gegen 10 grün).

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
