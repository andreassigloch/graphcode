# CR-GC-1114: Testuebersicht folgt der Zuordnung der RTM

**Erstellt:** 2026-12-08
Entscheidung des Autors 2026-12-08 zu CR-GC-920

---

**Bezug:** CR-GC-920 (Zuordnungstabelle), CR-GC-921 (RTM-Ebene nur aus `compose`).
Entscheidung des Autors vom 2026-12-08 auf die offene Frage aus CR-GC-920, „Im Bau entschieden", Punkt 4.

## Befund

Testübersicht und RTM ordnen Tests nach verschiedenen Regeln zu. Die RTM paart eine REQ direkt unter SYS
als SYS.1 mit VAL.1. Die Testübersicht zählt einen Test derselben REQ als SYS.5 (Systemverifikation) und
eine REQ unter einem UC als SWE.6. Die Bezeichnungen kommen aus derselben Tabelle, die Zuordnung nicht.

## Zielbild

Eine Zuordnung für beide Sichten, nur in `src/projections/aspice.ts`:

- Test einer REQ direkt unter SYS (SYS.1) zählt als VAL.1.
- Test einer REQ unter einem UC (SYS.2) zählt als SYS.5.
- Test einer REQ unter einer REQ (SWE.1 / HWE.1) zählt als SWE.6 / HWE.4.
- Die Stufen aus der Lage des Erfüllers (FCHAIN, MOD, FUNC) und am SCHEMA bleiben.
- Die Ebene der REQ kommt aus `reqEbene`, wie in der RTM.

Die Zahlen der Testübersicht ändern sich; der CR nennt alt und neu.

## Akzeptanz

- [x] `levelsOfTest` liest die Ebene der REQ über `reqEbene` und die Stufe je Ebene aus `aspice.ts`.
- [x] Ein Test prüft: Für jede Anforderungsebene zählt die Testübersicht dieselben REQ wie die RTM
      (`tests/testuebersicht-folgt-rtm.test.ts`).
- [x] Testübersicht neu erzeugt, Zahlen alt und neu unten.
- [x] Volle Suite grün.

## Zahlen alt und neu

Beide aus demselben Snapshot (Stand nach CR-GC-921, vor CR-GC-1115), alt mit dem Code von CR-GC-921, neu mit
dem Code dieses CR.

| Zeile alt | Tests alt | Abdeckung alt | Zeile neu | Tests neu | Abdeckung neu |
|---|---|---|---|---|---|
| Validation (VAL.1), Element UC (9) | 1 | 1 von 9 UC durchgespielt | Validation (VAL.1), Element SYS.1 · UC (9) · REQ (33) | 43 | 33 von 33 Stakeholder-Anforderungen |
| System (SYS.5), Element SYS (1) | 46 | 35 von 35 Systemanforderungen (REQ unter SYS) | System (SYS.5), Element REQ (48) | 58 | 48 von 48 Systemanforderungen · 9 von 9 UC |
| Use-case (SWE.6 · HWE.4), Element UC (9) | 63 | 9 von 9 UC | Derived requirement (SWE.6 · HWE.4), Element REQ (191) | 154 | 191 von 191 abgeleiteten Anforderungen |
| Integration, Interface, Module, Function | 44 · 143 · 54 · 147 | unverändert | dieselben | 44 · 143 · 54 · 147 | unverändert |
| (no position) | 8 | 8 ohne Lage | (no position) | 0 | ✓ |

Nach CR-GC-1115 (49 REQ eingehängt) zählt „Derived requirement" 241 REQ und 185 Tests; Validation und System
bleiben bei 43 und 58 Tests.

## Umfang

`src/projections/aspice.ts`, `src/projections/helpers.ts`, `src/projections/incose.ts`, `tests/exporter.test.ts`,
`tests/testuebersicht-folgt-rtm.test.ts` (neu), `scripts/model-test-set.json` (Messung).

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Nach welcher Regel ordnet die Testübersicht einen Test ein? | Nach derselben Anforderungsebene wie die RTM (`reqEbene`, nur aus `compose`): SYS.1 → VAL.1, SYS.2 → SYS.5, SWE.1 / HWE.1 → SWE.6 / HWE.4; die Zuordnung steht nur in `aspice.ts` (`REQ_EBENEN[..].stufe`) | Entscheidung des Autors vom 2026-12-08: eine Zuordnung für beide Sichten |

## Im Bau entschieden

1. **`satisfy` vom SYS gibt keine Stufe mehr.** Der Zweig „SYS erfüllt die REQ → Systemverifikation" ist
   gelöscht, weil die Ebene nur aus `compose` kommt. Die Stufen aus dem Erfüller FUNC, MOD und FCHAIN bleiben;
   sie sind Entwurfsstufen, keine Anforderungsebenen.
2. **Die alte Validierung ist gelöscht.** Ein UC galt als „durchgespielt", wenn er eine REQ trug, die das SYS
   erfüllte. Validation zählt jetzt die Tests der REQ auf SYS.1. Die UC-Abdeckung (UC mit verifizierter REQ)
   steht in der System-Zeile.
3. **Zeile „Use-case" heißt „Derived requirement"**, weil sie jetzt die REQ unter einer REQ zählt.
4. **Die REQ dieses CR hängt unter `REQ-modellaustausch`**, nicht unter `REQ-aspice-zuordnung`: Diese erfüllt
   selbst `FUNC-export-markdown`, und das Gate meldete RD-02 (Eltern-REQ mit eigenem Erfüller). Der Zug ist
   zurückgenommen und neu gesetzt.
5. **Rot gesehen:** Teil (a) von `tests/testuebersicht-folgt-rtm.test.ts` lief gegen den alten `levelsOfTest`
   rot: Die REQ unter SYS landete in der System-Zeile.
6. **Snapshot im Commit:** Der Pre-commit-Hook nahm `docs/graph/graphcode.graph.json` in den Code-Commit;
   der Snapshot trug zu dem Zeitpunkt schon die Kanten von CR-GC-1115.

## Umfang laut `graph_impact`

Träger `FUNC-export-markdown` (14 Knoten, 18 Kanten bei Tiefe 1, siehe CR-GC-920). Kein Modellelement
gelöscht. Neu: `REQ-testuebersicht-folgt-rtm` (`compose` von `REQ-modellaustausch`, `satisfy` von
`FUNC-export-markdown`) mit `TEST-testuebersicht-folgt-rtm`. Gelöschte Code-Pfade: der `satisfy`-Zweig vom SYS
in `levelsOfTest` und die Validierung über `durchspielReqs`.
