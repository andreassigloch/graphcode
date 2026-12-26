# CR-GC-1192: Kontextgrenze 200 k statt 150 k: Hook warn-context-size (CR-GC-1139, .claude/settings.json), REQ-sitzung-einstieg und GRAPHCODE.md auf einen Wert — Entscheidung des Autors 25.12.

**Erstellt:** 2026-12-25
**Item:** bok/items/ITEM-2026-2090.json

---

Befund: `warn-context-size.sh` (CR-GC-1139) warnt ab 150000 Token und sagt dem Agenten „start a new session“. Der Koordinator hält
deshalb an, schreibt eine Übergabe, und der Autor macht von Hand /clear und fügt den Folgeprompt ein: 13 Sitzungen und 9 Übergaben
am 23. bis 26.12. für einen Auftrag. `REQ-sitzung-einstieg` und `GRAPHCODE.md` nennen „rund 150 k“. Die Verdichtung von Claude Code griff in
diesen Sitzungen nicht: Sie endeten vorher (höchstens 208 k), `autoCompactWindow` stand auf 1000000.

Messung 26.12. (339 Protokolle, 155 Verdichtungen): Eine Verdichtung und ein Neustart kosten an Tokens fast gleich viel, je etwa 200 k
Input-Äquivalent. Das Kostenminimum liegt bei 160 bis 185 k, zwischen 150 und 200 k ändern sich die Kosten um höchstens 5 %, ab 250 k
steigen sie deutlich. 55 % der Aufrufe liefen über 180 k.

Zielbild (Entscheidungen des Autors 25.12. und 26.12.):
1. Die Grenze ist 200000 Token und steht genau einmal, unabhängig vom Werkzeug, in der Konfiguration von graphcode
   (nicht in einer Datei von Claude Code oder opencode).
2. An der Grenze hält die Sitzung nicht an. Die Meldung an den Agenten lautet: laufenden CR schließen, Laufzettel nachtragen, weiterarbeiten.
   Kein Wort von neuer Sitzung. Die Verdichtung macht das Werkzeug.
3. Die Einstellung des Werkzeugs wird aus diesem einen Wert erzeugt, nicht von Hand gepflegt: bei Claude Code `autoCompactWindow`,
   bei opencode dessen Gegenstück. Erzeugt wird sie dort, wo graphcode die Hooks ausliefert (Scaffold bzw. `graphcode upgrade`).
   Ein Werkzeug ohne solche Einstellung meldet das in einem Satz.
4. `REQ-sitzung-einstieg` und die Vorlage von `GRAPHCODE.md` folgen dem: 200 k, verdichten statt neu starten.
5. Ausrollen an die Konsumenten mit dem nächsten Release (nur bei Bedarf, kein eigener Zug).

Übergang: Am 26.12. ist in `~/.claude/settings.json` für claude-opus-5-5 `autoCompactWindow` 200000 von Hand gesetzt.
Diesen Eintrag übernimmt Punkt 3.

Offen für den Bau: Ob Claude Code `autoCompactWindow` auch in der `.claude/settings.json` eines Projekts liest, ist nicht geprüft.
Wenn nicht, schreibt Punkt 3 in die Nutzer-Einstellungen oder meldet das.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Was tut eine Sitzung an der Kontextgrenze? | CR schließen, Laufzettel nachtragen, weiterarbeiten; das Werkzeug verdichtet. Kein Neustart. | Verdichtung und Neustart kosten gleich viel, der Neustart braucht den Autor (Messung 26.12.). |
| Wo steht die Kontextgrenze? | Einmal: `contextLimitTokens` in `graphcode.config.jsonc`, Startwert 200000 im Kern. Einstellungen der Werkzeuge werden daraus erzeugt. | Eine Quelle je Information, unabhängig vom Werkzeug. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Werteklasse von `contextLimitTokens`: Start-Konfiguration mit Startwert (`DEFAULT_CONFIG`, wie `focusThreshold`), kein Pflichtfeld; die 200000 steht in `src/kernel/config.ts` genau einmal. Einschränkung am Zod-Feld (ganze Zahl, mindestens 100000).
- `remove` löscht `autoCompactWindow` nur, wenn es dem Hook-Argument gleicht (also von uns erzeugt ist); ein anderer eigener Wert des Repos bleibt.
- `init`/`upgrade` überschreiben ein vorhandenes `autoCompactWindow` des Repos mit dem erzeugten Wert (erzeugt, nicht von Hand gepflegt).
- `update` trägt fehlende Pflichtfelder der Config jetzt vor dem Schreiben der Artefakte nach, weil die Kontextgrenze die Config über `loadGraphcodeConfig` lädt und das an einer unvollständigen Config scheitern würde.
- Der opencode-Satz steht einmal (`OPENCODE_CONTEXT_NOTE`) und erscheint in `graphcode init` (Ausgabe) und als Schritt von `graphcode upgrade`; `graphcode upgrade --refresh-only`/`update` allein geben ihn nicht aus.
- `guardrailsContent(contextLimit)` nimmt den Wert der Config; ohne Argument gilt der Startwert. Im Arbeitsordner liegt kein GRAPHCODE.md, die Vorlage ist die Quelle.
- Koordinator: Der oberste Schlüssel `autoCompactWindow` in der Projektdatei gilt und schlägt `modelSettings` der Nutzerdatei (Doku und Programm 2.1.332). Der Eintrag von Hand in `~/.claude/settings.json` ist damit für Repos mit graphcode überflüssig; er bleibt, bis der Autor ihn entfernt.
- Koordinator: Claude Code verdichtet etwas unter dem Wert (Fenster minus Puffer). Die Meldung des Hooks kommt deshalb meist nur, wenn die Verdichtung aus ist. Der Laufzettel darf nicht an ihr hängen: Er wird nach jedem CR nachgetragen.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
