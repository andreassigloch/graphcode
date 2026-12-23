# CR-GC-1175: Vertragspflicht an der Modulgrenze festschreiben, mit Ausnahmen, und T-V2 daran anpassen

**Erstellt:** 2026-12-23
**Item:** bok/items/ITEM-2026-2078.json

---

Konzept: `bok/docs/konzept/vertragspflicht-modulgrenze.md`

## Regel (Auftraggeber, 22.12.2026)
Alles, was ein Modul verlässt, hat einen Vertrag. Ausgenommen sind Sprachelemente und Bibliotheksfunktionen. Eigene Module und
Pakete sind keine Ausnahme.

## Umfang graphcode
1. Prüfen, ob die FAQ die Regel schon trägt. Wenn nein: Wortlaut mit Ausnahmen für Leitlinie §2 oder §9.3 (T-V4) vorschlagen.
2. Die in T-V4 fehlenden 6 FUNC und 4 SCHEMA (Stand 20.12.2026) einordnen: Ausnahme, Verstoß oder Messfehler. Verstöße modellieren
   und mit Vertrag versehen.
3. Weitergereichte Symbole aus eigenen Paketen: gedeckt, wenn das Herkunfts-Repo einen gebundenen Vertrag dafür hat, sonst fehlend.
4. Entscheidungsvorlage zu T-V2 mit gemessenen Werten je Variante: Schwelle ändern, oder geforderte Verträge anders zählen.

## Umfang sigloch-modules
Punkt 3 beliefern: Für die weitergereichten Symbole prüfen, ob ein gebundener Vertrag besteht; fehlende ergänzen.
Keine Änderung an BW-02 oder R-04, bevor der Auftraggeber über Punkt 4 entschieden hat.

## Akzeptanz
1. T-V4 nennt FUNC und SCHEMA zu 100 % gedeckt oder je Rest eine benannte Ausnahme.
2. Die Vorlage zu T-V2 zeigt je Variante die Zahl der Befunde und was dadurch unentdeckt bliebe.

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
