# CR-GC-1083: Skills: Einheit als SI mit ISQ-Größenart statt UCUM

**Erstellt:** 2026-12-03
CR-SM-471 Schritt 1.2

---

## Ausgangslage

CR-GC-997 hat in drei Skills die Einheit eines Parameters als UCUM-Code festgelegt (Festlegung CR-SM-419, 2026-11-22).
Der Autor hat am 2026-12-03 entschieden: Die Einheit ist eine SI-Einheit mit Größenart nach ISQ (ISO/IEC 80000), wie in den
Bibliotheken von SysML v2 (CR-GC-1076, E5; CR-SM-419 Punkt 3, sigloch-modules Commit 765ff8f). Grund: SI allein unterscheidet
Drehmoment und Energie nicht (beide N·m bzw. J), erst die Größenart aus ISQ. Mit SI/ISQ entfällt die Übersetzung nach SysML v2.
Auftrag: CR-SM-471, Schritt 1.2.

## Änderung

| Datei | Stelle | neu |
|---|---|---|
| `.claude/commands/se/author-req.md` | Absatz zu Quelle, Zod-Schema und Einheit | SI-Einheit mit ISQ-Größenart statt UCUM-Code |
| `.claude/commands/se-conops.md` | Prüfliste, Punkt parameters | dito |
| `.claude/commands/se-bau.md` | Absatz unter „Geprüft im“, letzter Satz | dito |
| `tests/skill-wortlaut-angleich.test.ts` | Block CR-GC-997 | prüft SI/ISQ, rot vor der Skill-Änderung |

Je Skill steigt die Version.

## Akzeptanz

- Der Wortlaut-Test ist mit den alten Skills rot und mit den neuen grün.
- Kein Skill unter `.claude/commands/` nennt UCUM.

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| keine | — | Die Festlegung steht in CR-SM-419 Punkt 3 und CR-GC-1076 E5. |

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 1781, Tiefe 1, Wurzeln: `FUNC-author-req`, `FUNC-se-conops`, `FUNC-se-bau`._

Reichweite: 6 Elemente (FLOW 1, FUNC 5); Blackbox-Rand 3, nicht geoeffnet.

Dateien (realRef, 3):
- .claude/commands/se-bau.md
- .claude/commands/se-conops.md
- .claude/commands/se/author-req.md

Tests (`graph_tests`, 4):
- tests/skill-bau.test.ts
- tests/skill-faq-ergaenzung.test.ts
- tests/skill-zugangsliste.test.ts
- tests/vertrag/SCHEMA-skill-text.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
