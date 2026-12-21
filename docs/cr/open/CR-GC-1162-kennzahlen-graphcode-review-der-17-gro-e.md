# CR-GC-1162: Kennzahlen graphcode: Review der 17 Größen und Weg aus dem Messfeld zu Regel, Skill oder REQ

**Erstellt:** 2026-12-21
**Item:** bok/items/ITEM-2026-2062.json

---

## Befund

- `npm run messung` misst 17 Größen und schreibt `docs/messung/stand.md`, zuletzt am 20.12.2026. 5 sind nicht bestanden: T-E8 Werkzeuglatenz, T-V4 Kopplung Modell und Code, T-O1 Kettenkennzahlen, T-V2 Vertragsrand, T-E2 Whitebox-Kontext.
- Keine davon hat einen Abnehmer, keine wird ein Item.
- Die FAQ regelt den Anfang, nicht den Weg: Eine neue Kennzahl ist ein Messfeld (`zahl-zur-regel`); zur Regel oder Steuerdimension wird sie nur, wenn sie lokal, gerichtet und budgetiert ist; ohne Konsumenten wird sie gestrichen (`kennzahl-nur-mit-konsument`).
- Es fehlt, wer die Größen prüft und wohin eine Größe geht, die das Messfeld verlässt.

## Ziel

- Review mit dem Autor (Auftrag 21.12.2026): je Größe ein Urteil.
  - bleibt Messfeld, mit Konsument;
  - wird verortet: Regel (contracts), Skill, Steuerdimension, REQ mit TEST;
  - entfällt.
- Verlässt eine Größe das Messfeld, entsteht ein CR im Repo ihres Orts.
- Nach dem Review: Wie bringt die Messung eine nicht bestandene Größe auf die Stufe CR-Entwurf (Entdecker = Absteller)?

## Umfang

- `docs/messung/stand.md` (Spalte Urteil und Ort, wenn das Review sie braucht), diese Datei als Entscheidungs-CR.

## Abnahme

- Tabelle mit 17 Zeilen: Größe, Urteil, Ort, Konsument. Jede verortete Größe nennt ihren CR.
- Der Abschnitt „Entscheidungen“ trägt die Regel für den Weg aus dem Messfeld; der Nachtlauf in aise-bok zieht `zahl-zur-regel` nach.

## Nicht in diesem CR

- Das Abstellen der 5 nicht bestandenen Größen selbst: je Größe ein eigener CR nach dem Review.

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
