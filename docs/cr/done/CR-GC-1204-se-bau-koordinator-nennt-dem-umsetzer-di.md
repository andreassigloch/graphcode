# CR-GC-1204: se-bau: Koordinator nennt dem Umsetzer die passenden Einträge der Wissensdatei im Auftrag

**Erstellt:** 2026-12-28
Freigabe des Autors, Sitzung 28.12.2026; Folge von CR-GC-1203

---

## Befund

Seit CR-GC-1203 lädt die Wissensdatei (FAQ-Index) nur in der Hauptsitzung. Ein Umsetzer kennt die entschiedenen Fragen nicht mehr von selbst. `se-bau` (Version 25) sagt dem Koordinator nicht, dass er sie in den Auftrag schreibt.

## Ziel

- Koordinator Punkt 2 von `se-bau` verlangt: Der Auftrag nennt die Einträge der Wissensdatei, die zum CR passen, je mit vollem Pfad; der Umsetzer liest von jedem die ersten 20 Zeilen.

## Umfang

- `.claude/commands/se-bau.md`, Version 26.
- Testfall in `tests/skill-bau-lauf-vor-uebergabe.test.ts`, zuerst rot; die Versionsprüfung dort mitziehen.

## Abnahme

- Testfall gegen Version 25 rot, gegen 26 grün. `npm run verify:code` grün.

## Nicht in diesem CR

- **Rolle Umsetzer:** unverändert; der Auftrag trägt die Namen.
- **`aise strang bau`** (Auftragstext in bok): eigener Schritt, falls der Hintergrund-Chat Unteragenten startet.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wie erfährt ein Umsetzer von entschiedenen Fragen, wenn die Wissensdatei nur in der Hauptsitzung lädt? | Der Koordinator nennt die passenden Einträge im Auftrag, je mit vollem Pfad. | Der Koordinator hat den Index im Kontext und kennt den CR; der Agent bekommt nur, was er braucht (CR-GC-1203). |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Testfall in der bestehenden Datei** `tests/skill-bau-lauf-vor-uebergabe.test.ts` statt einer neuen: dieselbe Skill-Konformanz von se-bau, kein neuer TEST-Knoten nötig.
- **Rotprobe:** 2 von 5 rot gegen Version 25, danach grün.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
