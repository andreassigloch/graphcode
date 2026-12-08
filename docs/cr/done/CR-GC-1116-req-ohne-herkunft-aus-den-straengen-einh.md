# CR-GC-1116: REQ ohne Herkunft aus den Straengen einhaengen

**Erstellt:** 2026-12-08
CR-GC-1115

---

**Bezug:** CR-GC-1115 (REQ ohne Herkunft einhängen). Dieselbe Regel für die REQ, die parallel in anderen Strängen entstanden sind (vor allem CR-GC-1067 und CR-GC-1113).

## Befund

Nach dem Zusammenführen der Stränge zeigt `docs/views/rtm.md` 20 REQ unter „ohne Herkunft“: keine hat einen Elternteil per `compose`.

## Zielbild

Nur Modell. Jede der 20 REQ bekommt per `compose` den Elternteil, den sie inhaltlich verfeinert: meist eine REQ, SYS oder UC nur, wenn sie ein Bedürfnis beschreibt. Jede Zuordnung ist im Trockenlauf gegen RD-02 geprüft.

## Akzeptanz

- Die RTM zeigt unter „ohne Herkunft“ 0 REQ (vorher 20).
- `rules_get_violations` ohne Fehler.
- Volle Suite grün bis auf `tests/distribution.test.ts` (contracts noch nicht veröffentlicht).

## Umfang

`docs/graph/graphcode.graph.json` (Modell), dieser CR-Text.

---

## Entscheidungen

keine

## Im Bau entschieden

1. **Alle 20 beschreiben eine Lösung oder eine Prüfregel**, keine ein Bedürfnis des Systems als Ganzes. Jede hängt deshalb unter einer REQ, keine unter SYS oder UC (Regel aus CR-GC-1115).
2. **Eltern ohne eigenen FUNC-Erfüller.** Gewählt wurde nur aus REQ ohne direkten Erfüller oder aus Eltern, die CR-GC-1115 schon nutzt. Der Trockenlauf meldete keinen RD-02 und keinen anderen Befund; die Stufe „Anforderung“ verlor einen Befund (8 → 7).
3. **Unter Risiko-REQ:** `REQ-se-plan-dateigrenze-und-r21` und `REQ-werkzeugbeschreibung-echte-parameter` hängen wie die sieben Autoren-Anleitungen aus CR-GC-1115 unter `REQ-risk-skill-instructs-rejected-move`: Beide legen fest, was Skill-Text oder Werkzeugbeschreibung dem Agenten sagt, damit er keinen Zug anweist, den Gate oder Schema ablehnt.

Zuordnung (Elternteil ← Kinder):

| Elternteil | Kinder | Grund am Text |
|---|---|---|
| `REQ-messstand-nachvollziehbar` | `abgenommene-befunde-getrennt` | offene und abgenommene Befunde getrennt zählen macht den Messstand nachvollziehbar |
| `REQ-frame-binding` | `aufrufkanten-liefern`, `dateiliste-je-zug` | Aufrufkanten prüfen Fluss gegen Code; die Dateiliste je Zug zeigt, welcher Code der Struktur folgen muss |
| `REQ-interface-change-escalation` | `commit-check-vertragshash` | eine Vertragsdatei ändert sich nur mit CR |
| `REQ-code-quality` | `ein-leser-je-eingang` | Geschwister von `REQ-ein-schreibweg`: ein Leser je Eingang wie ein Schreibweg je Store |
| `REQ-skill-reads-only` | `fmea-liest-modustabelle` | se-fmea liest die Tabelle aus dem Werkzeug und rechnet nicht selbst |
| `REQ-steering-from-metrics` | `generation-task-mode`, `kanal-rang-an-einer-stelle`, `steer-local-optimum` | Fokus, Rangfolge und Ende der Generierung folgen aus der Messung |
| `REQ-element-contract-finding` | `kinds-als-liste` | `kinds` bleibt beim Schreiben im Element-Vertrag |
| `REQ-versioned-broadcast` | `live-feed-gleich-export` | der Live-Feed ist der versionierte Diff-Broadcast |
| `REQ-risk-skill-instructs-rejected-move` | `se-plan-dateigrenze-und-r21`, `werkzeugbeschreibung-echte-parameter` | siehe Punkt 3 |
| `REQ-open-point-asked` | `skill-automaten-abfragen` | se-conops fragt den Automaten ab, statt Werte zu erfinden |
| `REQ-umbau-haelt-vorhersage` | `suggest-reproduzierbar`, `suggest-vorschlag-gate-fest` | eine Vorhersage hält nur, wenn der Vorschlag reproduzierbar und am Gate anwendbar ist |
| `REQ-test-runnable-binding` | `testdateien-liefern` | jede Testdatei gehört einem TEST (RC-14) |
| `REQ-audit-trail` | `trajectory-ausloeser-gestempelt` | der Auslöser je Trajektorie-Eintrag ist Teil der Historie |
| `REQ-repo-install` | `uid-schreibweise-in-startanweisungen`, `vorspann-ein-ort-je-frage` | beide prüfen die Startanweisungen, die `init` schreibt |

Ergebnis: Die RTM zeigt unter „ohne Herkunft“ 0 REQ (vorher 20); `rules_get_violations` meldet 0 Fehler.

---

## Umfang laut `graph_impact`

Kein Element gelöscht, kein Knoten neu. 20 `compose`-Kanten neu und 20 `relation`-Kanten des CR auf die 20 REQ. Dateien: `docs/graph/graphcode.graph.json`, dieser CR-Text.
