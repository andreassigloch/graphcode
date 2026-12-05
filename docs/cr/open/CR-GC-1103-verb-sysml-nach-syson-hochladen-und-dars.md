# CR-GC-1103: Verb: SysML nach SysON hochladen und Darstellungen anlegen

**Erstellt:** 2026-12-05
Entscheidung des Autors, 2026-12-05

---

## Befund

SysON 2026.11.0 legt aus dem SysML-Text nur die Sicht-Definition an, keine Darstellung (gemessen in CR-SM-506, sigloch-modules). Die 27 Darstellungen von sirail hat ein Abnahme-Skript über die Schnittstelle von SysON angelegt.

## Zielbild

Ein Verb von graphcode lädt den Export in ein SysON-Projekt und legt je exportierter Sicht die Darstellung an. Die Adresse von SysON ist ein Pflichtwert des Aufrufs. Abnahme: sirail, alle Sichten ohne Handarbeit.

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
