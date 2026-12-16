# CR-GC-1151: se-bau: CR beim Einhängen schließen, ein Commit je CR, Abendtest-Fehler als neuer CR

**Erstellt:** 2026-12-16
Entscheidung des Auftraggebers 2026-12-16

---

## Befund

- se-bau, Schritt 4: „`npx cr close` läuft erst nach dem Testlauf auf der Zielumgebung.“ Der Code liegt dann schon im Hauptzweig; das Schließen wird ein zweiter Commit.
- Das widerspricht „ein Commit je CR mit Code, Test, Modell und CR-Datei“ (`bok/docs/governance/ITEM-UND-CR.md`, BOK-CR-124). Am 2026-12-16 hatten BOK-CR-126 und CR-AB-065 je zwei Commits.
- Was die Regel schützt, ist nicht gemessen. Die Recherche vom 2026-12-16 ergab:
  - `bok/scripts/aise/TRAIN.json` hat 22 Stände seit 2026-11-20. Alle stehen auf `published`; ein gescheiterter Zug hinterlässt keine Spur.
  - immo-infra hat seit 2026-11-18 (CR-GC-924) 181 geschlossene CRs. Bei 5 davon deuten Fix-Commits auf einen Fund erst auf dem VPS hin (CR-INF-270, -297, -346), also höchstens etwa 3 %. Das ist nicht einzeln geprüft.

## Ziel

- Der Koordinator schließt einen CR beim Einhängen: `npx cr close` im Arbeitsordner, dann ein Commit je CR mit Code, Test, Modell, CR-Datei und der CR-Nummer.
- Am Abend rollt er einmal aus und fährt den Testlauf auf der Zielumgebung.
- Scheitert der Testlauf, legt er einen neuen CR an, der den geschlossenen nennt. Der geschlossene CR bleibt geschlossen.

## Umfang

- `.claude/commands/se-bau.md`: Beschreibung im Kopf, Titelzeile, Schritt 4; `version` 19 → 20.
- `tests/skill-bau.test.ts`: Erwartung an Schritt 4.
- Modell: Beschreibung von FUNC-se-bau und REQ-bau-nimmt-nichts-an; Kanten `relation` darauf.

## Abnahme

- `tests/skill-bau.test.ts`: Der Koordinator schließt beim Einhängen mit einem Commit; nach einem gescheiterten Testlauf auf der Zielumgebung folgt ein neuer CR; der Satz „erst nach dem Testlauf“ fehlt. Erst rot gegen Version 19, dann grün.
- Die übrigen Skill-Tests sind grün.

## Nicht in diesem CR

- Gescheiterte Züge und Funde der Zielumgebung messen (Journal ohne Fehlerfeld): eigenes Item an bok.
- `bok/docs/governance/STRANG.md`, Abschnitt „Einhängen“: BOK-CR im selben Strang.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wann schließt der Koordinator einen CR? | Beim Einhängen: `npx cr close` im Arbeitsordner, dann ein Commit je CR mit Code, Test, Modell, CR-Datei. Scheitert der Abendtest auf der Zielumgebung, folgt ein neuer CR, der den geschlossenen nennt; der geschlossene bleibt zu. | Entscheidung des Auftraggebers 2026-12-16: ein Commit je CR. Funde erst auf der Zielumgebung waren selten (immo-infra höchstens etwa 3 %, nicht einzeln geprüft). |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Der Satz „danach folgt ein Commit je CR“ bleibt wörtlich, weil `tests/skill-cr-ueber-aise.test.ts` (CR-GC-1143) ihn festhält.
- Gebaut nach der neuen Regel: CR-Datei, Code, Test, Modell und Schließen in einem Commit. Der Graph-Server des Arbeitsordners lief dafür eigens.
- Geprüft: `npx vitest run tests/skill` mit 409 Tests grün, der neue Test war gegen Version 19 rot. Der Pre-Commit fuhr 82 Testdateien aus der Modell-Spur. Die volle Suite lief nicht, weil nur Skilltext und Test geändert sind.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
