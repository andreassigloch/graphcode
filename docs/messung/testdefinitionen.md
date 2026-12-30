# Testdefinitionen

Frage, Aufbau und Kriterium je Test `T-…`. `npm run messung` liest die Tabelle und schreibt den Stand nach [`stand.md`](stand.md);
die Größen stehen in [`kennzahlen.md`](kennzahlen.md). Hier steht nur, was gemessen wird. Regeln stehen im Regelkatalog, Vorgehen in den Skills.

## 1 Gemeinsame Regeln

Jeder Test nennt: **Frage** · **Aufbau** (Rig, Skript oder Unit-Test) · **Kriterium** (bestanden,
wenn …) · **Demo** (ein Befehl oder eine Szene am
Demo-Projekt, an der ein Außenstehender den Claim sieht). Ein Test ohne Demo ist nachgewiesen, aber nicht
vorführbar — für die DoD zählt er als offen (§1). Alle Schwellen sind vom Autor bestätigt.

Ein Test kann auf mehrere Abschnitte einzahlen. Er steht unter dem Abschnitt, dessen Claim er
zuerst prüft; die DoD der anderen verweist auf ihn.

- Messung nur über `openMeasured` mit Stempel; ohne Stempel keine Zahl.
- Ein Lauf je Arm ist ein Einzelwert, kein Urteil. Aussagen über Arme erst ab **N ≥ 3** je Arm; die Läufe
  kommen über die Zeit dazu.
- Streut die unterscheidende Größe nicht, ist das Ergebnis **blind**, nicht „bestanden" (`discriminate`).
- Eine Widerlegung zählt nur mit Positivkontrolle; eine Null zählt nur, wenn die Regel ausgewertet wurde.
- Eine Architektur-Kennzahl gilt erst, wenn sie ein **Known-Answer-Set** richtig rankt.
- **Vier Gegenproben vor jedem Befund:**
  **G1** die Alternative auch dann messen, wenn man die Antwort zu kennen glaubt ·
  **G2** die naheliegende Erklärung gegen die eigenen Daten halten ·
  **G3** den Schaden eingrenzen, nicht nur nachweisen ·
  **G4** prüfen, ob das Werkzeug die Frage überhaupt beantworten kann.

## 2 Faustregel Effizienz (T-E5)

Beide Arme zahlen für ihre **ganze** Lieferung, Code plus Spezifikation:

```
K_geführt = K_Code,geführt + E_Modell × k_El
K_frei    = K_Code,frei    + (Z_Doku / 4) × p_out / a_out
```

| Größe | Bedeutung |
|---|---|
| `E_Modell` | Elemente des Modells, das der geführte Arm nutzt |
| `k_El` | Kosten je autoriertem Element |
| `Z_Doku` | Zeichen der Dokumente, die graphcode aus dem Modell rendert |
| `p_out` | Preis je Ausgabe-Token |
| `a_out` | Anteil der Ausgabe an den Gesamtkosten eines Schreiblaufs |

Der Kostentreiber ist die **Zahl der Turns mal Kontextgröße**, nicht das Modell an sich. Hebel: weniger
Graph-Turns, kleinerer Dauerkontext, weniger Reparaturschleifen im Code.

## 3 Tests

Den Stand der S1-Tests nennt `docs/messung/stand.md`, erzeugt von `npm run messung`.

#### Verstehen (§2)

| Test | Frage | Aufbau | Kriterium |
|---|---|---|---|
| **T-V1** Blackbox-Breite | Hat jede Ebene 7 ± 2 Kinder? | `rules_get_violations` RD-04/RD-05, Band 3–9 | 0 Befunde auf allen Ebenen |
| **T-V2** Vertragsrand | Ist der Rand jeder Blackbox schmal? | BW-02, R-04, CR-01; `scripts/randbreiten.mjs` | Messung, vorerst ohne Ziel (Autor, 24.12.2026, CR-GC-1175); BW-02 und R-04 unverändert |
| **T-V3** Vier Fragen | Ist jede der vier Fragen beantwortet? | `graph_readiness`: Stufen und Marken; im Rig am Nachbau aus dem Audit | die Marken SRR, PDR, CDR und TRR sind erreicht |
| **T-V4** Kopplung Modell ↔ Code | Ist das Modell zu 100 % gekoppelt, ohne ein Abbild des ganzen Codes zu sein? | RC-01…RC-09, R-19/R-20/R-26/R-32; `scripts/grenzmenge.mjs` | Marke Bau erreicht, Bindungsquote 100 %, Grenzmenge 100 % modelliert (Funktion, Klasse, Zod-Schema, Typ nach Deklaration; feste Werte ausgenommen; Sicht auf gebundenen Vertrag gedeckt; Funktion oder Klasse mit gebundener Methode gedeckt; Symbole der Liste `scripts/grenzmenge-nicht-pflichtig.json` ausgenommen, bis die Folge-CRs von CR-GC-1175 sie abgebaut haben) |
| **T-V5** Struktur gegen die Referenz | Trägt ein Greenfield-Lauf alle Ebenen, die die Referenz trägt? | graphanalyze `auswertung/verhalten.mjs` (`struktur`) | kein tragendes Muster des Golden fehlt in allen Läufen; Wirkketten mit genau einer FUNC ≤ 20 % |

#### Nachweis (§2)

| Test | Frage | Aufbau | Kriterium |
|---|---|---|---|
| **T-N1** Dokumentanteil der Normen | Welche Norm-Anforderungen sind dokument-belegbar, und deckt graphcode sie? | `SPIKE-GC-norm-dokumentanteil-RESULTS` (privates Messarchiv) | jede der 10 Anforderungsklassen ist `ja` oder als Lücke benannt |
| **T-N2** Nachweis deterministisch | Werden Traceability und Konsistenz aus dem Modell geprüft statt behauptet? | R-18, R-02/R-05/UC-01/R-21, R-19/R-20, RC-01…09, `graph_test_ingest` | RTM und VCRM ohne Lücke; Bindung 100 %; Ergebnisse aus echten Läufen |
| **T-N3** Gegenprobe freies Frontier-Modell | Kann ein frei laufendes Modell dieselben Nachweise erbringen? | freier Arm mit Auftrag RTM und VCRM, per `se:import-doc` gegen dieselben Regeln | Traceability und Konsistenz sind aus seinen Artefakten deterministisch prüfbar |

#### Managen (§3)

| Test | Frage | Aufbau | Kriterium |
|---|---|---|---|
| **T-M1** Unterbinden | Hält das Gate jeden Verstoß aus der DB? | Gate-Unit-Tests; Replay eines Fremdlaufs gegen das Audit | kein blockierender Verstoß in der DB; kein Zug meldet `E=0`, während der Graph Errors trägt |
| **T-M2** Steuern im Lauf | Konvergiert ein Greenfield-Lauf zur implementierungsreifen Spezifikation? | Rig in graphanalyze, Stufe `modellieren` | Ablehnungen fallen; Marken SRR und PDR erreicht; Steuerwert ≤ 1 |
| **T-M3** Steuern über die Historie | Kommt die Arbeit am Modell voran? | Verlauf aus `graph_readiness` | Fehler bleiben 0; eine erreichte Marke fällt nicht zurück; die Befunde je Stufe ohne Plan fallen oder sind abgenommen |
| **T-M4** Kausalität | Wirkt ein verschobenes Budget der Policy auf das Gate-Urteil? | `tests/steering.steer-causality.test.ts` | 12/12 Prüfungen grün, 3 Rotkontrollen schlagen an |
| **T-M5** Empfehlen | Erreichen Empfehlungen den Agenten und sind sie anwendbar? | Audit der Aufrufe `graph_suggest`; graphanalyze `auswertung/schatten-suggest.mjs`; `offenePunkte` je Zug im Rig | ≥ 1 angewandte Empfehlung je Lauf; jede Steuerregel hat Vorschlagssatz und Fix-Vorlage |
| **T-M6** Reihenfolge blockt nie | Darf der Nutzer Ebenen überspringen? | Gate-Test: MOD/FUNC ohne UC anlegen | Verdict ≠ `error`, Warnungen erlaubt |

#### Effizienz (§4)

**Wie gemessen wird.** Zwei Stellgrößen, eine je Messung: Schnittgröße und Kontextrezept (§4). Drei Wirkgrößen,
keine allein: Menge (Elemente), Qualität (Blindurteil, T-E10), Kosten (Turns und Wiederlesen, §2). Die
Readiness trennt die Arme nicht.

| Test | Frage | Aufbau | Kriterium |
|---|---|---|---|
| **T-E1** Graph statt Grep | Nutzt der Agent den Graphen, wo der Graph die Antwort hat? | S1: `scripts/cr-messung.mjs` je Commit, Anteil der CRs mit Löschung, die `graph_impact` riefen. Je CR auf Abruf: `scripts/retro-kpi.mjs`, Graph-Leseaufrufe gegen Suchoperationen | ohne Schwelle: der Anteil ist ausgewiesen, und jede Suche, die der Graph beantwortet hätte, ist als Potenzial ausgewiesen |
| **T-E2** Whitebox-Kontext | Enthält die Whitebox (`graph_impact`, Tiefe 1) die geänderten Nachbarn des Umfangs? Wie viele Anhängepunkte (bestehender Knoten, gleicher Inhalt, nur neue Kanten) wählte der CR außerhalb der Whitebox? | `scripts/whitebox-messung.mjs`, Ground Truth aus dem git-Diff; Laufstempel in `testRefs`, CR- und MS-Knoten und der Umfang selbst zählen nicht; gelöschte Knoten gehören zum Umfang | Urteil: 100 % der geänderten Knoten außerhalb des Umfangs in W bei \|W\|/\|G\| ≤ 0,05. Anhängepunkte: Zahl, ohne Schwelle |
| **T-E3** Lokal ≈ Frontier (Modell) | Nivelliert der Graph den Modellunterschied beim interaktiven Modellieren? | Rig in graphanalyze: Nutzer-Simulator, Arme `lokal` (qwen3.8, OpenCode) und `frontier` (Opus, Claude Code), Stufe `modellieren` | in dieser Rangfolge: **1.** jeder lokale Lauf erreicht das Ziel der Stufe · **2.** das Blindurteil trennt die Arme nicht · **3.** Zeit bis zum Ziel als Faktor lokal zu Frontier; Faktor 2 gilt als sehr gut, keine Bestehensschwelle |
| **T-E4** Lokal ≈ Frontier (Code) | Dasselbe bis zum Code? | Rig in graphanalyze, Stufe `bauen`, beide Arme | Rangfolge wie T-E3; Ziel der Stufe ist die Marke Bau |
| **T-E5** Normalisierte Effizienz | Ist die geführte Lieferung billiger als die freie? | Faustregel §2; kein Aufbau | `K_geführt ≤ K_frei` bei gleicher Abnahme |
| **T-E6** Kipppunkt des Kontexts | Ab welcher Kürzung fällt die Ausbeute? | Rig, ≥ 3 Stufen der Promptgröße; Prompt-Bilanz der ersten Anfrage | Kurve mit dem Punkt, an dem Menge oder Qualität die Streuung verlässt |
| **T-E7** Testauswahl | Sagt der Graph, welche Tests laufen müssen? | `graph_tests` / `impactedTests()`; `scripts/test-selection-audit.mjs` | direkt gekoppelte Tests vollständig getroffen |
| **T-E8** Werkzeuglatenz | Ist der Graph schnell genug für die Schleife? | `tests/perf.advisory-roundtrip.spike.test.ts` | Runde lesen → Status → Vorschlag → Anwenden < 200 ms |
| **T-E9** Bedarf je Aufruf | Was wollte das Modell — hatte es das schon, oder hätte der Graph es geliefert? | kein Aufbau: der Treiber speichert den rohen Strom je Zug nicht | jeder vermeidbare Aufruf ist mit Grund und Kosten ausgewiesen |
| **T-E10** Auftragstreue (Blindurteil) | Deckt die Spec den Auftrag, ohne offene Werte zu erfinden? | graphanalyze `auswertung/blindurteil.mjs`: anonyme Spec, ein Gutachter je Spec, Raster der Aufgabe | lokaler Arm in der Spanne des Frontier-Arms; 0 erfundene Werte bei den offenen Punkten |
| **T-E11** Arbeitsweise | Referenziert das Modell den Bestand, statt ihn neu zu schreiben? | graphanalyze `auswertung/verhalten.mjs` | Dubletten ≤ 5 % der Elemente; neu angelegter Bestand fällt über die Runden |
| **T-E12** Schnittgröße je Modell | Welche Paketgröße trägt ein Modell? | Paket-Werkzeug und Planer (Konzept Arbeitspakete) | je Modell die größte Stufe, deren Abnahmequote in der Streuung der kleinsten liegt |

#### Optimieren (§5)

| Test | Frage | Aufbau | Kriterium |
|---|---|---|---|
| **T-O1** Kettenkennzahlen | Lassen sich die acht Kennzahlen deterministisch richtig rechnen? | `graph_metrics` (`chains`, Rechnung in contracts); `scripts/kettenkennzahlen.mjs`, Referenzkette „Zahlung auslösen" | Referenzkette reproduziert; ≥ 90 % der Ketten auswertbar |
| **T-O2** Profil auf der Kette | Wird jede profilierte FCHAIN bewertet und diagnostiziert? | NFR-REQ an FCHAIN; Antwortweg aus `graph_metrics` (`answerPath`, CR-SM-408); Skill `se-laufzeit` (CR-GC-783) | 100 % der profilierten FCHAINs bewertet; jede Verletzung mit treibendem Knoten |
| **T-O3** Degradationsschutz | Hält ein Optimierungszug die Invarianten? | Skill `se:optimize` Version 3: Trockenlauf durchs Gate, Kennzahlen davor und danach (`metricsAfter`, CR-GC-785, CR-GC-790); Prognose im CR | jede REQ behält `satisfy`; Schwellen halten; Prognose erfüllt |
| **T-O4** entfallen | Die Anzeige der sechs Architekturwerte (ℝ⁶) ist entfernt (CR-GC-1045, Entscheidung des Autors 2026-12-01); der Steuerwert (§3) bleibt | — | — |
| **T-O5** Umbauzüge | Verbessert ein Umbauzug den Schnitt messbar? | `scripts/umbau-messung.mjs`, Zeile T-O5 in `npm run messung` (Greedy-Kette von `graph_suggest` durchs Gate, Wegwerf-Store, eingefrorene Modellkopie; vorher die Spike-Datei `tests/arch.optimization-dry-run.spike.test.ts`, CR-GC-1129) | keine Schwelle: Modularität Q und Innenanteil vor und nach den Zügen als Messwert, der Züge beurteilen hilft |
| **T-O6** Parallele Pfade finden | Findet das System Duplikate zum Zusammenlegen? | Known-Answer-Spikes `spike-nd-known-answer`, `spike-engpass-known-answer` (privates Messarchiv) | ≥ 6 von 7 bekannten Paaren gefunden |
| **T-O7** Inhaltliche Analysen | Sind IRR/FMEA gelaufen und in Modell und Code wirksam? | Skills `se-irr`, `se-fmea`; Prüfliste im Rig | jeder Befund als REQ/TEST oder benannte Ausnahme; Risiken als Prüffragen am Code |
| **T-O8** Güte des Modells | Ist das Modell vor der Analyse vorbereitet? | Bewertbarkeit und Träger je Risiko aus `graph_metrics` (CR-SM-407); Skill `se-vorbereitung` (CR-GC-784); offene Kette hält PDR (CR-SM-409) | 100 % der Ketten bewertbar; jedes Risiko hat einen Träger; Träger ist eine Funktion oder die Gegenmaßnahme ist als quer geltend benannt |

#### Code (§6)

| Test | Frage | Aufbau | Kriterium |
|---|---|---|---|
| **T-C1** Geführt gegen frei | Baut geführtes Claude Code besseren Code als freies? | kein Aufbau | Abnahme geführt ≥ frei; Schnitt nach Kennzahl **und** Durchsicht besser; geführt `kongruent` |
| **T-C2** Greenfield bis Code | Endet ein Lauf in gebundenem Code? | Rig in graphanalyze, Stufe `bauen`: Agent mit Schreibrecht, Ende an der Marke Bau, gemessen am Lauf-Repo; je Lauf Marken, Bindung und `npm test` | Bindungsquote > 0, Code-Urteil ≠ `nicht prüfbar`; Ziel der Stufe: Marke Bau |
| **T-C3** Umbau am Bestand | Läuft ein Umbau über den Graphen? | kein Aufbau; die Reihenfolge hält der Skill `se-umbau` | `graph_impact` vor dem Löschzug; `graph_tests` statt Volllauf |

#### Familie (§7)

| Test | Frage | Aufbau | Kriterium |
|---|---|---|---|
| **T-F1** Rig-Betrieb | Ist jeder Test reproduzierbar gefahren und ausgewertet? | Aufbau je Test (§3) gegen graphanalyze `rig/README.md` | jedes Rig läuft, stempelt, hat eine committete Auswertung und ist einem T-… zugeordnet |
| **T-F2** Selbstanwendung | Besteht graphcode seine eigenen Tests? | T-V1…T-V4 auf `docs/graph/graphcode.graph.json` | alle bestanden oder benannte Ausnahme |

#### Hygiene (Voraussetzung, kein Claim-Nachweis)

| Test | Frage | Aufbau | Kriterium |
|---|---|---|---|
| **T-H1** Verdiente Null | Sind 0 Errors echt, oder wurde die Regel gar nicht gefragt? | `rules_get_violations` mit `scope: "all"` (Liste der nicht ausgewerteten Regeln: `skipped`, `notInGate`) | 0 Errors **und** alle vorgesehenen Regeln ausgewertet |
| **T-H2** Regel-Matrix | Stimmt die Grammatik-SSOT mit dem Katalog? | `scripts/regel-matrix.mjs`; `tests/skill-rule-ids.test.ts` | jede Regel steht in der Matrix, jede genannte ID existiert |
| **T-H3** Messinstrumente | Messen die Instrumente selbst richtig? | `tests/rig-measured.test.ts`, `claims.conformance.test.ts`, `import-boundaries.test.ts` | grün in der VOLL-Lane |

## 4 Setting der Rigs

Rig und Auswertung leben im privaten Repo **graphanalyze**; es misst eine gebaute Arbeitskopie von graphcode. Hier
stehen Definition und Kriterium; was graphcode an sich selbst prüft (`npm run messung`, `verify:*`), bleibt
in diesem Repo.

Das Rig hat je **Aufgabe** (was der Arm bekommt) eine **Referenz** (wogegen gewertet wird, nie Material des Arms)
und **Arme**, die sich in genau einer Achse unterscheiden. Referenzen sind eingefroren. Ausnahme ist der
Produktvergleich lokal gegen Frontier: er vergleicht bewusst zwei ganze Produkte (Modell und Client).

| Aufgabe (graphanalyze `rig/aufgaben/`) | Input des Arms | Referenz | Stufen |
|---|---|---|---|
| **todo** | Todo-Liste für die Kommandozeile | Referenzlauf je Arm + Raster (11 P + 5 O) | `modellieren` |
| **todo-warnungsfrei** und Varianten | das fertige todo-Modell | wie todo | `warnungsfrei` |
| **todo-bauen** | das fertige todo-Modell | wie todo | `bauen` |
| **sigllm-prosa** | SIG Local als Prosa | Golden (255 Elemente) + Raster (28 P + 5 O) | `modellieren` |
| **energymanager** | echter Auftrag mit Projektskizze; gebaut wird ohne Gerätezugriff gegen eigene Testdaten | Raster (32 P + 6 O), vom Autor abgenommen | `modellieren`, `bauen` |
| moneyflow-Struktur | moneyflow-Graph durchs echte Gate strukturieren | bestätigter Strukturierungszug | deterministisch |
| Korpus `beispielgraphen/` (dieses Repo) | Eingabe für Rang- und Kennzahlfragen | eingefrorene Graphen | — |

**Standard-Set.** Dieselbe Aufgabe, dieselbe Referenz, derselbe Stempel — ein Unterschied zum letzten Lauf ist
dann eine Wirkung der Änderung.

| Stufe | Wann | Umfang | Deckt |
|---|---|---|---|
| **S1 deterministisch** | jede Änderung an Regeln, Policy, Messung; vor jedem Release | `npm run messung` → `docs/messung/stand.md` | T-V2, T-V4, T-M3, T-M4, T-E1, T-E2, T-E8, T-H2 |
| **S2 lokal** | jede Änderung an Prompt, `offenePunkte`, Werkzeugangebot oder Steuerung | `node rig/treiber.mjs serie` in graphanalyze, Aufgabe todo, Arm `lokal` | T-V3, T-V5, T-M1, T-M2, T-M5, T-E3, T-E4, T-E6, T-E10, T-E11, T-E12, T-C2 |
| **S3 Frontier** | Release, Claim-Aussage nach außen, Richtungsentscheidung | dieselbe Serie, Arm `frontier` | T-E3, T-E4, T-M5, T-C2 |

Den Executor gibt es im Kern nicht mehr (entfernt 2026-10-09, CR-GC-777).
