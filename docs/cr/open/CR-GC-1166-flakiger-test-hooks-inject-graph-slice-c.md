# CR-GC-1166: Flakiger Test hooks.inject-graph-slice (c2): EPIPE beim Schreiben an einen Hook, der ohne Lesen endet; blockt pre-commit sporadisch

**Erstellt:** 2026-12-21
**Item:** bok/items/ITEM-2026-866.json

---

## Befund

Fundstelle am Code geprüft 2026-12-21 (graphcode `dce11f30`, Bug-Urteil am Code):
- `.claude/hooks/inject-graph-slice.sh:22` endet bei ausgeschaltetem Schalter mit `exit 0`, bevor er stdin liest (auch `:23-24`,
  wenn `jq` oder `curl` fehlen).
- `tests/hooks.inject-graph-slice.test.ts:54` schreibt die Eingabe mit `child.stdin.end(...)` ohne Handler für `error`. Ist der
  Hook schon beendet, wirft der Schreibvorgang `EPIPE`, und der Test stürzt ab. Fall c2 (`:217-224`) fährt genau diesen Weg; ob
  er rot wird, hängt am Zeitpunkt. Das blockt den pre-commit sporadisch.

## Ziel

Der Hook liest stdin, bevor er aus irgendeinem Grund früh endet, wie es das Protokoll von `UserPromptSubmit` vorsieht. Der Test
behandelt `error` an stdin, damit ein früh endender Hook als Befund im Ergebnis steht, nicht als Absturz.

## Umfang

1. `.claude/hooks/inject-graph-slice.sh:20-25`: stdin lesen vor den frühen Ausgängen.
2. `tests/hooks.inject-graph-slice.test.ts:44-56`: `child.stdin.on('error', …)`; neuer Fall (Abnahme).

Der Hook liegt nur im Repo (`.claude/settings.json`), das Paket liefert ihn nicht aus.

## Abnahme

- `tests/hooks.inject-graph-slice.test.ts`, „CR-GC-1166 — ein großer Prompt bei ausgeschaltetem Schalter“: Prompt von 1 MB (größer
  als der Pipe-Puffer), `GRAPHCODE_HOOK_INJECT=0`. Erwartet: Status 0, leere Ausgabe, kein Absturz. **Vor dem Bau rot, jedes Mal**:
  der Hook endet vor dem Lesen, das Schreiben trifft `EPIPE` ohne Handler.
- Fall c2 zehnmal hintereinander grün.
- `npm test` grün (Vorbestand nach FAQ `roter-test-vorbestand`).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
