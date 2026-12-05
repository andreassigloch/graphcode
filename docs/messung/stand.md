# Messstand

> GENERIERT von `npm run messung` (`scripts/messung.mjs`) — nicht von Hand bearbeiten. Die Definition je Größe steht in [`kennzahlen.md`](kennzahlen.md).
> Stempel des Laufs: graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty

| Nr | Zeile | Kriterium | Wert | Vorwert | Seit | Urteil | Datum | Stempel |
|---|---|---|---|---|---|---|---|---|
| 1, 2 | T-M3 | Fehler bleiben 0; eine erreichte Marke fällt nicht zurück; die Befunde je Stufe ohne Plan fallen oder sind abgenommen (hier geurteilt: Fehler und Marken) | 24 Stände e9614b6..5190336; Fehler höchstens 0; Marken SRR PDR → SRR PDR; Befunde ohne Plan 94 → 95 (Anforderung 9→9, Funktion 15→15, Datenfluss 2→2, Modul 35→35, Schema 4→4, Test 8→8, Bindung 21→22); Plan 536 → 542 | 24 Stände ce15834..add54f9; Fehler höchstens 0; Marken SRR PDR → SRR PDR; Befunde ohne Plan 94 → 95 (Anforderung 9→9, Funktion 15→15, Datenfluss 0→2, Modul 35→35, Schema 4→4, Test 8→8, Bindung 23→22); Plan 519 → 538 | 2026-12-05 | bestanden | 2026-12-05 | graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty |
| 3 | G3 | Steuerwert und Überschreitungen je Steuerregel (keine Schwelle) | Steuerwert 15.00 bei BW-02 FUNC-block-grounding; Überschreitungen: BW-02 14, CR-01 14, MT-02 1, R-04 7, RD-04 9 (Stand 5190336) | Steuerwert 15.00 bei BW-02 FUNC-block-grounding; Überschreitungen: BW-02 14, CR-01 14, MT-02 1, R-04 7, RD-04 9 (Stand add54f9) | 2026-12-05 | ohne Schwelle | 2026-12-05 | graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty |
| 4 | G4 | Testergebnis je Anforderung (keine Schwelle) | 281 von 319 Anforderungen bestanden, 0 rot, 29 nie gelaufen (Stand 5190336) | 281 von 319 Anforderungen bestanden, 0 rot, 29 nie gelaufen (Stand add54f9) | 2026-12-05 | ohne Schwelle | 2026-12-05 | graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty |
| 5 | G5 | Ketten bewertbar im eigenen Modell (keine Schwelle) | 37 von 37 Ketten bewertbar (Stand 5190336) | 37 von 37 Ketten bewertbar (Stand add54f9) | 2026-12-05 | ohne Schwelle | 2026-12-05 | graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty |
| 6 | G6 | Folge ohne Schlupf, bereinigt (keine Schwelle) | Folge ohne Schlupf 1 CRs der Spur CODE; CODE-CRs mit Schlupf 49 von 165 | Folge ohne Schlupf 1 CRs der Spur CODE; CODE-CRs mit Schlupf 49 von 165 | 2026-12-03 | ohne Schwelle | 2026-12-05 | graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty |
| 7 | G7 | Bindung der Blackbox- und Schnittstellen-Tests (keine Schwelle) | Blackbox 85/101, Schnittstelle 101/101 (CR-GC-1049) | Blackbox 85/101, Schnittstelle 101/101 (CR-GC-1049) | 2026-12-03 | ohne Schwelle | 2026-12-05 | graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty |
| 8 | T-V4 | Urteil `kongruent`, Bindungsquote 100 %, Grenzmenge 100 % modelliert | gedriftet, Bindung 123/124 (99 %), Grenzmenge FUNC 18/68, SCHEMA 17/61 | gedriftet, Bindung 123/124 (99 %), Grenzmenge FUNC 18/67, SCHEMA 17/60 | 2026-12-05 | nicht bestanden | 2026-12-05 | graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty |
| 9 | G9 | Dauer Auswahl gegen Volllauf (keine Schwelle) | Auswahl 734 s gegen Volllauf 1197 s, Rechenzeit (CR-GC-1049) | Auswahl 734 s gegen Volllauf 1197 s, Rechenzeit (CR-GC-1049) | 2026-12-03 | ohne Schwelle | 2026-12-05 | graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty |
| 10 | T-E8 | Runde lesen → Status → Vorschlag → Anwenden < 200 ms (feste Eingabe) | Median 2634.1 ms bei 2000 Knoten | Median 2781.1 ms bei 2000 Knoten | 2026-12-05 | nicht bestanden | 2026-12-05 | graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty |
| 12 | T-E1 | `graph_impact` bei CRs mit Löschung aufgerufen (keine Schwelle) | 7 von 20 CRs mit Löschung riefen graph_impact (jüngste 20; zuletzt CR-GC-1065: ja) | 7 von 20 CRs mit Löschung riefen graph_impact (jüngste 20; zuletzt CR-GC-1065: ja) | 2026-12-03 | ohne Schwelle | 2026-12-04 | commit 5190336b |
| — | T-V2 | 0 Befunde über Schwelle (BW-02: > 5 SCHEMA) | BW-02 14 bei 17 Whiteboxes | BW-02 14 bei 17 Whiteboxes | 2026-11-15 | nicht bestanden | 2026-12-05 | graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty |
| — | T-M4 | 12/12 Prüfungen grün, 3 Rotkontrollen schlagen an | 12/12 grün | 12/12 grün | 2026-11-15 | bestanden | 2026-12-05 | graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty |
| — | T-E2 | 100 % der geänderten Knoten in W bei \|W\|/\|G\| ≤ 0,05 (jüngste 10 CR-Commits) | 2/10 Jobs: CR-GC-1091: 3/3 in W, \|W\|/\|G\| 0.025; CR-GC-1090: 1/1 in W, \|W\|/\|G\| 0.008; CR-GC-1088: 2/303 in W, \|W\|/\|G\| 0.014; CR-GC-1083: 3/55 in W, \|W\|/\|G\| 0.01; CR-GC-1047: 2/7 in W, \|W\|/\|G\| 0.013; CR-GC-1047: 9/44 in W, \|W\|/\|G\| 0.005; CR-GC-1042: 2/2 in W, \|W\|/\|G\| 0.055; CR-GC-1045: 10/35 in W, \|W\|/\|G\| 0.016; CR-GC-1037: 1/288 in W, \|W\|/\|G\| 0.003; CR-GC-1037: 1/31 in W, \|W\|/\|G\| 0.003; Kalibrierung J1: 1/1 in W, \|W\|/\|G\| 0.846 | 1/10 Jobs: CR-GC-1090: 1/1 in W, \|W\|/\|G\| 0.008; CR-GC-1088: 2/303 in W, \|W\|/\|G\| 0.014; CR-GC-1083: 3/55 in W, \|W\|/\|G\| 0.01; CR-GC-1047: 2/7 in W, \|W\|/\|G\| 0.013; CR-GC-1047: 9/44 in W, \|W\|/\|G\| 0.005; CR-GC-1042: 2/2 in W, \|W\|/\|G\| 0.055; CR-GC-1045: 10/35 in W, \|W\|/\|G\| 0.016; CR-GC-1037: 1/288 in W, \|W\|/\|G\| 0.003; CR-GC-1037: 1/31 in W, \|W\|/\|G\| 0.003; CR-GC-1036: 0/288 in W, \|W\|/\|G\| 0.001; Kalibrierung J1: 1/1 in W, \|W\|/\|G\| 0.846 | 2026-12-05 | nicht bestanden | 2026-12-05 | graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty |
| — | T-H2 | jede Regel steht in der Matrix, jede genannte ID existiert | fehlt MA-01, MA-02, MA-03, MA-04; unbekannt CL-01 | fehlt MA-01, MA-02, MA-03, MA-04; unbekannt CL-01 | 2026-12-04 | nicht bestanden | 2026-12-05 | graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty |
| — | T-O1 | Referenzkette reproduziert; ≥ 90 % der Ketten auswertbar | Referenzkette reproduziert; 80 von 99 Ketten bewertbar (81 %, 10 Graphen); nicht gerechnet: syncDepth, errorPathDepth, answerPath | Referenzkette reproduziert; 80 von 99 Ketten bewertbar (81 %, 10 Graphen); nicht gerechnet: syncDepth, errorPathDepth, answerPath | 2026-12-04 | nicht bestanden | 2026-12-05 | graph 876cabe31aa3 (1968/4784) · policy graphcode.config.jsonc · rules 54.4.0 · code 5190336b+dirty |

## Ein Stand je Woche

Der letzte committete Stand von `docs/graph` je Kalenderwoche. „Befunde ohne Plan“ summiert alle Stufen außer Plan.

| Woche | Datum | Stand | Erreichte Marken | Befunde ohne Plan | Befunde Plan |
|---|---|---|---|---|---|
| 2026-W30 | 2026-07-26 | 1688511 | keine | 368 | 38 |
| 2026-W31 | 2026-07-29 | b37e822 | keine | 368 | 44 |
| 2026-W32 | 2026-08-08 | a1c73df | keine | 347 | 94 |
| 2026-W33 | 2026-08-16 | 3ac435a | keine | 478 | 97 |
| 2026-W34 | 2026-08-23 | 0f015a0 | keine | 472 | 1 |
| 2026-W35 | 2026-08-28 | f5e4c61 | keine | 679 | 0 |
| 2026-W36 | 2026-09-05 | 3c6b3b0 | keine | 588 | 0 |
| 2026-W37 | 2026-09-12 | 798a990 | keine | 358 | 0 |
| 2026-W38 | 2026-09-20 | 6698d3e | keine | 365 | 42 |
| 2026-W39 | 2026-09-27 | f4479d9 | SRR | 319 | 166 |
| 2026-W40 | 2026-10-04 | e6b680e | SRR | 298 | 202 |
| 2026-W41 | 2026-10-11 | e2baf2e | SRR | 241 | 262 |
| 2026-W42 | 2026-10-16 | 3da5e29 | SRR | 236 | 298 |
| 2026-W43 | 2026-10-25 | e25c307 | SRR PDR | 234 | 323 |
| 2026-W44 | 2026-10-29 | bc2fc9e | SRR PDR | 233 | 356 |
| 2026-W45 | 2026-11-04 | 0031bba | SRR PDR | 233 | 363 |
| 2026-W46 | 2026-11-15 | ad7e10e | SRR PDR | 217 | 425 |
| 2026-W47 | 2026-11-22 | 11d2f5d | SRR PDR | 96 | 455 |
| 2026-W48 | 2026-11-26 | 12a66bd | SRR | 95 | 479 |
| 2026-W49 | 2026-12-04 | 5190336 | SRR PDR | 95 | 542 |
