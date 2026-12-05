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

## Ergebnis (2026-12-05)

- **Katalog:** `se-conops` Version 16, neuer Abschnitt 1a. Abgrenzungsfrage zuerst, danach vier Fragen: Lebenszyklus eines Objekts, Betrieb und Verbindungen (Socket, Broker, Mesh-Modul), Sitzung und Anmeldung (Server und Client, auch ohne Enum), Gerät mit sicherem Modus. Ein Enum ohne Übergang und eine einmal geladene Konfiguration zählen nicht. Ort im Ablauf: finden Stufe 1 bis 3, festlegen 5 bis 8, prüfen 9 bis 12, kein neuer Skill (CR-SM-486).
- **Form von REQ und TEST:** `se:author-req` Version 12, ein Absatz im eingespritzten Teil.
- **Test:** `tests/skill-automaten.test.ts`, 19 Fälle; ohne die Skill-Änderung 18 rot, mit ihr grün.
- **Blindtest** (frischer Agent, nur Abschnitt 1a, `src` und `docs/views` von moneyflow und sirail im Stand vor CR-SR-048): **4 von 4** der berichtigten Positivkontrolle gefunden (moneyflow CR-Lebenszyklus, moneyflow Auth-Store, sirail Block, sirail Fahrstraße). Davor 3 von 4. Der Agent lehnte den Betriebszustand von moneyflow als je Anfrage berechnet ab (`health.ts`). Zusätzlich gefunden: ein Moderations-Eintrag ohne Prüfung des Vorzustands (echter Fund), Betriebsmodus, Notfall-Stop, Weiche, Modulzustand in sirail (teils nur im Modell, nicht im Code).
- **Offen aus dem Blindtest, nicht geändert:** (1) Rauschen: Lade- und Fehlerfelder einzelner Seiten (mindestens 4 Treffer) zählen nach dem Wortlaut; der Katalog trennt geteilten Speicher und Komponentenzustand nicht. (2) Er sagt nicht, ob ein Automat zählt, der nur im Modell steht. (3) Nicht abgefragt: gespiegelter Zustand eines Fremdbausteins, Zeitzustände (Token abgelaufen), zwei Automaten, die sich spiegeln, und ein Übergang ohne Prüfung des Vorzustands. Eine Änderung braucht eine neue Messung; sie gehört in einen Folge-CR.

---

## Entscheidungen

keine

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
