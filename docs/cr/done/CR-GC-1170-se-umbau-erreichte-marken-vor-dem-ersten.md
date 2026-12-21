# CR-GC-1170: se-umbau: erreichte Marken vor dem ersten und nach dem letzten Zug lesen und im CR nennen; eine verlorene Marke zurückholen oder begründen. Neue Wirkkette, neues Fremdsystem oder Anforderung mit externer Abhängigkeit: FMEA-Nachtrag bzw. IRR als offenen Punkt im CR nennen, der Autor entscheidet. Übergang, bis das Änderungsmanagement auf Elementebene entschieden ist (Autor 2026-12-21, zu CR-GC-1169)

**Erstellt:** 2026-12-21
**Item:** bok/items/ITEM-2026-2066.json

---

## Befund (am Code geprüft 2026-12-21)

- `.claude/commands/se-umbau.md` liest `graph_readiness` an keiner Stelle (Abschnitte 1 bis 5, „Bugfix“ `:87`, „Abschluss-Prüfliste“ `:118-127`). Ob eine Änderung eine erreichte Marke verliert, sieht niemand.
- AF-01 bis AF-04 prüfen nur, ob ein Stempel vorhanden ist (`sigloch-modules/packages/contracts/src/se/analysis-freshness-rules.ts:4-6`), und halten keine Marke. Eine neue Wirkkette nach der ersten FMEA bleibt ohne Analyse, und niemand nennt das.

## Zielbild (Übergang, Autor 2026-12-21)

Bis das Änderungsmanagement auf Elementebene entschieden ist (ITEM-2026-2067, Spike zuerst), führt der Skill die Regel „nach einer Änderung ist jede vorher erreichte Marke wieder erreicht“ von Hand:

1. Vor dem ersten Zug liest der Agent `graph_readiness` (Feld `marks`) und schreibt die erreichten Marken in den CR.
2. Nach dem letzten Zug liest er sie wieder. Fehlt eine, holt er sie zurück oder begründet den Verlust im CR.
3. Fügt die Änderung eine Wirkkette, ein Fremdsystem oder eine Anforderung mit externer Abhängigkeit hinzu, nennt der CR einen FMEA-Nachtrag (`se-fmea`) bzw. eine IRR (`se-irr`) als offenen Punkt. Der Autor entscheidet, ob sie läuft.
4. Die Abschluss-Prüfliste bekommt die zwei Punkte.

Kein Werkzeug ändert sich. Die Notizen im CR sind die Daten für den Spike: wie oft eine Marke verloren geht und wie oft eine Analyse fällig gewesen wäre.

## Abnahme (Test, vor dem Bau rot)

- Neu `tests/skill-umbau-marken.test.ts`, nach dem Muster von `tests/skill-irr-fremde-quellen.test.ts`: `se-umbau.md` nennt `graph_readiness` mit `marks` vor dem ersten und nach dem letzten Zug, den Satz „zurückholen oder begründen“, `se-fmea` und `se-irr` als offenen Punkt, und beide Punkte stehen in der Abschluss-Prüfliste. Heute rot: keine dieser Stellen steht im Skill.

## Dateien (2)

`.claude/commands/se-umbau.md`, `tests/skill-umbau-marken.test.ts`.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wer prüft bis zum Spike, ob eine Änderung eine Marke verliert? | Der Agent im Skill `se-umbau`, von Hand: Marken vorher und nachher, Verlust zurückholen oder begründen; Analyse als offener Punkt, der Autor entscheidet. | Ein Werkzeug dafür ist eine große Änderung und kommt erst nach dem Spike (ITEM-2026-2067). Autor 2026-12-21. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

| Punkt | Entscheid | Grund |
|---|---|---|
| Ort im Skill | Eigene Abschnitte „0. Marken lesen — vor dem ersten Zug“ und „6. Marken lesen — nach dem letzten Zug“, nicht in die Schritte 1–5 gemischt. | Vorher und nachher rahmen den Umbau; die Schritte 1–5 bleiben unverändert. |
| Version | `se-umbau` von 6 auf 7; dazu `tests/skill-bau.test.ts:242-243` (Versionsprüfung) auf 7. Dritte Datei über die zwei genannten hinaus. | FAQ `skill-ablage-und-version`: der Skill wird nach Version verteilt, ohne Erhöhung kommt die Änderung nicht an. |
| Modell | Neu `REQ-umbau-marken-gehalten` (compose unter `REQ-code-quality`, wie `REQ-irr-fremde-quellen`), `FUNC-se-umbau` satisfy, `TEST-skill-umbau-marken` verify mit `testRefs` auf die Testdatei. | Jede Anforderung bekommt ihren eigenen Nachweis (se-bau Koordinator Punkt 3). |
| Marken bei diesem Bau | Vorher (graphVersion 2089): SRR und PDR erreicht, CDR, TRR, Bau nicht. Nachher gleich. | Die Regel des CR, auf ihn selbst angewendet. |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
