# CR-GC-978: se-plan: Meilenstein je Use Case, darin Blätter aufwärts (ändert CR-GC-892)

**Typ:** aus Item ITEM-2026-1527 (idea)
**Erstellt:** 2026-11-21
**Item:** bok/items/ITEM-2026-1527.json (Lane: code)

---

Quelle: immo-infra CR-INF-198 (Auswertung von 47 Rückfragen im Bau 2026-11-10 bis 11-21). Vom Autor am 2026-11-21 freigegeben. Größe: Die vier Skills haben zusammen 33,6 KB (se-plan 11,4, se-bau 8,9, se-conops 7,2, se-cdr 6,1). Bedingung: Die Summe wächst durch diesen Auftrag nicht; neuer Text ersetzt oder kürzt bestehenden.

se-plan §4 (ändert CR-GC-892; Entscheidung des Autors 2026-11-21): Ein Meilenstein je Use Case statt je Integrationsebene. Innerhalb des Use Case bleibt die Reihenfolge von den Blättern aufwärts, damit kein Modul vor seinen Blattfunktionen steht. Stufe 0 (Umgebung, Zugänge) und die Umschaltung bleiben eigene Meilensteine. Beleg: Beim Bau nach Ebenen lief ein Use Case erst am Ende ganz durch; auf 70 geplante CRs kamen in 15 Tagen 80 ungeplante.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wie schneidet se-plan die Meilensteine? | Ein Meilenstein je Use Case; darin bleibt die Reihenfolge von den Blättern aufwärts (Blattfunktionen, Ketten, Module, System, Systemtest des Use Case). Umgebung (Stufe 0) und Umschaltung bleiben eigene Meilensteine. | Entscheidung des Autors 2026-11-21; ändert CR-GC-892 (Meilenstein je Integrationsebene). Beim Bau nach Ebenen lief ein Use Case erst am Ende durch; auf 70 geplante CRs kamen in 15 Tagen 80 ungeplante. |

---

## Im Bau entschieden

- Ein Element, das mehrere Use Cases brauchen, liegt im Meilenstein des ersten Use Case, der es braucht; die späteren hängen davon ab. Der CR sagt dazu nichts; ohne diese Regel stünde dasselbe Blatt in zwei Meilensteinen.
- Eine SYS-Anforderung, die kein Use Case braucht, bildet mit der Abnahme gegen die obersten Anforderungen den Meilenstein „System“ vor der Umschaltung.
- Der Systemtest je Use Case (§3) schließt den Meilenstein seines Use Case.
- Der Satz in Zeile 9 („Milestones are the integration levels“) lautet jetzt: Meilensteine sind die Use Cases, darin die Integrationsebenen. Die Prüfung „kein CR unter den Kindern seines Trägers“ bleibt unverändert.
- Der Test `tests/skill-zugangsliste.test.ts` schnitt Stufe 0 bis zur Zeile „1. **Leaf functions**“; er endet jetzt an „1. **One milestone per use case.**“. `tests/se-plan.groups.test.ts` prüft „**Leaf functions** of the use case“ statt der Zeile „1. **Leaf functions**“.
- Neuer Test `tests/skill-plan-meilenstein-je-uc.test.ts`; ich sah ihn rot (5 von 5 Fällen), als ich se-plan.md auf den Stand vor dem Strang zurücksetzte.
- se-plan.md steht auf Version 18. Dieselbe Version trägt den Satz aus CR-GC-976 („Read the access list of `se-conops` anew at every cut“, §2).
- Modell (Koordinator, nachgetragen):
  - Neue `REQ-plan-meilenstein-je-use-case` (Erfüller `FUNC-se-plan`, unter `REQ-code-quality` wie `REQ-plan-gruppen`).
  - `TEST-skill-plan-meilenstein-je-uc` verifiziert sie, und der CR trägt eine `relation`-Kante auf sie.
  - Die Beschreibung von `FUNC-se-plan` nennt den Meilenstein je Use Case.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `dispatch prepare` — graphVersion 1386, Tiefe 1, Wurzeln: `FUNC-se-plan`._

Reichweite: 3 Elemente (FLOW 1, FUNC 2); Blackbox-Rand 2, nicht geoeffnet.

Dateien (realRef, 1):
- .claude/commands/se-plan.md

Tests (`graph_tests`, 2):
- tests/se-plan.groups.test.ts
- tests/skill-zugangsliste.test.ts

- Reichweite im Bau unverändert gegenüber dem Schnitt: `.claude/commands/se-plan.md`; dazu die Tests `tests/se-plan.groups.test.ts` und `tests/skill-zugangsliste.test.ts`, beide an die neue Aussage angepasst, nicht gelöscht.
- Es gab keinen Löschzug, daher kein `graph_impact` vor dem Löschen. CR-GC-892 bleibt geschlossen; seine Aussage „Meilenstein je Ebene“ gilt nicht mehr.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
