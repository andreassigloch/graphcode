# CR-GC-1174: se-test ergänzen — ein Test bleibt grün, wenn sich etwas ändert, das er nicht prüft (nach dem Änderungsstopp)

**Erstellt:** 2026-12-23
**Item:** bok/items/ITEM-2026-2080.json

---

Konzept: `bok/docs/konzept/tests-ohne-unnoetige-abhaengigkeiten.md`, Abschnitt 9.

## Befund
`se-test` (Version 3) regelt, dass ein Test aus dem richtigen Grund rot wird. Dass er bei fremden Änderungen grün bleibt, fehlt.

## Zielbild
Ein Punkt mehr in „The rule", ein Muster mehr in „Anti-patterns". Wortlaut als Vorschlag:

- **Name what must not turn it red.** A test depends only on what it checks. Freeze test material (a checked-in copy or a
  small example). Read the live model, another repo, a version, the clock or the machine's speed only if that is the subject.
- **Bystander-red** — a test that fails because the model grew, a version was bumped or a neighbour repo changed. If the usual
  fix is to update a number, the assertion is wrong. Exception: a test meant to stay red until someone classifies a new route,
  a new tool or a changed contract.

## Entscheidung des Auftraggebers (23.12.2026)
Die Änderung wartet nicht auf das Ende des Änderungsstopps. Bewährung und Messung setzen ab dem Rollout neu auf
(`claude-md-schlank.md`, Abschnitt 8).

## Akzeptanz
1. Beide Texte stehen im Skill, Version um 1 erhöht.
2. Kein neuer Test prüft die Versionsnummer.
3. `tests/skill-red-first.test.ts` und `tests/skill-faq-ergaenzung.test.ts` grün.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Darf ein Test an etwas hängen, das er nicht prüft? | Nein. Ein Test hängt nur an dem, was er prüft; Testmaterial ist eingefroren. Lebendes Modell, Nachbar-Repo, Version, Uhr und Rechnerlast liest er nur, wenn sie sein Gegenstand sind. Ausnahme: ein Test, der rot bleiben soll, bis jemand eine neue Route, ein neues Werkzeug oder einen geänderten Vertrag einordnet. | 48 Testdateien in graphcode und sigloch-modules, 196 in immo-infra hingen an Fremdem (bok/docs/konzept/tests-ohne-unnoetige-abhaengigkeiten.md); Auftraggeber 23.12.2026 (se-test Version 4). |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Quelle des Skills ist `.claude/commands/se-test.md` selbst (steht in `package.json` unter `files`, kein Build-Schritt, keine erzeugte Kopie). Der Skill ist englisch, daher bleibt "Bystander-red" englisch.
- "Name what must not turn it red" steht als Punkt 7 in "The rule". Version 3 auf 4.
- `tests/skill-red-first.test.ts` prüft beide Texte (keine Versionsprüfung). Danach `npm run verify:model:messen`, sonst meldet die Vollständigkeitsprüfung die geänderte Testdatei rot.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
