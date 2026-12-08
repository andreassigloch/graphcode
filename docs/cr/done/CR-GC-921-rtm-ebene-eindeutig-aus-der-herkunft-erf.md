# CR-GC-921: RTM — Ebene eindeutig aus der Herkunft, Erfueller als Spalte

**Status:** 🟠 Open — startet nach CR-GC-918 und CR-GC-920
**Typ:** aus Item ITEM-2026-1323 (idea)
**Erstellt:** 2026-11-12
**Item:** bok/items/ITEM-2026-1323.json (Lane: code)

---

**Bezug:** Analyse des Fachgespraechs vom 2026-11-10 („Traceability versteht man nicht mehr");
`SPIKE-GC-ein-erfueller-je-req-RESULTS` (graphanalyze/docs/spikes).
Entscheidung des Autors 2026-11-12: die Ebene einer Anforderung muss eindeutig sein.

## Befund

`reqLevels` (`src/projections/helpers.ts`) leitet die Ebene aus zwei verschiedenen Kanten ab:
`compose` sagt, woher die Anforderung kommt; `satisfy` sagt, wer sie erfuellt. Fast jede REQ hat beide,
also zwei Ebenen. Gezaehlt in `docs/views/rtm.md` am 2026-11-12: 26 von 202 REQ stehen auf einer Ebene,
176 auf zwei bis vier, 43 zugleich auf „System" und „Entwurf". Dieselbe REQ erscheint dann in
mehreren Abschnitten, und die RTM zeigt nicht, wo eine Anforderung zu Hause ist.

Die `satisfy`-Kante kam mit CR-GC-318 dazu, weil `compose` allein 68 REQ als „ohne Ebene" meldete.
Nach CR-GC-918 hat jede REQ genau einen Erfueller; als Spalte ist er eindeutig.

## Zielbild

1. **Ebene nur aus `compose`**, transitiv ueber REQ: SYS oder UC ergibt SYS.2, eine REQ unter einer
   REQ ist abgeleitet (SWE.1 / HWE.1). Die Bezeichnungen kommen aus der Zuordnungstabelle von
   CR-GC-920. Der `satisfy`-Zweig in `reqLevels` entfaellt.
2. **Spalte „erfuellt von"** mit dem einen Erfueller und seiner Ebene im Funktions- oder Modulbaum.
3. **Kopftabelle**: je Ebene Zahl der REQ, davon mit TEST, davon bestanden, und die gepaarte Teststufe.
4. **REQ ohne Herkunft** (kein `compose` von SYS, UC oder REQ) stehen in einem eigenen Abschnitt mit
   Zahl, statt still zu fehlen. Im Modell vom 2026-11-12: 8 REQ.

Die Ebenen und ihre Bezeichnungen folgen den Entscheidungen des Autors vom 2026-12-08 in CR-GC-920:
SYS.1 = UC und REQ direkt unter SYS, SYS.2 = REQ unter einem UC, SWE.1 / HWE.1 = REQ unter einer REQ.
Das ersetzt Punkt 1 oben („SYS oder UC ergibt SYS.2").

## Entscheidungen

keine

Die Festlegungen des Autors zu den Ebenen stehen in CR-GC-920, Abschnitt „Entscheidungen".

## Im Bau entschieden

1. **Mehrere Eltern:** Die oberste Ebene gewinnt (SYS.1 vor SYS.2 vor SWE.1). Im Modell betrifft das
   5 REQ unter SYS und UC zugleich; sie stehen unter SYS.1.
2. **REQ unter REQ:** SWE.1 nur, wenn die Kette über `compose` von REQ zu REQ eine REQ mit Elternteil SYS
   oder UC erreicht. Endet die Kette ohne SYS oder UC, steht die REQ unter „ohne Herkunft".
3. **MS als Elternteil zählt nicht.** Eine REQ nur unter einem MS steht unter „ohne Herkunft" (Auftrag des Autors).
4. **HWE.1 immer 0:** kein Merkmal für Hardware am MOD (CR-GC-920, „Im Bau entschieden", Punkt 3).
5. **„bestanden"** heißt: Die REQ hat mindestens einen TEST, und jeder ihrer TEST hat `testResult` = `passed`
   (jeder `testRefs`-Eintrag `passed`).
6. **„erfüllt von"** nennt jeden `satisfy`-Erfüller mit seiner Lage: FUNC und MOD mit Ebene im Funktions- bzw.
   Modulbaum (1 + Zahl der `compose`-Vorfahren desselben Typs), FCHAIN als Wirkkette, SYS als System. Hat eine
   REQ mehrere Erfüller, stehen alle in der Zelle.
7. **`renderRtm` zieht nach `src/projections/rtm.ts` um**, weil `incose.ts` mit der Kopftabelle über
   500 Zeilen gekommen wäre. `reqLevels` und `ReqLevel` sind gelöscht; `reqEbene` in `helpers.ts`
   ersetzt sie ohne `satisfy`-Parameter.
8. **Zahl „ohne Herkunft" 49 statt 8:** Die 8 vom 2026-11-12 zählten nach der alten Regel, die `satisfy`
   mitlas. Nach der Regel des Autors stehen 44 REQ ohne jedes `compose` und 5 REQ nur unter einem MS dort.
   Die Sicht zeigt den Modellbefund; sie korrigiert ihn nicht.
9. **Dateigrenze:** neun Code-Dateien (sechs unter `src/`, drei Tests). Dazu kommen der Snapshot
   `docs/graph/graphcode.graph.json`, die Messdatei `scripts/model-test-set.json` und dieser CR-Text;
   Snapshot und Messdatei sind erzeugt.
10. **Rot gesehen:** In der Regel UC auf SWE.1 verfälscht, meldet `tests/rtm-ebene.test.ts` die REQ unter UC
    im falschen Abschnitt; danach Regel zurückgesetzt, grün.

## Umfang laut graph_impact

Träger `FUNC-export-markdown`; `graph_impact` (Tiefe 1) am 2026-12-08: 14 Knoten, 18 Kanten, drei
Wirkketten, Rand `FUNC-graph-export-snapshot` und `FUNC-render-verb`. Kein Modellelement gelöscht; gelöscht
sind die Code-Symbole `reqLevels`, `ReqLevel` und `rtmGruppeLabel`, ohne Aufrufer (grep über `src`, `tests`,
`scripts`, `bin`). Neu im Modell: `REQ-rtm-ebene-aus-compose` (`compose` von `REQ-modellaustausch`,
`satisfy` von `FUNC-export-markdown`) mit `TEST-rtm-ebene`. Code: `src/projections/rtm.ts` (neu),
`helpers.ts`, `incose.ts`, `exporter.ts`, `frame-texts.ts`, `aspice.ts`, `tests/rtm-ebene.test.ts` (neu),
`tests/views.auditor.test.ts`, `tests/aspice-zuordnung.test.ts`.

## Akzeptanz

- [x] Jede REQ erscheint in genau einem Abschnitt der RTM (Test am erzeugten Markdown).
- [x] Die Zahlen der Kopftabelle stimmen mit den Abschnitten ueberein (Test).
- [x] Keine REQ mit zwei Ebenen; REQ ohne Herkunft im eigenen Abschnitt.
- [x] `reqLevels` liest kein `satisfy` mehr; ersetzt durch `reqEbene`, alle Aufrufer per grep umgestellt.
- [x] `npm run verify:code` gruen (Pre-commit, Spur CODE), `rtm.md` neu erzeugt.
