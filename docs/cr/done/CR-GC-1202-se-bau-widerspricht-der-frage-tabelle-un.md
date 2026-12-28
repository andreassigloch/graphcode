# CR-GC-1202: se-bau widerspricht der Frage-Tabelle und sich selbst bei der vollen Suite: Koordinator Punkt 5 nennt vier Frage-Fälle statt der Tabelle in ITEM-UND-CR.md, Zeile 100 verlangt die volle Suite vor Übergabe, GRAPHCODE.md und graphcode/CLAUDE.md sagen es je anders

**Erstellt:** 2026-12-28
**Item:** bok/items/ITEM-2026-2113.json

---

## Befund

Zwei Regeln, die im Bau wirklich wirken, stehen in `se-bau` (Version 24) anders als an ihrem einen Ort (bok `docs/konzept/claude-md-schlank-vorbereitung-2026-12-28.md`, Widersprüche W6 und W7):

- **Frage-Fälle:** `se-bau.md:52-54` (Koordinator Punkt 5) nennt vier Fälle, darunter „Vertrag, den der CR nicht nennt“. Die eine Liste ist die Tabelle „Wer stellt ab, wer gibt frei“ in `bok/docs/governance/ITEM-UND-CR.md` (BOK-CR-136, 21.12.): Einen Vertrag im Modell entscheidet die Sitzung und meldet ihn. Die FAQ `headless-keine-rueckfrage` nennt den Skill als Abweichung.
- **Volle Suite:** `se-bau.md:100` verlangt sie einmal vor der Übergabe. `graphcode/CLAUDE.md:128` sagt „No full run per CR“, `GRAPHCODE.md:39` sagt „gate before a change closes“. Laut FAQ gilt die volle Suite nur in Repos ohne `verify:code`; in graphcode sperrt der Hook den Lauf (CR-GC-1136).

## Ziel

- `se-bau` nennt die Frage-Fälle nicht mehr selbst, sondern verweist auf die Tabelle; der Satz zum Vertrag im Modell folgt der Tabelle.
- `se-bau` sagt an einer Stelle, welcher Testlauf vor der Übergabe gilt: die Spur `npm run verify:code`, wo das Repo sie hat; die volle Suite nur, wo es sie nicht hat. Wortlaut nach der FAQ (vor dem Schreiben lesen: `test-script-pflicht`, `welche-tests-fahren`, `graph-tests-auswahl`, `roter-test-vorbestand`, `headless-keine-rueckfrage`; je die ersten 20 Zeilen unter `/Users/andreas/Developer/dev/aise-bok/docs/knowledge/faq/`).
- `GRAPHCODE.md` (Vorlage `guardrailsContent`) und `graphcode/CLAUDE.md` sagen dazu nichts Abweichendes mehr: die Zeile angleichen oder durch den Verweis ersetzen. Tests, die den Wortlaut von `guardrailsContent` pinnen, mitziehen.

## Umfang

- `.claude/commands/se-bau.md`, Version 25 (FAQ `skill-ablage-und-version`).
- `src/surface/scaffold-docs.ts` (nur die eine Zeile), `CLAUDE.md` des Repos (nur die eine Stelle).
- Test der Skill-Konformanz nach dem Muster `tests/skill-umbau-breite.test.ts`, zuerst rot.

## Abnahme

- Test gegen Version 24 rot, gegen 25 grün. `npm run verify:code` grün, Modell ohne neuen Fehler.
- Der CR nennt alten und neuen Wortlaut der geänderten Stellen.

## Nicht in diesem CR

- **Regeltext in bok** (`ITEM-UND-CR.md`) und FAQ-Einträge: nicht ändern. Bleibt nach dem Bau ein Widerspruch zur FAQ, im Bericht nennen.
- **Andere Stellen von se-bau.**


---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Frage-Satz:** Der Verweis auf die Tabelle ersetzt die vier Fälle ganz; auch „nicht umkehrbar, nach außen, Geld“ stehen nur dort (FAQ `headless-keine-rueckfrage`, Punkt 4: „damit nur eine Liste gilt“). Der Satz zum Vertrag im Modell folgt Variante 6 der FAQ und nennt SCHEMA und FLOW wie dort.
- **Lauf-Satz:** Die Umsetzer-Fassung nennt zusätzlich den Hook und `vitest run <Datei>` für eine gerade geänderte Testdatei (FAQ `welche-tests-fahren` Punkt 3 und 7), weil der Umsetzer sonst an dem Hook scheitert, den der Skill nicht erwähnt. Der Satz „volle Suite dabei nicht“ bei 120 Antworten bleibt.
- **GRAPHCODE.md-Zeile:** „The full suite is the gate before a change closes“ ist ersetzt durch „Before closing: `verify:code`, else the full suite.“ Die Kürze ist erzwungen: `tests/vorspann.test.ts` hält GRAPHCODE.md unter 6.000 Zeichen, die Vorlage stand bei 5.995; mit 57 statt 56 Zeichen bleibt sie bei 5.996. Kein Verweis auf se-bau in der Zeile, keine zweite Regel in der Vorlage.
- **CLAUDE.md:** Nur der Zeilenanfang von Zeile 128 ist ergänzt („where `verify:code` exists“, Verweis auf se-bau). Der Rest der Zeile bleibt; Altbestand an Doppelungen in der Datei bleibt unberührt (CR-GC-1158 „Nicht in diesem CR“).
- **Bestehende Tests mitgezogen:** `tests/skill-bau.test.ts` (Koordinator-Fälle, Umsetzer-Satz), `tests/skill-bau-entscheidungen.test.ts` (Ankerwort), Kommentar in `tests/cli.scaffold.test.ts`; Beschreibung von `TEST-skill-bau-entscheidungen` im Modell. Sie pinnten den alten Wortlaut.
- **Nicht angefasst:** `se-plan.md` („the full suite only before the CR closes“, gepinnt in `tests/sitzung-kpi.test.ts:148`) trägt dieselbe Abweichung; es ist nicht se-bau und steht nicht im Umfang. Im Bericht gemeldet.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
