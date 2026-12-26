# CR-GC-1191: se-plan: 10-Dateien-Grenze je CR entfällt, Ersatz ein CR = ein Thema; Testpflicht bleibt (jede neue Testdatei rot gesehen) — Entscheidung des Autors 25.12., FAQ cr-dateigrenze-zahl nachziehen

**Erstellt:** 2026-12-25
**Item:** bok/items/ITEM-2026-2089.json

---

Befund: `se-plan` schneidet CRs mit höchstens 10 Dateien; die FAQ `cr-dateigrenze-zahl` hält die Zahl fest. Die Grenze zwingt zu Teil-CRs ohne eigenes Thema und zu Folge-CRs, die nur Rest tragen.

Zielbild (Entscheidung des Autors 25.12.):
1. Die 10-Dateien-Grenze je CR entfällt in `se-plan` (und überall, wo sie als Regel steht: se-bau, GRAPHCODE.md, Hook/Prüfung falls vorhanden).
2. Ersatz: ein CR, ein Thema.
3. Die Testpflicht bleibt: jede neue Testdatei eines CR wurde rot gesehen, prüft Verhalten und existiert vor ihrer Bindung.
4. FAQ `cr-dateigrenze-zahl` und `cr-dateigrenze-ausnahme` werden im aise-bok-Chat nachgezogen (nicht in diesem CR).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Gilt eine Dateigrenze je CR? | Nein. Die Dateigrenze entfällt; ein CR trägt ein Thema. | Entscheidung des Autors 25.12.: die Grenze zwang zu Teil-CRs ohne eigenes Thema und zu Folge-CRs, die nur Rest tragen. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Leitplanke des Schnitts bleibt der Träger bzw. die REQ; „implementable in one chat“ entfällt mit, weil die Sitzung selbst verdichtet (CR-GC-1192).
- Testpflicht: se-bau Punkt 6 und se-test sagen „rot gesehen“ und „an das Modell binden“, nicht aber „Datei existiert vor der Bindung“; se-plan trägt dafür einen Satz mit Verweis auf se-test und se-bau. se-bau.md bleibt unverändert (dort läuft CR-GC-1193).
- Weitere Fundstellen der Dateigrenze als Regel: keine in anderen Skills, src/, CLAUDE.md, README, Hooks, Prüfungen. `se/author-uc.md` („max 4–5 UCs je Stapel, ein Chat-Kontext“) ist eine Stapelgröße für UCs, keine CR-Dateigrenze; unverändert. `docs/archive/ADR-001` nennt „max 5 Dateien/ein Chat“ als historischen Stand; Archiv, unverändert.
- REQ `REQ-se-plan-dateigrenze-und-r21` und TEST `TEST-skill-se-plan-regeln` behalten ihre uid (zwei Kanten, mehrere Verweise), Name und Text nennen nur noch den R-21-Teil. Zwei neue REQ mit je einem TEST: `REQ-se-plan-ein-cr-ein-thema`, `REQ-se-plan-testpflicht`.
- Alte Testdatei `tests/skill-se-plan-dateigrenze.test.ts` gelöscht nach se-umbau: `graph_impact` auf die REQ zeigt nur den TEST `TEST-skill-se-plan-regeln`, dessen testRef entfernt ist; `graph_tests` auf die Datei lieferte keinen weiteren Nutzer. `tests/test-selection.geladen.test.ts` erwartet jetzt die neue Datei als Schlupf-Test von se-plan.md.
- Zielbild 4 (FAQ `cr-dateigrenze-zahl`, `cr-dateigrenze-ausnahme`) gehört dem aise-bok-Chat; offen.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
