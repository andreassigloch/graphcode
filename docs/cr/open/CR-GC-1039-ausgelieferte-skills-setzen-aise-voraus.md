# CR-GC-1039: Ausgelieferte Skills setzen aise voraus

**Typ:** aus Item ITEM-2026-1739 (finding)
**Erstellt:** 2026-12-01
**Item:** bok/items/ITEM-2026-1739.json (Lane: code)

---

Befund 2026-12-01 (Prüfung, ob graphcode ohne das aise-Umfeld des Autors funktioniert): Build, Tests, CI und Laufzeit rufen aise nicht. Aber 8 der 27 ausgelieferten Skills (se-bau, se-plan, se-trade, se-irr, se-conops, se-fmea, se-laufzeit, se/optimize) weisen 'aise item new', 'aise dispatch prepare' und 'aise cr close' an. Ein fremder Nutzer des npm-Pakets hat kein aise; diese Schritte laufen bei ihm ins Leere. Zu klären: CR-Anlage und -Schluss ohne aise beschreiben, aise ausliefern oder die Schritte als optional kennzeichnen.

Entscheidung des Auftraggebers 2026-12-01:
1. Die CR-Befehle kommen in ein neues Paket in sigloch-modules (gemeinsame Infrastruktur, auf npm): Nummer vergeben, CR-Text anlegen, CR-Knoten schreiben (Warteschlange ohne Host), Umfang aus dem Modell, schließen samt Commit.
2. Beide Prüfungen beim Schließen gehen ins Paket: Abschnitt „## Entscheidungen“ gefüllt; Hinweis RC-01/RC-12/RC-13 an den Dateien des CR.
3. aise behält Items, Radar, dispatch go, integrate, Release, doctor. dispatch prepare und cr close rufen das Paket; der Item-Bezug (Herkunftszeile, crRefs) bleibt in aise.
4. Präfix und CR-Modus stehen in der Config des Repos (docs/cr/config.json), nicht mehr in family.json — eine Quelle.
5. Die 8 Skills rufen nur den CR-Befehl, kein Item.
6. Die Ablage ist eine Schnittstelle; gebaut wird nur die Datei-Ablage (docs/cr/open → done). Die Schnittstelle ist so geschnitten, dass eine GitHub-PR-Ablage passt (Nummer vom PR, Text in der PR-Beschreibung, Schließen = PR gemerged); die PR-Ablage bleibt offen.

Akzeptanzkriterien:
- In einem Wegwerf-Repo ohne aise legen cr new und cr close einen CR an und schließen ihn; mit Host steht der Knoten im Modell (open, dann done).
- aise dispatch prepare und aise cr close enthalten keine eigene Nummern-, Datei- oder Knotenlogik mehr; ihre Tests bleiben grün.
- family.json trägt kein crPrefix und kein cr mehr; jedes Familien-Repo trägt docs/cr/config.json.
- Kein ausgelieferter graphcode-Skill nennt aise.
- Die Schnittstelle der Ablage hat einen Typ, den eine zweite Ablage erfüllen muss; der Test prüft die Datei-Ablage gegen diesen Typ.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wie legen ausgelieferte Skills einen CR an und schließen ihn? | Sie rufen `npx cr new` und `npx cr close`. graphcode hängt dafür an `@sigloch/cr` (dependency `^0.1.0`) und trägt `docs/cr/config.json`. | Ein fremder Nutzer des npm-Pakets hat kein aise; `npx cr` liegt mit dem Paket vor. |
| Was sagt se-bau zum Veröffentlichen? | Paket-neutral: nur nach ausdrücklicher Freigabe des Auftraggebers, je Zug. Kein Befehl. | Der Release-Zug gehört zu aise, nicht zu graphcode. |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids am Item (`aise dispatch prepare <ITEM> --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.

---

## Abweichungen

Mehr als 10 Dateien: 8 Skills, `package.json`, `package-lock.json`, `docs/cr/config.json`, 2 Tests (`skill-cr-ueber-aise`, `skill-bau`), dieser CR sowie die mitgestagten `docs/graph` und `docs/views`. Der Schnitt ist mechanisch (derselbe Ersatz in jedem Skill); ein Split ließe die Skills halb auf aise stehen und verletzte das Kriterium „kein Skill nennt aise“.
