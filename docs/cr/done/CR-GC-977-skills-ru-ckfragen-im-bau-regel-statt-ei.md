# CR-GC-977: Skills: Rückfragen im Bau — Regel statt Einzelfall, Entscheidungen durchsuchen, Stoppen nach Rang (se-cdr, se-bau)

**Typ:** aus Item ITEM-2026-1526 (finding)
**Erstellt:** 2026-11-21
**Item:** bok/items/ITEM-2026-1526.json (Lane: code)

---

Quelle: immo-infra CR-INF-198 (Auswertung von 47 Rückfragen im Bau 2026-11-10 bis 11-21). Vom Autor am 2026-11-21 freigegeben. Größe: Die vier Skills haben zusammen 33,6 KB (se-plan 11,4, se-bau 8,9, se-conops 7,2, se-cdr 6,1). Bedingung: Die Summe wächst durch diesen Auftrag nicht; neuer Text ersetzt oder kürzt bestehenden.

1. se-cdr §5: Fragen nach Art bündeln; bei zwei Fragen derselben Art die Regel erfragen, nicht den Einzelfall. Beleg: sechs Einzelfragen zu Schlüsseln, dann am 2026-11-19 eine Regel für alle Läufe.
2. se-bau, Koordinator: Vor jeder Rückfrage an den Auftraggeber die Abschnitte „Entscheidungen“ der CRs des Repos durchsuchen. Beleg: eine Frage wurde am 18.11. und 21.11. gestellt; bei CR-INF-174 hielten zwei Sitzungen Verschiedenes fest.
3. se-bau, Umsetzer Punkt 5 (ändert die Regel „stoppe und melde, nimm nichts an“; Entscheidung des Autors 2026-11-21): Der Rang aus se-cdr entscheidet. Ändert die Antwort das Verhalten (behaviour), stoppt der Agent. Sonst (detail) baut er mit der engeren Annahme weiter und nennt sie im Abschlussbericht.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Was tut der Umsetzer bei einer Lücke der Spezifikation? | Der Rang aus se-cdr entscheidet: Bei `behaviour` stoppt er und meldet; bei `detail` baut er mit der engeren Annahme weiter und nennt sie im Abschlussbericht. | Entscheidung des Autors 2026-11-21; ändert die Regel „stoppe und melde, nimm nichts an“ in se-bau, Umsetzer Punkt 5. |
| Wo sucht der Koordinator vor einer Rückfrage? | In den Abschnitten „Entscheidungen“ der CRs unter `docs/cr/open/` und `docs/cr/done/`; steht die Antwort dort, gilt sie. | Dieselbe Frage wurde am 18.11. und 21.11. gestellt (immo-infra). |
| Wie fragt se-cdr bei mehreren Fragen derselben Art? | Es bündelt nach Art und erfragt bei zwei Fragen derselben Art die Regel für alle Fälle. | Sechs Einzelfragen zu Schlüsseln, dann eine Regel für alle Läufe (immo-infra). |

---

## Im Bau entschieden

- Der Koordinator-Punkt 6 (Prüfung des Abschlussberichts) folgt der neuen Regel: Nur eine Annahme zu einem `behaviour`-Wert geht an se-cdr zurück; eine `detail`-Annahme trägt der Koordinator in „Im Bau entschieden“ ein. Ohne diese Angleichung widerspräche Punkt 6 dem geänderten Punkt 5.
- Größe: Die Summe der vier Skills sank von 42.488 auf 42.312 Byte; neuer Text ersetzt Beispiele und Messzahlen ohne Regelwirkung.
- Der Skillkopf von se-bau steht auf Version 18, der von se-cdr auf Version 4.
- Die Regel „Rang entscheidet“ steht im Test `tests/skill-bau-stopp-nach-rang.test.ts` (neu), die Suche in `tests/skill-bau-entscheidungen.test.ts`, die Bündelung in `tests/skill-cdr-regel-statt-einzelfall.test.ts`. Alle drei sah ich rot (8 von 8 Fällen), als ich die Skill-Dateien auf den Stand vor dem Strang zurücksetzte.
- Modell (Koordinator, nachgetragen):
  - `REQ-bau-nimmt-nichts-an` trägt die neue Regel (Verhalten stoppt, Detail baut mit der engeren Annahme weiter und nennt sie) und die Suche in den Entscheidungen.
  - Sein Name lautet jetzt „Bau stoppt nach Rang“. Die uid bleibt, weil vorhandene uids bleiben; `graph_impact` zeigt nur drei Kanten (satisfy, compose, verify), die der Name nicht berührt.
  - `TEST-skill-bau-entscheidungen` und `TEST-skill-bau-stopp-nach-rang` verifizieren diese REQ.
  - `TEST-skill-cdr-regel-statt-einzelfall` verifiziert `REQ-cdr-fragen-vor-dem-bau`, deren Beschreibung die Bündelung nennt.
  - `FUNC-se-bau` ist beschrieben wie die Regel.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `dispatch prepare` — graphVersion 1385, Tiefe 1, Wurzeln: `FUNC-se-cdr`, `FUNC-se-bau`._

Reichweite: 4 Elemente (FLOW 1, FUNC 3); Blackbox-Rand 2, nicht geoeffnet.

Dateien (realRef, 2):
- .claude/commands/se-bau.md
- .claude/commands/se-cdr.md

Tests (`graph_tests`, 2):
- tests/skill-bau.test.ts
- tests/skill-cdr.test.ts

- Reichweite im Bau unverändert gegenüber dem Schnitt: `.claude/commands/se-bau.md` und `.claude/commands/se-cdr.md`; dazu die Tests `tests/skill-bau.test.ts` (Version 18) und `tests/skill-cdr.test.ts` (Version 4).
- Es gab keinen Löschzug, daher kein `graph_impact` vor dem Löschen.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
