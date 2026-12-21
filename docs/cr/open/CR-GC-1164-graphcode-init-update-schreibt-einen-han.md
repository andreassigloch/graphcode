# CR-GC-1164: graphcode init/update schreibt einen handgesetzten Host-Befehl in opencode.json und .mcp.json auf node_modules/@sigloch/graphcode/dist/cli.js um (Umgebungsschalter bleiben erhalten, der Befehl nicht). Gemessen 2026-10-01: Test-Repo agentdiary-local stand auf dem Dev-Build (absoluter Pfad), nach init lief der Vergleichslauf local-2 unbemerkt auf Registry-0.27.0 — CR-GC-721..723 waren nicht aktiv. Beleg: owner.lock codeRoot. Erwartung: ein vom Scaffold abweichender Befehl ueberlebt wie die Umgebungsschalter, oder init meldet die Ersetzung sichtbar

**Erstellt:** 2026-12-21
**Item:** bok/items/ITEM-2026-691.json

---

## Befund

Fundstelle am Code geprüft 2026-12-21 (graphcode `faf28303`, Bug-Urteil am Code):
- `src/surface/scaffold-templates.ts:400-402` (`.mcp.json`) und `:437` (`opencode.json`) setzen den Host-Befehl immer auf
  `node <HOST_ENTRY> mcp`; nur die Umgebungsschalter überleben (`keptEnv`, `:373`).
- Das ist Absicht: `:368-370` „`command`/`args` stay canonical: the launch line is ours, the environment is the repo's.“
- Gemeldet wird es nicht: `src/surface/artifact-io.ts:27-28` trägt die Datei nur als `updated` ein. Ein von Hand gesetzter
  Befehl (gemessen 2026-10-01: Dev-Build mit absolutem Pfad in agentdiary-local) verschwindet still, der nächste Lauf fuhr
  unbemerkt auf dem Registry-Stand.

## Ziel

Die Startzeile bleibt kanonisch. Ersetzt `init` oder `update` einen abweichenden Host-Befehl, nennt der Bericht Datei, alten und
neuen Befehl in einer eigenen Zeile, damit der Nutzer ihn wiederherstellen kann.

## Umfang

1. `src/surface/scaffold-templates.ts:395-445`: alten Befehl lesen und bei Abweichung im Ergebnis vermerken.
2. `src/surface/artifact-io.ts`: Feld für ersetzte Befehle in `InstallResult`.
3. `src/surface/init-verb.ts:76` (`formatInit`): die Zeile ausgeben.
4. `tests/init-verb.test.ts`: neuer Fall (Abnahme).

## Abnahme

- `tests/init-verb.test.ts`, „CR-GC-1164 — ein ersetzter Host-Befehl wird gemeldet“: `.mcp.json` mit
  `command: "node", args: ["/abs/dev/graphcode/dist/cli.js", "mcp"]`, dann `executeInit`. Erwartet: der Text von `formatInit` nennt
  `.mcp.json`, den alten und den neuen Befehl. **Vor dem Bau rot**: heute steht nur `updated`.
- Gegenfall: kanonischer Befehl → keine Zeile.
- `npm test` grün (Vorbestand nach FAQ `roter-test-vorbestand`).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Arbeitsvorbereitung 2026-12-21, Urteil zum Item: „so gewollt, aber melden“, nicht verwerfen. Die kanonische Startzeile ist festgehaltene Absicht (`scaffold-templates.ts:368-370`); der Schaden im Item entstand, weil das Ersetzen unsichtbar war. Das Item nennt das Melden selbst als eine der beiden Erwartungen.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
