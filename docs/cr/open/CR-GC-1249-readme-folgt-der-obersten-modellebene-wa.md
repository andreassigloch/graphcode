# CR-GC-1249: README folgt der obersten Modellebene – Was, Warum, Wie, dann Installation

**Erstellt:** 2026-12-31
**Item:** bok/items/ITEM-2026-2145.json

---

Konzept: `bok/docs/konzept/zwiebelschalen-wissensquellen.md`, Abschnitte 3.5 und 3.6. Entwurf: `bok/docs/konzept/readme-graphcode-entwurf.md`; der Teil bis „Install“ ist vom Autor bestätigt (31.12.2026).
**Abhängigkeit:** nach dem Auftrag „Systemknoten sagt, was graphcode leistet“.

## Befund
Das README spricht nach außen (GitHub, npm) und wird zugleich von Agenten als Vorgabe gelesen. Führung und Optimierung fehlen als Merkmale, die Grenzen sind doppelt gepflegt, ein Link zeigt nach `docs/project`.

## Zielbild
Das README gibt Systemknoten, Use Cases und oberste Funktionen in Prosa wieder. Es erklärt und bindet nicht.

## Umfang
- Entwurf übernehmen.
- Werkzeugzahl klären: Das README nannte 24, der Agent sieht 20; vier sind reine CLI-Verben. `tests/claims.conformance.test.ts` und zwei Artikel rechnen ebenfalls mit 24.
- Aussage „34,000 gegen 250 Tokens“ gegen den Messstand prüfen: CR-GC-681 hält die behauptete Token-Ersparnis für widerlegt (T-E5). Trägt sie nicht, streichen.
- Migrationshinweis wieder aufnehmen, sobald die Anleitung ihren öffentlichen Platz hat.
- In der CLAUDE.md „Read `README.md` first“ durch den Verweis auf den Systemknoten ersetzen.

## Akzeptanz
- Keine Aussage im README widerspricht dem Modell oder dem Messstand.
- Das README nennt keine eigenen Regeln oder Grenzen und verweist auf keinen privaten Ordner.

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
