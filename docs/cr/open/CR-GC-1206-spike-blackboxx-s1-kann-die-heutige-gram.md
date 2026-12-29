# CR-GC-1206: "Spike Blackboxx S1: Kann die heutige Grammatik die zugeteilten Effekte einer Box ausdrücken (Datei, Prozess, Netz, Uhr, Umgebung, Bus), ohne neues Element und ohne Annahmen, die nur für Code gelten?"

**Erstellt:** 2026-12-29
**Item:** bok/items/ITEM-2026-2116.json

---

Konzept: `bok/docs/konzept/blackboxx.md` (§4, §6, §9). Spike, ändert kein Produkt.

## Befund
- Eine Box soll nur nutzen dürfen, was ihr zugeteilt ist. Dafür muss das Modell die Effekte kennen.
- In graphcode greifen 55 von 132 Quelldateien direkt auf Dateien, Prozesse, Netz, Uhr oder Umgebung zu (Textsuche am 29.12.2026, Näherung).
  Das Modell führt drei Akteure (Auftraggeber, Dashboard, Learning-Engine), keiner steht für diese Effekte.

## Frage
Lassen sich die echten Effekte mit FLOW, ACTOR und SCHEMA ausdrücken?

## Umfang
- Daten: sirail (mit Hardware) und ein Modul aus immo-infra (reine Software). Beide nur lesen.
- Je echtem Effekt festhalten: steht schon als Fluss im Modell, darstellbar ohne neues Element, oder nicht darstellbar mit Grund.
- Prüfen, ob die Darstellung auch für eine Box gilt, deren Inneres kein Code ist (z. B. Schaltplan, CAD). Weitere Domain Renderer
  müssen integrierbar bleiben.

## Akzeptanz
- Effektarten, Zählregel, Modul aus immo-infra und Schwelle stehen fest, bevor die erste Zahl entsteht. Vorschlag für die Schwelle:
  ab 90 % darstellbarer Effekte bleibt die Grammatik, wie sie ist.
- Kontrolle: Ein bekannter Effekt wird gefunden, eine reine Funktion ergibt keinen.
- Ergebnis: Zahlen je Datensatz und die Entscheidung. Reicht die Grammatik nicht, ist benannt, was fehlt. Gebaut wird in diesem CR nichts.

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
