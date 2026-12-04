# CR-GC-1088: Import-Modus am Gate: Inhaltsfehler der Quelle blocken nicht

**Erstellt:** 2026-12-04
CR-SM-471, CR-SM-489, Autor 2026-12-04

---

## Ausgangslage

`graphcode import-sysml omg/SimpleVehicleModel.sysml` (sysml-fundus) scheitert am Gate an R-01: Das OMG-Modell prüft
4 seiner REQ selbst nicht. Ein Platzhalter-TEST ist verboten (FAQ element-erfinden-fuer-regel), eine Präfixliste fürs
Gate auch (FAQ regeln-am-gate-blocken). Festlegung des Autors 2026-12-04 (über CR-SM-471, Koordinator
sigloch-modules-a3): Der Import nimmt alles auf, was technisch lesbar ist. Trägt die Quelle Modellfehler, ist der
Graph danach rot.

Grenze: Grammatikfehler blocken auch beim Import, denn der Store kann sie nicht halten: Format-E unlesbar, R-08, R-18,
STRUCT. Inhaltsfehler blocken beim Import nicht, zum Beispiel R-01, R-29, R-35, FC-03, IO-02. Sie sind Befunde der
Quelle und stehen danach rot im Graphen. contracts trägt die Unterscheidung als Pflichtfeld `art: 'grammatik' | 'inhalt'`
an jeder error-Regel (CR-SM-489, contracts 12.20.0, RULES_VERSION 54.3.0).

Diese Festlegung löst für den Import die Regel aus FAQ regeln-am-gate-blocken ab („error blockt, kein Flag am Gate“).
Für jeden anderen Schreibweg gilt sie weiter.

## Änderung

1. `gate.apply` und `harness.mutateWithStates` bekommen einen Modus `normal | import`, Vorgabe `normal`. Im Modus
   `import` blocken von den neu eingeführten error-Befunden nur die der Art `grammatik`, dazu STRUCT. Neu eingeführte
   error der Art `inhalt` kommen in die Antwort und blocken nicht. Die Delta-Semantik bleibt: Vorhandene Befunde blocken nie.
2. Die Tool-Schicht (Audit, Feed) trennt den Rumpf von `graph_mutate` vom MCP-Handler. Der Handler ruft ihn immer mit
   `normal`, nur die Import-Verben mit `import`. Das MCP-Schema von `graph_mutate` bekommt kein Feld für den Modus.
3. `import-sysml` übergibt `import`. Trockenlauf bleibt Standard, `--apply` schreibt. Die Zusammenfassung trennt
   geblockte Befunde von angenommenen Inhaltsbefunden. Ein künftiger Import, etwa von einem alten Ontologie-Stand,
   nimmt denselben Rumpf mit `import`.
4. Danach läuft jede Mutation normal: Vorhandene Befunde blocken nicht, neue error blocken.

Code erst, wenn contracts 12.20.0 publiziert ist. Die Art steht an der Regel, nicht am Befund: Das Gate schlägt die
`ruleId` des Befunds in `ALL_RULE_DEFS` (`@sigloch/contracts/se`) nach und liest dort `art`.

## Umsetzung (2026-12-04)

- `src/kernel/gate-modus.ts`: `blocktAmGate(v, modus)`. `normal`: jeder error blockt. `import`: ein error blockt,
  wenn seine Regel nicht die Art `inhalt` hat; eine unbekannte Regel blockt (fail closed). Die Art liest die Datei
  einmal aus `ALL_RULE_DEFS`.
- `src/kernel/gate.ts`: `apply(…, modus = 'normal')` fragt `blocktAmGate`. STRUCT (unbekannter Typ) blockt in beiden
  Modi; die Delta-Semantik ist unverändert. `harness.mutateWithStates` reicht `modus` durch.
- `src/surface/write.ts`: Der Rumpf von `graph_mutate` steht jetzt in `mutiereAmGate(ctx, eingabe, modus)`; der
  MCP-Handler ruft ihn mit `normal`. `GraphMutateInputSchema` hat kein Feld für den Modus.
- `src/surface/sysml-verbs.ts`: `import-sysml` ruft `mutiereAmGate` mit `import`. Die Zusammenfassung trägt unter
  `gate.angenommen` die neu eingeführten error der Art `inhalt`. Eine Kante, die der Import mehrfach liefert, zählt
  einmal: Mehrere Teile derselben Definition ergeben dieselbe compose-Kante.
- `docs/project/systemmodell-in-bildern.html`: Regelkatalog 54.3.0 (contracts 12.20.0); der Katalog-Test war damit rot.
- Modell: `FUNC-graph-mutate-tool` ist an `mutiereAmGate` gebunden (vorher an die Hülle `graph_mutate`). Neu sind
  `SCHEMA-mutate-input` (GraphMutateInputSchema) mit erzeugtem Vertragstest und `FLOW-mutate-call` von
  `FUNC-bind-tools` zum Rumpf; die Commit-Prüfung RC-12/RC-13 verlangt diese Kanten.
- contracts ^12.20.0, @sigloch/sysml ^0.1.3. Der Vertragstest von SCHEMA-import-sysml-summary ist neu erzeugt.

Smoke-Test `import-sysml omg/SimpleVehicleModel.sysml --apply` in einem frischen Repo: 99 Knoten und 55 Kanten
angelegt, gleich im Snapshot. 383 Befunde des Imports, angenommen R-01 an 4 REQ, applied true. Ein zweiter Lauf legt
nichts an.

### Dateigrenze überschritten

11 Dateien von Hand statt 10, dazu 4 erzeugte: package-lock.json, tests/typbindung/bindungen.ts und zwei Vertragstests.
Ein grüner Schnitt war möglich: der Nachzug auf contracts 12.20.0 mit der Seite systemmodell-in-bildern (Regelkatalog
54.3.0) als eigener CR. Ich habe ihn nicht gezogen. Das ist eine Abweichung ohne Ausnahmegrund nach FAQ
cr-dateigrenze-ausnahme. Gemeldet an den Koordinator.

### Beobachtung

`npm run verify:model` lief zweimal ohne Meldung unvollständig: 445 von 457 und 444 von 456 Tests, eine Datei mit
12 Tests fehlte, ohne FAIL-Zeile. Beide Wiederholungen liefen vollständig grün. Die Ursache ist nicht geklärt.

## Modell

`REQ-import-red-mode` mit `TEST-import-red-mode`, erfüllt von `FUNC-import-sysml-verb`.

## Akzeptanz (Tests rot zuerst)

- Import einer Quelle, die nur R-01 neu einführt: Trockenlauf meldet R-01, blockt nicht. `--apply` schreibt, und der
  Graph trägt R-01 danach.
- Import einer Quelle mit einem Grammatikfehler (R-18): blockt, nichts geschrieben.
- `graph_mutate` (MCP) mit demselben Batch blockt an R-01 wie heute. Das Eingabeschema des Werkzeugs hat kein Feld
  für den Modus, ein solches Feld wird abgelehnt.
- Nach dem Import: Eine Mutation ohne neuen Befund läuft durch, eine mit neuem R-01 blockt.

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Blockt ein Inhaltsfehler der Quelle den Import? | Nein. Nur die Art `grammatik` (und STRUCT) blockt im Modus `import`; die Befunde stehen danach rot im Graphen. | Autor 2026-12-04 („a) mit dieser Grenze“), über CR-SM-471. |
| Blockt ein error mit unbekannter ruleId im Modus import? | Ja (fail closed), mit eigenem Test. | Koordinator CR-SM-471, 2026-12-04. |
| Woher kommen die Testquellen? | Eigene kleine SysML-Texte unter tests/fixtures, kein OMG-Text (EPL) im Repo. Der OMG-Lauf `import-sysml omg/SimpleVehicleModel.sysml` in sysml-fundus läuft nur als Smoke-Test, mit Zahlen im Bericht. | Koordinator CR-SM-471, 2026-12-04. |
| Wer darf den Modus setzen? | Nur die Import-Verben; `graph_mutate` und jeder andere Schreibweg nicht. | Kein zweiter Weg am Gate (FAQ zweiter-weg-verboten). |

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/dev/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
