# CR-GC-1203: Wissensdatei nur in der Hauptsitzung laden, nicht je Subagent

**Erstellt:** 2026-12-28
Entscheidung des Autors, Sitzung 28.12.2026

---

## Befund

Die Wissensdatei (in der aise-Familie der FAQ-Index) wird bei jedem Start eines Subagenten erneut in dessen Kontext gelegt: `src/surface/wissensdatei.ts:25` registriert den Hook `inject-knowledge.sh` für `SessionStart` und `SubagentStart` (CR-GC-935). Gemessen am 28.12.2026 (bok `docs/konzept/claude-md-schlank-vorbereitung-2026-12-28.md`): der Index hat 261 Zeilen, etwa 2.800 Token je Subagent, und stellt 90 % des Dauerkontexts.

Der Autor hat am 28.12.2026 entschieden: Der Index lädt nur in der Hauptsitzung, nicht in Subagenten.

## Ziel

- `graphcode init` und `update` registrieren den Wissens-Hook nur noch für `SessionStart`.
- `update` nimmt einen früher gesetzten Eintrag unter `SubagentStart` heraus; fremde Einträge dort bleiben.
- `remove` und ein entfernter Schlüssel `knowledgeFile` räumen weiter beide Ereignisse auf.

## Umfang

- `src/surface/wissensdatei.ts`: die Liste der Ereignisse teilen in „schreiben“ (`SessionStart`) und „aufräumen“ (beide).
- `tests/knowledge-binding.test.ts` mitziehen, neuer Fall für das Aufräumen des Alt-Eintrags, zuerst rot.
- `.claude/settings.json` des Repos graphcode: Eintrag unter `SubagentStart` fällt weg.
- Der Hook `inject-knowledge.sh` bleibt unverändert.

## Abnahme

- Neuer Testfall gegen den alten Stand rot, danach grün. `npm run verify:code` grün, Modell ohne neuen Fehler.

## Nicht in diesem CR

- **OpenCode** (`instructions` in `opencode.json`): unverändert, dort gibt es die Trennung nicht.
- **Inhalt und Größe des Index**: eigene Diskussion (Potenzial 2).
- **Die anderen Repos**: bekommen die Änderung mit dem nächsten Zug über `update`.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Lädt die Wissensdatei je Subagent? | Nein, nur in der Hauptsitzung (`SessionStart`). Was ein Subagent daraus braucht, nennt ihm der Auftrag. | Entscheidung des Autors, 28.12.2026: etwa 2.800 Token je Subagent, 90 % des Dauerkontexts. Hebt den Teil „SubagentStart“ aus CR-GC-935 auf. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Zwei Listen statt einer:** `KNOWLEDGE_EVENTS` (schreiben: `SessionStart`) und `KNOWLEDGE_EVENTS_CLEANED` (aufräumen: beide). Grund: `update` muss den Alt-Eintrag in jedem Repo entfernen, ohne ihn neu zu setzen.
- **Der Hook `inject-knowledge.sh` bleibt unverändert** und nimmt weiter jedes Ereignis an. Grund: Er ist nur noch unter `SessionStart` registriert; ein Verbot im Script wäre ein zweiter Ort derselben Regel.
- **Kein Schnitt aus dem Modell:** Der Umfang ist eine Konstante und ihr Test; `graph_impact` nicht gefahren.
- **Rotprobe:** neuer Fall und der geänderte Init-Fall gegen den alten Stand rot (2 von 18), danach 18 von 18 grün.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
