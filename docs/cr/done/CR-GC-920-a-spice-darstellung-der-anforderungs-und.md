# CR-GC-920: A-SPICE-Darstellung der Anforderungs- und Teststufen

**Status:** 🟠 Open — Diskussion mit dem Autor vor der Umsetzung
**Typ:** aus Item ITEM-2026-1322 (idea)
**Erstellt:** 2026-11-12
**Item:** bok/items/ITEM-2026-1322.json (Lane: code)
**Folge-CR:** CR-GC-921 (RTM) nutzt die Zuordnung aus diesem CR.

---

**Bezug:** Analyse des Fachgespraechs vom 2026-11-10 (Gespraechspartner aus der Automobil-Systementwicklung;
Begriffe und Ebenen ohne Normbezug waren der Hauptgrund fuer 40 Minuten Missverstaendnis).
Normtext: Automotive SPICE PAM 4.0 (VDA QMC, 2023-12).

## Befund

Automotive SPICE erzeugt Anforderungen (Arbeitsprodukt 17-00) nur in SYS.1, SYS.2, SWE.1 und HWE.1.
Architektur (SYS.3, SWE.2) und Feinentwurf (SWE.3) sind keine Anforderungsebenen. Die Teststufen
verbinden je eine linke mit einer rechten Seite des V.

| Anforderung (links) | Quelle im Modell | Pruefung (rechts) |
|---|---|---|
| SYS.1 Stakeholder-Anforderung | ausserhalb des Graphen: Item, CR-Text, importiertes Dokument | VAL.1 Validierung |
| SYS.2 Systemanforderung | REQ unter SYS oder UC | SYS.5 Systemverifikation |
| — (SYS.3 Architektur) | FCHAIN, MOD der obersten Ebene als Erfueller | SYS.4 Integrationsverifikation |
| SWE.1 / HWE.1 abgeleitete Anforderung | REQ unter einer REQ, erfuellt von FUNC oder MOD | SWE.6 / HWE.4, darunter SWE.5 Komponente, SWE.4 Unit |

Heute weichen zwei Stellen davon ab:

- **Testuebersicht** (`docs/views/testconcept.md`, CR-GC-762): stimmt mit der rechten Seite ueberein.
- **RTM** (`docs/views/rtm.md`, CR-GC-317/318): nennt eine UC-Anforderung „funktional (SWE.1)"
  (richtig: SYS.2, der UC gliedert sie nur), fuehrt „Architektur (SYS.3 · SWE.2)" und
  „Entwurf (SWE.3)" als Anforderungsebenen und haelt MOD und FUNC auf einer Ebene, die Tests aber
  auf zwei Stufen.

Die Zuordnung steht zweimal im Code: `levelsOfTest` und `reqLevels` in `src/projections/helpers.ts`,
die Bezeichnungen in `src/projections/incose.ts`.

## Zur Diskussion (Entscheidung des Autors noetig)

1. **Ins Artefakt aufnehmen?** „Das Systemmodell in Bildern" (claude.ai) erklaert die Elemente ohne
   Normbezug. Eine V-Darstellung dort traegt die Zuordnung zu den Leuten, die das Modell lesen, nicht nur
   zu Pruefern. Dagegen: das Artefakt ist eine Erklaerung, keine Sicht aus dem Modell, und
   veraltet, wenn sich die Zuordnung aendert.
2. **Wo im Repo?** Als Kopf der Testuebersicht, als Kopf der RTM (CR-GC-921), oder als eigene Sicht.
   Eine eigene Sicht waere die fuenfzehnte.
3. **SYS.1 zeigen?** Die Zeile hat keinen Traeger im Graphen. Mit Verweis auf die Quelle
   (Item, CR, `import-doc`) oder weglassen.
4. **HWE zeigen?** Kein Modell der Familie modelliert heute Hardware als eigene Ebene; sirail hat
   Hardware-Module. Spalte immer zeigen oder nur, wenn ein MOD Hardware ist.

## Entscheidungen

Getroffen vom Autor am 2026-12-08, Frage 1 bis 4 oben.

| Frage | Festlegung | Begruendung |
|---|---|---|
| 1. Ort der V-Darstellung | Kopf der RTM (`rtm.md`, gebaut in CR-GC-921); zusaetzlich im Artefakt „Das Systemmodell in Bildern", eingefuegt von der Arbeitsvorbereitung aus dem Abschnitt „Für das Artefakt" | Die RTM zeigt die Anforderungsebenen; das Artefakt traegt die Zuordnung zu den Lesern des Modells |
| 2. Eigene Sicht oder Testuebersicht | Keine eigene Sicht, nicht im Kopf der Testuebersicht; die Testuebersicht liest nur ihre Bezeichnungen aus der Tabelle, ihre Zahlen bleiben gleich | Keine fuenfzehnte Sicht |
| 3. SYS.1 zeigen | SYS.1 (Stakeholder-Anforderung, geprueft durch VAL.1) = UC und REQ direkt unter SYS; SYS.2 (Systemanforderung, geprueft durch SYS.5) = REQ unter einem UC; SWE.1 / HWE.1 (abgeleitet) = REQ unter einer REQ; die Ebene kommt nur aus `compose` | Eine REQ unter SYS, die eine Loesung statt eines Beduerfnisses ist, steht unter SYS.1; das macht den Modellfehler sichtbar, die Sicht korrigiert ihn nicht |
| 4. HWE zeigen | Immer, bei einem Modell ohne Hardware mit 0; ohne Merkmal fuer Hardware am MOD entsteht kein neues Attribut | Der CR nennt, woran Hardware heute erkennbar waere, und zaehlt 0 |

## Zielbild

- **Eine** Zuordnungstabelle im Code (Anforderungsebene, Traeger im Modell, Teststufe), aus der
  Testuebersicht und RTM ihre Bezeichnungen lesen. Die zweite Stelle entfaellt.
- Die V-Darstellung als Kopf der RTM (CR-GC-921), aus dem Modell erzeugt, mit Zahlen je Zeile.

## Für das Artefakt

V-Darstellung für „Das Systemmodell in Bildern". Zahlen aus graphcode am 2026-12-08 (`rtm.md` und
`testconcept.md`, erzeugt aus `docs/graph/graphcode.graph.json`, 321 REQ, 9 UC).
Normquelle: Automotive SPICE PAM 4.0 (VDA QMC, 2023-12).

Anforderungsebenen (Kopftabelle der RTM):

| Linke Seite: Anforderung | Träger im Modell | Zahl | mit TEST | bestanden | Rechte Seite: Prüfung |
|---|---|---|---|---|---|
| SYS.1 Stakeholder-Anforderung | UC und REQ mit `compose` von SYS | 9 UC · 33 REQ | 33 | 7 | VAL.1 Validierung |
| SYS.2 Systemanforderung | REQ mit `compose` von UC | 48 REQ | 48 | 10 | SYS.5 Systemverifikation |
| SWE.1 abgeleitete Software-Anforderung | REQ mit `compose` von REQ | 191 REQ | 191 | 46 | SWE.6 Software-Verifikation |
| HWE.1 abgeleitete Hardware-Anforderung | REQ unter REQ an einem Hardware-MOD | 0 REQ | 0 | 0 | HWE.4 Hardware-Verifikation |
| ohne Herkunft (Modellbefund) | kein `compose` von SYS, UC oder REQ | 49 REQ | 49 | 20 | — |

„bestanden" heißt: Jeder TEST der REQ hat im letzten gemeldeten Lauf `passed`. Die Zahl hängt am Stand der
Testmeldungen im Store.

Mittlere Stufen des V (keine Anforderungsebenen; Zahlen aus der Testübersicht):

| Linke Seite: Entwurf | Träger im Modell | Zahl | Rechte Seite: Prüfung | Tests | Abdeckung |
|---|---|---|---|---|---|
| SYS.3 Systemarchitektur | FCHAIN, SCHEMA | 360 Verbindungen · 113 SCHEMA | SYS.4 Integrationsverifikation | 44 · 143 | 218 von 360 Verbindungen · 111 von 113 SCHEMA |
| SWE.2 Software-Architektur | MOD | 7 MOD | SWE.5 Komponente | 54 | 6 von 7 MOD |
| SWE.3 Feinentwurf | FUNC | 124 FUNC | SWE.4 Unit | 147 | 124 von 124 FUNC |

## Im Bau entschieden

1. **Ort der Tabelle:** `src/projections/aspice.ts`, zwei Teile: Anforderungsebenen (`REQ_EBENEN`) und
   Verifikationsstufen (`VERIFIKATIONSSTUFEN`). `TestLevel` ist aus deren Schlüsseln abgeleitet;
   `levelsOfTest` liest ihn von dort. Die drei Texte `rtmLevel*` in `frame-texts.ts` sind gelöscht.
2. **Prüfung „keine Bezeichnung außerhalb der Tabelle":** `tests/aspice-zuordnung.test.ts` sucht in
   jeder `.ts`-Datei unter `src/` das Muster `SYS.n`, `SWE.n`, `HWE.n`, `VAL.n` und lässt es nur in
   `aspice.ts` zu, auch in Kommentaren.
3. **Hardware erkennbar:** Am MOD gibt es heute kein Merkmal für Hardware; weder graphcode (7 MOD)
   noch sirail (12 MOD) tragen eines. Erkennbar wäre es am `realRef` eines MOD, der auf eine
   CAD-Datei statt auf Code zeigt: Die Ontologie (`RealRefSchema` in `@sigloch/contracts/se`) nennt
   „physical MOD → CAD". Kein Modell der Familie setzt das. Die RTM zählt HWE.1 deshalb mit 0.
4. **Testübersicht und RTM zählen nach verschiedenen Regeln.** Die Testübersicht behält ihre Zahlen
   (Entscheidung 2): Ein Test einer REQ unter SYS zählt dort als SYS.5. Die RTM paart dieselbe REQ als
   SYS.1 mit VAL.1 (Entscheidung 3). Die Bezeichnungen kommen in beiden aus derselben Tabelle; die
   Zuordnung der Tests weicht ab. Offen an den Autor, siehe Abschlussbericht.
5. **Namen ohne doppelte Klammer:** „abgeleitete Software-Anforderung (SWE.1)", nicht
   „abgeleitete Anforderung (Software) (SWE.1)".

## Umfang laut graph_impact

Träger `FUNC-export-markdown`; `graph_impact` (Tiefe 1) am 2026-12-08: 14 Knoten, 18 Kanten, drei
Wirkketten (`FCHAIN-doc-export`, `FCHAIN-render-document`, `FCHAIN-snapshot-freshness`), Rand
`FUNC-graph-export-snapshot` und `FUNC-render-verb`. Kein Modellelement gelöscht. Neu im Modell:
`REQ-aspice-zuordnung` (`compose` von `REQ-modellaustausch`, `satisfy` von `FUNC-export-markdown`) mit
`TEST-aspice-zuordnung`. Code: `src/projections/aspice.ts` (neu), `helpers.ts`, `incose.ts`,
`frame-texts.ts`, `tests/aspice-zuordnung.test.ts` (neu), `tests/views.auditor.test.ts`.

## Akzeptanz

- [x] Entscheidungen 1 bis 4 hier festgehalten.
- [x] Eine Zuordnungstabelle im Code; `levelsOfTest` und die RTM lesen sie; ein Test prueft, dass
      keine Bezeichnung ausserhalb der Tabelle steht.
- [x] Testuebersicht unveraendert in den Zahlen, Bezeichnungen aus der Tabelle
      (`tests/exporter.test.ts` unverändert grün).
- [x] Artefakt: die V-Tabelle steht oben unter „Für das Artefakt"; das Einfügen macht die Arbeitsvorbereitung.
