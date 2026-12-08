# CR-GC-1075: Review Frischinstallation 0.42.1: se:generate auf leerem Repo, vier Befunde

**Typ:** Review (Laufbeweis Kundensicht)
**Erstellt:** 2026-12-03
**Status:** offen — Review ohne Code; die Befunde B1 bis B4 stehen als Items in bok (Folge-Items unten)

---

## Frage

Kommt ein Fremder mit der veröffentlichten Version und dem README allein zu einem Modell? Die CI belegt Build, Test und
Fremdinstallation des gepackten Tarballs bis `init` (`tests/distribution.test.ts`). Nicht belegt war der Weg danach: die
Fassung aus dem Registry, ein Agent-Host, die Skills und ein erstes Modell.

## Aufbau

- Saubere Linux-Umgebung (Cloud-Sandbox), Node 22, Claude Code 2.1.335. Kein Mac, keine Geschwister-Checkouts, kein `.graphcode/`.
- Leeres Repo: `git init`, `npm init -y`, `.graphcode/` in `.gitignore`.
- `npx -y @sigloch/graphcode@0.42.1 init` aus dem Registry, sonst nur Schritte aus dem README.
- Claude Code headless (`claude -p`) mit `--mcp-config .mcp.json`, freigegeben: `mcp__graphcode__*`, Read, Glob, Grep,
  `npx @sigloch/graphcode *`. Nicht freigegeben: `npx cr` (Versäumnis des Aufbaus, siehe B1).
- Auftrag: README-Satz „Read GRAPHCODE.md, then start se:generate“ mit der Absicht: *„Ein Kommandozeilen-Werkzeug, das einem
  Hausbesitzer aus einer CSV-Datei der Wärmepumpe den Stromverbrauch je Tag summiert und Tage mit auffällig hohem Verbrauch
  meldet.“* Ohne Rückfragen, Annahmen nennen, am Ende `graph_readiness` und `graph_export`.

## Ergebnis

**Ja, ein Modell entsteht.**

- `init`: 25 s, 66 Dateien, Host Claude Code erkannt.
- Modell `docs/graph/frisch.graph.json`: 89 Knoten, 164 Kanten. 13 Ansichten in `docs/views/`.
- Inhalt: 1 SYS, 1 ACTOR, 3 UC je mit FCHAIN, 9 FUNC, 15 FLOW (alle `sync`), 10 SCHEMA (gebunden an geplante Zod-Exporte in
  `src/vertraege.ts`), 3 MOD, 26 REQ (12 fachlich, 4 ConOps, 1 Stack, 3 Annahmen-Review, 3 FMEA-Risiken, 3 Gegenmaßnahmen),
  22 TEST, 4 CR-Knoten (ConOps, Trade Study Modulschnitt, Annahmen-Review, FMEA).
- Readiness: SRR, PDR, CDR, TRR erreicht, „Bau“ nicht. 0 Fehler, Steuerwert 0, 7 von 7 Themen der Intention abgedeckt.
- 51 offene Funde, alle Warnung oder Info: R-19 ×20, R-20 ×9, RC-03 ×9 (kein Code vorhanden, erwartbar), FM-03 ×3 und AF-05 ×1
  (abgenommen), RD-05 ×2, CR-01 ×3, MS-03 ×4.

## Befunde

### B1 — Ohne `cr` kein Bauplan (Onboarding)

Der Lauf durfte `npx cr` nicht ausführen. Folge: keine CR-Dateien unter `docs/cr/`, die vier CR-Knoten ohne Status (laut Skill
setzt ihn nur `cr close`), `se-plan` nicht ausführbar, AF-05 abgenommen statt erfüllt. `cr` liegt im Paket
(`node_modules/.bin/cr`). Ursache hier ist der Aufbau, der Befund trotzdem: Der Weg zum Bau hängt an einem zweiten Werkzeug, das
weder das README noch die Ausgabe von `init` nennt. Ein Fremdnutzer erfährt erst im Lauf, dass er es freigeben muss.

**Vorschlag:** `init` trägt `npx cr` in die Freigaben des Hosts ein (`.claude/settings.json`) oder nennt ihn in den Next Steps.
Das README erklärt in einem Satz, was ein CR ist und dass er dem PR vorausgeht (Brücke zur Welt der PR-Teams, eigener CR).

### B2 — RD-05 widerspricht der Trade Study

Die Trade Study wählte drei Module (Steuerwert 0,50 gegen 1,50 für zwei Module). RD-05 meldet danach an Einlesen und Auswertung
„zu klein“ und verlangt die Zusammenlegung, also die verworfene Variante. Der Agent konnte den Fund nur zurückstellen.

**Vorschlag:** RD-05 schweigt an Modulen, deren Schnitt ein geschlossener Trade-CR mit `relation`-Kante entschieden hat, oder
der Fund verweist auf diesen CR statt auf Zusammenlegen. Gegenprobe: dieser Lauf.

### B3 — Vorlage der Einstiegsfunktionen zu starr

Die Vorlage gibt je Use Case eine eigene Einstiegsfunktion fest vor. Bei einem CLI mit Unterbefehlen passt das nur durch
Umdeutung: drei Unterbefehle, drei Leseaufträge auf einen gemeinsamen Vertrag. Der Agent musste dafür von der Vorlage abweichen.
Dazu: Der Hinweis „nur bestehende Elemente verwenden“ beim Schritt „Anforderung ohne Erfüller“ war nicht befolgbar; der Agent
legte 6 FUNC und alle FLOW in einem Zug an.

**Vorschlag:** Vorlage erlaubt einen gemeinsamen Einstieg mit Unterbefehl je UC. Hinweis „nur bestehende Elemente“ gilt nur,
wenn passende Elemente existieren, sonst nennt er den Zug zum Anlegen.

### B4 — se:generate endet nie auf „fertig“ ohne Code

Die Bindungsfunde (R-19, R-20, RC-03) bietet die Maschine in Dreiergruppen immer wieder an; lösbar sind sie erst mit Code. Die
Phase `handoff` wird nicht erreicht, der Lauf bricht nur ab. Ein Fremdnutzer sieht „nicht fertig“, obwohl die Spezifikation
vollständig ist.

**Vorschlag:** Bindungsfunde vor dem ersten Code zählen nicht gegen den Handoff von `se:generate`. Der Generator endet mit
`handoff` und nennt `se-cdr` → `se-plan` → `se-bau` als nächste Schritte. Gegenprobe: derselbe Auftrag endet auf `handoff`.

### Nebenbefund

`init` meldet „Add `.graphcode/` to .gitignore“, obwohl der Eintrag schon steht. Kosmetisch: prüfen und nur bei Fehlen melden.
Dieser CR baut ihn nicht.

## Was der Lauf nicht prüft

macOS und Windows, OpenCode als Host, ein Lauf mit Rückfragen an einen Menschen, `se-bau` bis zu lauffähigem Code, den Weg
eines Teams mit PRs.

## Folge-Items

Je Befund B2, B3, B4 ein Item (Lane code). B1 als Item (Lane docs/scaffold). Der Nebenbefund nur bei Gelegenheit.

Angelegt 2026-12-03: B1 ITEM-2026-1860 · B2 ITEM-2026-1861 (sigloch-modules, graphcode) · B3 ITEM-2026-1862 · B4 ITEM-2026-1863.

---

## Im Bau entschieden

Der CR ist ein Review ohne Code. Er schließt mit dem Bericht und den vier Items; er ändert weder Code noch Modell außer dem
Status seines eigenen Knotens.

## Umfang laut `graph_impact`

Kein Schnitt: Der CR ändert und löscht kein Element des Modells. Sein Knoten trägt zwei `relation`-Kanten auf die Module
der Befunde: `MOD-agent-surface` (Skills, B3, B4) und `MOD-surface` (`init`, B1).

---

## Entscheidungen

keine
