# CR-GC-1101: graphcode import-sysml und import-code: JSON-Zusammenfassung wird bei Ausgabe in eine Pipe ab ca. 65 KB abgeschnitten (stderr-Write, danach sofort process.exit); mit Umleitung in eine Datei vollstaendig (gemessen graphcode-d4, CR-GC-1088)

**Erstellt:** 2026-12-05
**Item:** bok/items/ITEM-2026-1883.json

---

_(kein Text — Befund/Zielbild hier ausarbeiten, BEVOR die Arbeit startet)_

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
