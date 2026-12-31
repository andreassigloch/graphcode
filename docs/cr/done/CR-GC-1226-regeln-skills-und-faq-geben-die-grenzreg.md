# CR-GC-1226: Regeln, Skills und FAQ geben die Grenzregel nicht vollständig her – Funktionsblock, geteilter Code und geteilter Zustand nachziehen, danach erst die Leitlinie

**Erstellt:** 2026-12-30
**Item:** bok/items/ITEM-2026-2127.json

---

**Nachtlauf 30./31.12.2026, vom Auftraggeber im Gespräch am 30.12.2026 freigegeben.** Das Item hat drei Ziele, deshalb entsteht dieser Text dreimal: Teil A baut sigloch-modules, Teil B graphcode, Teil C aise-bok.
Reihenfolge A, B, C. Nur Regeln, Skills und FAQ. Das Modell von graphcode und graph-view-edit wird erst in der Nacht danach überarbeitet (CR-GC-1221).

## Die Regel in einem Satz
Hat etwas eine Abhängigkeit, die aus einer modellierten Blackbox hinausgeht, ist sie im Modell: als FUNC mit Vertrag an beiden Enden. Keine Abkürzung.

## Entscheidungen des Auftraggebers (30.12.2026)
1. RC-05 wird gestrichen, RC-13 geschärft. Keine neue Regel-ID.
2. Die Grenze ist der Rand eines Moduls **und ausdrücklich der Rand eines Funktionsblocks**. CR-SM-525 (Entscheidung vom 14.12.) wird darin umgesetzt und danach als überholt geschlossen.
3. Gedeckt ist nur Code, der in einer verankerten Deklaration liegt. Eine Hülle, die verankerte FUNC enthält (`GraphCodeHarness`, `HookSystem`, `bind…Tools`), deckt ihren übrigen Code nicht.
4. Schwere `error`. Der Altbestand darf Fehler zeigen, solange das Modell lädt.
5. Konstanten: Entweder lokal, dann egal. Oder global, dann stehen sie in einer Konfiguration, und wer sie liest, hat einen Fluss dorthin. Ein Typ, der die Grenze verlässt, ist ein SCHEMA.
6. Der Lauf darf heute Nacht einhängen, pushen und das Regelpaket veröffentlichen.

## Befund (gemessen am 30.12.2026, graphVersion 2310; nur simuliert, nichts gebaut)
- RC-05 schweigt, sobald zwischen zwei Modulen irgendein Fluss steht. In graphcode ist das bei allen Modulpaaren mit Aufrufen so: 0 Befunde bei 239 Aufrufkanten über Modulgrenzen (Kopie von heute früh).
- Neue Lesart, graphcode: 41 Ziele über eine Modulgrenze ohne FUNC, 17 weitere über eine Blockgrenze, 11 Aufrufer ohne FUNC. Zusammen rund 69 Befunde.
- Von den 17 an der Blockgrenze entstehen 12 nur, weil eine beteiligte FUNC in keinem Block liegt (graphcode: 17 blocklose Blatt-FUNC).
- graph-view-edit (Zweig strang/sicht): 3 Ziele, 1 an der Blockgrenze, 10 Aufrufer. Die Zahl ist zu klein: Bei 57 von 82 Dateien ist kein Modul auflösbar.
- CR-SM-525 nennt 63 Kanten und 45 Symbole, die Nachzählung 75 und 53. Vor dem Bau klären.

## Teil A, sigloch-modules (`packages/contracts`)
**RC-13, neue Lesart.** Ein Aufruf, der ein Modul oder einen Funktionsblock verlässt, endet an einer verankerten FUNC, sein Aufrufer gehört zu einer verankerten FUNC, und zwischen beiden steht ein FLOW.
- Block einer FUNC ist ihr direkter `compose`-Elternteil. Eine FUNC ohne Block ist ihr eigener Block.
- Code ohne Anker gehört zu dem Block, dessen FUNC ihn als einzige erreichen. Erreichen ihn FUNC aus zwei Blöcken, ist er ein Befund. Hilfsfunktionen hinter einem gemeldeten Ziel zählen nicht noch einmal.
- Ein Befund je äußerster Deklaration, mit Deklaration, Aufrufern und Art der Grenze. Ort: die FUNC des Aufrufers oder das MOD, in dem der Code liegt.
- `callCoverage` zählt Aufrufe ohne FLOW, getrennt nach verankertem und unverankertem Aufrufer (aus CR-SM-525).
- RC-05 entfällt mit Hilfetext und Tests. `importCoverage` und RC-11 bleiben.
- `error` mit `art: inhalt`, damit ein Altbestand weiter lädt. Vor dem Veröffentlichen beweisen: Die Snapshots von graphcode und graph-view-edit laden, und ein Zug ohne Bezug zu den Befunden geht durchs Gate.

**Smeagol, drei Pflichtantworten**
1. Gestrichen: RC-05, der FUNC-Teil von `grenzmenge.mjs` und die Ausnahmeliste mit 22 Einträgen.
2. Messung: siehe Befund.
3. Verworfen: RC-05 verschärfen (Datei-Importe nennen kein Symbol); nur ein Skill (die Lücken standen trotz Skript auf einer Ausnahmeliste); nur die Modulgrenze (vom Auftraggeber abgelehnt).

Zur Ratsche: Braucht die Lesart einen neuen Eintrag, deckt ihn die Streichung von RC-05. Reicht das nicht, hält Teil A an.

## Teil B, graphcode
- Startet erst, wenn der Strang sicht (Adaptive Views Stufe 1) eingehängt ist. Ist er es in dieser Nacht nicht, bleibt Teil B liegen, ohne Fehler.
- Neue contracts-Version einziehen. `grenzmenge.mjs`: FUNC-Teil und `grenzmenge-nicht-pflichtig.json` streichen, der SCHEMA-Teil bleibt. `npm run messung` und Verweise auf RC-05 nachziehen.
- Skill `se:top-level`: die Regel in einem Satz; jede FUNC liegt in genau einem Block; geteilter veränderlicher Zustand ist eine FUNC mit Vertrag, auch wenn ihn keine Regel meldet (Beispiel `_proxiedDepth`: zwei FUNC im selben Modul, kein Aufruf).
- `se-bau` bleibt unverändert, CR-GC-1219 bleibt gesperrt.
- graph-view-edit braucht für RC-12 und RC-13 eine `tsconfig.json` mit `allowJs`. Probe: 82 Dateien, 651 Aufrufkanten. Hier nur als eigenen CR dort anlegen, nicht bauen.

## Teil C, aise-bok (FAQ)
- `was-ins-modell-code`: Grenze ist Modul und Funktionsblock; der Altbestand ist nicht mehr ausgenommen (CR-GC-1221); Verweis auf die Leitlinie entfernen.
- `rc05-befund` entfällt; `modell-code-abgleich`, `geteilte-logik-lib`, `datei-zu-mod-zuordnung` und INDEX nachziehen.
- `konstante-einmal`: Entscheidung 5. `flows-zusammenlegen` oder ein Eintrag zu FUNC: Zusammenlegen vor Aufteilen, Maßstab Wartbarkeit (Konzept §4 Punkt 11).
- Geteilter Zustand: neuer Eintrag, falls keiner passt.
- `CLAUDE.md` Zeile 4: Die Leitlinie liegt in graphanalyze und ist ein nicht verbindliches Arbeitspapier.

## Rahmen für die Nacht
- Ausnahme von ITEM-2026-2130 („Regeln und Skills unverändert, solange Stufe 1 läuft“): nur Teil A und C, weil graphcode die neue Version erst mit Teil B einzieht.
- Veröffentlichen nur Pakete aus sigloch-modules, die die Regeländerung brauchen. graphcode und graph-view-edit werden nicht veröffentlicht.
- Eine offene Frage hält nur ihren Teil an. Sie steht morgens im Bericht, mit Vorschlag. Nichts wird mit einer Annahme überbrückt, die Verhalten ändert.

## Akzeptanz
- Proben in beide Richtungen, je rot gesehen: Aufruf über Modulgrenze, Aufruf über Blockgrenze im selben Modul, Aufrufer ohne FUNC, Code in einer Hülle; kein Befund bei Code, den nur ein Block nutzt.
- `focusMemoryOf` und `gedaempft` sind Befunde.
- Am Modell von graphcode liegt die Zahl nahe 69; eine Abweichung über 10 % ist erklärt.
- Kein Verweis auf RC-05 außerhalb von Archiv und geschlossenen CRs.

## Bekannte Lücken
Zustand ohne Aufruf dazwischen meldet keine Regel. Globale Konstanten sind bis zum Parameter-Projekt nur durch Skill und FAQ geregelt.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wo steht die Zahl einer globalen Invariante? | Nur in der Konfiguration, nicht zusätzlich im Vertragspaket. | Auftraggeber, 30.12.2026; Skill `se:author-req`, FAQ `systemparameter` Punkt 4 |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **RC-13 am Modell gemessen: 65 Befunde vor den fünf Stellen** (42 über eine Modulgrenze, 15 über eine Blockgrenze im selben Modul, 8 Aufrufer ohne FUNC), 6 % unter 69. `focusMemoryOf` und `gedaempft` sind dabei. Andere Fehler hat das Modell nicht.
- **Fünf Altbefunde vorgezogen (Freigabe des Auftraggebers, 31.12.2026).** Sie lagen an Dateien dieses Commits, die Commit-Prüfung hielt ihn deshalb auf. Modelliert sind `FUNC-extract-code-facts`, `FUNC-live-test-cases`, `FUNC-work-order-is-silent`, `FUNC-dauer-von` und der Aufruf von `FUNC-rule-catalogs` durch `FUNC-evaluate-all`. Danach bleiben 60 Befunde für CR-GC-1221.
- **Zwei Einträge in der Altlast der Typbindung:** `FUNC-extract-code-facts` und `FUNC-live-test-cases` nehmen zwei Positionsargumente statt einer Anfrage. Der Umbau träfe Aufrufer, an denen weitere Altbefunde hängen; er gehört zu CR-GC-1221.
- **Kein Fluss von `FUNC-test-ingest` zu `FUNC-live-test-cases`:** Der Aufruf existiert, liegt aber vier Aufrufe tief. RC-12 sucht höchstens drei und meldete den Fluss als unbelegt. Ihn zu kürzen gehört zu CR-GC-1221.
- **`grenzmenge.mjs` misst nur noch SCHEMA:** 45 von 46. Es fehlt `CallableRegistry`, laut FAQ `was-ins-modell-code` ein Sprachelement ohne Knoten; das war vor dem Umbau genauso. T-V4 bleibt deshalb „nicht bestanden“.
- **Schlupf-Zeile:** `FUNC` in `grenzmenge` ist optional, damit alte Zeilen gültig bleiben.
- **`callCoverage`** führt die zwei neuen Zahlen aus contracts: Aufrufe ohne Fluss mit gebundenem und mit ungebundenem Aufrufer.
- **`se:close-violations`:** ND-01 folgt der Entscheidung „Zusammenlegen vor Aufteilen“; für ND-02 und FLOW gilt weiter die strengere Bedingung.
- **CR-GC-1195 und CR-GC-1221** sind an die neue Messung angeglichen, nicht gebaut.
- **`se:author-req`** nennt die Konfiguration als einzigen Ort für die Zahl einer globalen Invariante (Entscheidung oben).
- **Bilderseite `systemmodell-in-bildern.html`:** Katalogstand und Regelzahl nachgezogen; die Zeile über Importe zwischen Modulen beschreibt jetzt Aufrufe über Modul und Funktionsblock.
- **Auftrag für graph-view-edit** angelegt, nicht gebaut: CR-GVE-425.
- **Spur VOLL grün:** 15037 Tests, nach dem Aufsetzen auf master. Im ersten Lauf war zusätzlich `umbau-messung` rot, weil der laufende Graph-Host sein Lebenszeichen in den verglichenen Ordner schrieb; ohne Host grün.
- **Commit-Prüfung (CR-GC-848) liest die neuen Meldungen von RC-13.** Vorher brach sie am Wortlaut ab. Ein Befund an Code ohne FUNC zählt zum Commit, wenn dieser Code, einer seiner Aufrufer oder die gerufene FUNC in einer gestagten Datei liegt. Sie blockt so streng wie bisher.
- **`context` der Code-Regeln kommt jetzt beim Aufrufer an.** Die Auswertung ließ das Feld weg; `aise cr close` hätte deshalb einen Befund an Code ohne FUNC nie über dessen Datei zugeordnet.
- **Nicht geändert:** `se-bau` nennt für die Invariante weiter die Konstante im Code (CR-GC-1219, gesperrt). Namen geschlossener CRs und eingefrorene Prüfmodelle behalten den alten Regelnamen.

---

## Umfang laut `graph_impact`

Regelpaket, Messung, Skills und Doku. Am Modell ändern sich die Beschreibungen von `SCHEMA-schlupf-zeile` und `TEST-code-conformance`; dazu kommen die fünf freigegebenen Stellen (siehe „Im Bau entschieden“): vier FUNC mit Anforderung, Fluss, Vertrag und Vertragstest und der Fluss zwischen `FUNC-evaluate-all` und `FUNC-rule-catalogs`. Sonst bleibt das Modell, wie es ist (CR-GC-1221).
