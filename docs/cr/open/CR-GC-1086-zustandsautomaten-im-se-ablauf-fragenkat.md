# CR-GC-1086: Zustandsautomaten im SE-Ablauf: Fragenkatalog neu schneiden, REQ und TEST mit negativen Faellen (aus CR-SM-482)

**Erstellt:** 2026-12-04
**Item:** bok/items/ITEM-2026-1872.json (Lane: code)

---

**Herkunft:** Spike CR-SM-482 (sigloch-modules, privat; Einzelheiten dort), Teilfrage 3: Fragenkatalog No-Go (3 von 5 im Blindtest).
**Abhängig von:** Spike CR-SM-486 (wo im Ablauf die Automaten entstehen). Erst danach schneiden.

## Befund aus dem Blindtest

- Die Abgrenzungsfrage trennt zuverlässig (9 richtige Ablehnungen als berechneter Status).
- Verfehlt: gehaltener Zustand im Client ohne Enum (Zustand verteilt auf mehrere Felder eines Frontend-Speichers).
- Rauschen: Q1 trifft jedes Enum ohne Übergang; Q4 (Konfiguration) fast immer einmal geladen.
- Lücke: Verbindungszustände (WebSocket, MQTT) und Modulzustände im Mesh fragt kein Punkt ab.

## Ziel

1. Katalog neu schneiden; Ort im Ablauf nach CR-SM-486.
2. Form von REQ und TEST je Automat in `se:author-req`: eine REQ „ändert den Modus nur entlang der Tabelle“, ein TEST mit
   je einem Fall je Zeile und je einem negativen Fall je `ignored`-Paar. Grund: Den schwersten Fehler im Spike
   (ein Übergang aus einem Endzustand, den niemand verboten hatte) findet keine Regel, nur ein negativer Test.
3. Erneuter Blindtest mit berichtigter Positivkontrolle (4 Automaten; ein Betriebszustand der Erwartung ist je Anfrage berechnet, also kein Automat).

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
