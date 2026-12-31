# CR-GC-1248: Private Konzepte und Arbeitsstände aus dem öffentlichen Repo nach graphanalyze; Push-Prüfung sperrt die Pfade

**Erstellt:** 2026-12-31
**Item:** bok/items/ITEM-2026-2144.json

---

Konzept: `bok/docs/konzept/zwiebelschalen-wissensquellen.md`, Abschnitt 2.2. Freigabe des Autors: 31.12.2026. Knüpft an CR-GC-888 an; FAQ `oeffentliches-repo`.

## Befund
Trotz CR-GC-888 liegen im öffentlichen Repo wieder getrackte Arbeitsstände: `docs/project` (8 Dokumente und Bilder) und vier Konzepte unter `docs/` (`graphcode_analyse_optimierungskonzept`, `graphcode_arbeitspakete_konzept`, `graphcode_architektur_konzept`, `graphcode_regelmatrix_entwurf`). Die Push-Prüfung hält sie nicht auf.

## Zielbild
Öffentlich sind Produkt, ausgelieferte Methode und Gesamterzählung. Konzepte, Analysen und Arbeitsstände liegen in graphanalyze.

## Umfang
- Vor dem Umzug je Datei prüfen, wer sie liest (Tests, README, Modell).
- Zwei Dateien haben öffentliche Leser und bekommen einen öffentlichen Platz außerhalb von `docs/project`: `systemmodell-in-bildern.html` (Katalogtest, auf der Website veröffentlicht) und `migrate-req-kinds.md` (Link im README, eigener Test).
- Alle übrigen Dateien nach graphanalyze verschieben.
- Die Push-Prüfung sperrt danach `docs/project` und neue Konzeptdateien unter `docs/`.
- Die öffentliche History bleibt unverändert.

## Akzeptanz
- Ein Probe-Push mit einer Datei unter `docs/project` wird abgelehnt.
- Kein öffentlicher Link und kein Test zeigt auf einen verschobenen Ort.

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
