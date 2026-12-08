# CR-GC-976: Skills: Umzug eines Altbestands — Aufnahme, Zugangsliste, Durchlauf vor dem Schnitt (se-conops, se-cdr, se-plan)

**Typ:** aus Item ITEM-2026-1525 (finding)
**Erstellt:** 2026-11-21
**Item:** bok/items/ITEM-2026-1525.json (Lane: code)

---

Quelle: immo-infra CR-INF-198 (Auswertung von 47 Rückfragen im Bau 2026-11-10 bis 11-21). Vom Autor am 2026-11-21 freigegeben. Größe: Die vier Skills haben zusammen 33,6 KB (se-plan 11,4, se-bau 8,9, se-conops 7,2, se-cdr 6,1). Bedingung: Die Summe wächst durch diesen Auftrag nicht; neuer Text ersetzt oder kürzt bestehenden.

1. se-conops: Bei einem Umzug ist der Altbestand Eingabe der Spezifikation. Heute fragt der Skill nur, ob der Altbestand weiterlaufen muss. Neu: je Use Case aufnehmen, wie er heute läuft (Skript, Schlüssel, Takt, Format). Beleg: 13 Rückfragen hatten ihre Antwort im Altbestand; der Plan deckte 2 von 22 Skills des Altbestands ab.
2. se-conops, se-plan: Die Zugangsliste nimmt zusätzlich den Altbestand als Quelle (.env, Skripte); se-plan liest sie bei jedem Schnitt neu. Beleg: 12 Rückfragen zu Schlüsseln und Benutzern kamen nach dem Lauf von se-conops.
3. se-cdr: Ein Durchlauf je Use Case mit echten Daten auf der Zielumgebung ist fester Schritt vor dem Schnitt, nicht nur eine Messung je Einzelfrage (§4). Beleg: 11 Widersprüche zeigten sich erst an echten Daten, z. B. 85 Objekte mit Adresse im Feld name.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Was nimmt se-conops bei einem Umzug auf? | Der Altbestand ist Eingabe der Spezifikation: je Use Case, wie er heute läuft (Skript, Schlüssel, Takt, Format). | Freigabe des Autors 2026-11-21; 13 Rückfragen hatten ihre Antwort im Altbestand, der Plan deckte 2 von 22 Skills ab. |
| Woher kommt die Zugangsliste? | Zusätzlich aus dem Altbestand (`.env`, Skripte); se-plan liest sie bei jedem Schnitt neu. | 12 Rückfragen zu Schlüsseln und Benutzern kamen nach dem Lauf von se-conops. |
| Wann läuft der Durchlauf mit echten Daten? | Je Use Case auf der Zielumgebung, fester Schritt in se-cdr §4 vor dem Schnitt; se-plan startet erst danach. | 11 Widersprüche zeigten sich erst an echten Daten (85 Objekte mit Adresse im Feld name). |

---

## Im Bau entschieden

- Die Wirkung auf se-plan ist ein Satz in §2 („Read the access list of `se-conops` anew at every cut“). Er steht im Commit von CR-GC-978, weil beide CRs dieselbe Datei und dieselbe Version 18 ändern.
- se-cdr: Die Überschrift von §4 lautet „Measurements, and one run per use case“; der Durchlauf steht als eigener Absatz mit dem Beleg aus immo-infra. Der Satz am Ende von §5 („`se-plan` starts only when …“) nennt den Durchlauf als zweite Bedingung. Diese Teile stehen im Commit von CR-GC-977, weil derselbe Commit die Datei se-cdr.md ändert.
- Die Aufnahme des Altbestands steht in der Frage „Legacy system“ von se-conops §1 und braucht keinen eigenen Abschnitt.
- Größe: Summe der vier Skills 42.312 Byte, vorher 42.488. Gekürzt sind Beispiele und Messzahlen ohne Regelwirkung (z. B. Zugangsliste, Stempel, Bauplan-Messfall).
- se-conops steht auf Version 17; `tests/skill-automaten.test.ts` prüft die Zahl.
- Neuer Test `tests/skill-altbestand.test.ts`; ich sah ihn rot (5 von 5 Fällen), als ich die Skill-Dateien auf den Stand vor dem Strang zurücksetzte.
- Modell (Koordinator, nachgetragen): `TEST-skill-altbestand` verifiziert drei Anforderungen.
  - `REQ-conops-zugangsliste`, `REQ-cdr-fragen-vor-dem-bau` und dazu `REQ-plan-stufe-null`, denn die Datei prüft auch den Satz in se-plan §2.
  - Die drei Beschreibungen nennen jetzt den Altbestand als Eingabe, das erneute Lesen der Zugangsliste je Schnitt und den Durchlauf je Use Case.
  - Ein TEST für die Datei, weil sie ein Testobjekt ist (FAQ `test-verifiziert-mehrere-req`).

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `dispatch prepare` — graphVersion 1384, Tiefe 1, Wurzeln: `FUNC-se-conops`, `FUNC-se-cdr`, `FUNC-se-plan`._

Reichweite: 5 Elemente (FLOW 1, FUNC 4); Blackbox-Rand 2, nicht geoeffnet.

Dateien (realRef, 3):
- .claude/commands/se-cdr.md
- .claude/commands/se-conops.md
- .claude/commands/se-plan.md

Tests (`graph_tests`, 3):
- tests/se-plan.groups.test.ts
- tests/skill-cdr.test.ts
- tests/skill-zugangsliste.test.ts

- Reichweite im Bau unverändert gegenüber dem Schnitt: `se-conops.md`, `se-cdr.md`, `se-plan.md`; dazu `tests/skill-automaten.test.ts` (Version 17) und der neue Test.
- Es gab keinen Löschzug, daher kein `graph_impact` vor dem Löschen.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
