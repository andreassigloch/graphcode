# Messstand

> GENERIERT von `npm run messung` (`scripts/messung.mjs`) — nicht von Hand bearbeiten. Die Definition je Größe steht in [`kennzahlen.md`](kennzahlen.md).
> Stempel des Laufs: graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty

| Nr | Zeile | Kriterium | Wert | Vorwert | Seit | Urteil | Datum | Stempel |
|---|---|---|---|---|---|---|---|---|
| 1, 2 | T-M3 | Fehler bleiben 0; eine erreichte Marke fällt nicht zurück; die Befunde je Stufe ohne Plan fallen oder sind abgenommen (hier geurteilt: Fehler und Marken) | 24 Stände ab0f535..5d001bc; Fehler höchstens 0; Marken SRR PDR → SRR PDR; Befunde ohne Plan 274 → 203 (Anforderung 58→6, Funktion 15→15, Datenfluss 2→2, Modul 35→35, Schema 4→4, Test 8→9, Bindung 152→132); Plan 552 → 564 | 24 Stände 7b356c6..ab0f535; Fehler höchstens 0; Marken SRR PDR → SRR PDR; Befunde ohne Plan 96 → 225 (Anforderung 9→9, Funktion 15→15, Datenfluss 2→2, Modul 35→35, Schema 4→4, Test 8→8, Bindung 23→152); Plan 545 → 552 | 2026-12-09 | bestanden | 2026-12-09 | graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty |
| 3 | G3 | Steuerwert und Überschreitungen je Steuerregel (keine Schwelle) | Steuerwert 15.00 bei BW-02 FUNC-block-grounding; Überschreitungen: BW-02 14, CR-01 14, MT-02 1, R-04 7, RD-04 9 (Stand 5d001bc) | Steuerwert 15.00 bei BW-02 FUNC-block-grounding; Überschreitungen: BW-02 14, CR-01 14, MT-02 1, R-04 7, RD-04 9 (Stand ab0f535) | 2026-12-09 | ohne Schwelle | 2026-12-09 | graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty |
| 4 | G4 | Testergebnis je Anforderung (keine Schwelle) | 189 von 351 Anforderungen bestanden, 4 rot, 119 nie gelaufen (Stand 5d001bc) | 152 von 319 Anforderungen bestanden, 0 rot, 134 nie gelaufen (Stand ab0f535) | 2026-12-09 | ohne Schwelle | 2026-12-09 | graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty |
| 5 | G5 | Ketten bewertbar im eigenen Modell (keine Schwelle) | 38 von 38 Ketten bewertbar (Stand 5d001bc) | 37 von 37 Ketten bewertbar (Stand ab0f535) | 2026-12-09 | ohne Schwelle | 2026-12-09 | graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty |
| 6 | G6 | Folge ohne Schlupf, bereinigt (keine Schwelle) | Folge ohne Schlupf 1 CRs der Spur CODE; CODE-CRs mit Schlupf 49 von 165 | Folge ohne Schlupf 1 CRs der Spur CODE; CODE-CRs mit Schlupf 49 von 165 | 2026-12-03 | ohne Schwelle | 2026-12-09 | graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty |
| 7 | G7 | Bindung der Blackbox- und Schnittstellen-Tests (keine Schwelle) | Blackbox 85/101, Schnittstelle 101/101 (CR-GC-1049) | Blackbox 85/101, Schnittstelle 101/101 (CR-GC-1049) | 2026-12-03 | ohne Schwelle | 2026-12-09 | graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty |
| 8 | T-V4 | Urteil `kongruent`, Bindungsquote 100 %, Grenzmenge 100 % modelliert | gedriftet, Bindung 124/125 (99 %), Grenzmenge FUNC 18/70, SCHEMA 17/62 | gedriftet, Bindung 123/124 (99 %), Grenzmenge FUNC 18/69, SCHEMA 17/61 | 2026-12-09 | nicht bestanden | 2026-12-09 | graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty |
| 9 | G9 | Dauer Auswahl gegen Volllauf (keine Schwelle) | Auswahl 734 s gegen Volllauf 1197 s, Rechenzeit (CR-GC-1049) | Auswahl 734 s gegen Volllauf 1197 s, Rechenzeit (CR-GC-1049) | 2026-12-03 | ohne Schwelle | 2026-12-09 | graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty |
| 10 | T-E8 | Runde lesen → Status → Vorschlag → Anwenden < 200 ms (feste Eingabe) | Median 2692.6 ms bei 2000 Knoten | Median 2572.9 ms bei 2000 Knoten | 2026-12-09 | nicht bestanden | 2026-12-09 | graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty |
| 12 | T-E1 | `graph_impact` bei CRs mit Löschung aufgerufen (keine Schwelle) | 7 von 20 CRs mit Löschung riefen graph_impact (jüngste 20; zuletzt CR-GC-1065: ja) | 7 von 20 CRs mit Löschung riefen graph_impact (jüngste 20; zuletzt CR-GC-1065: ja) | 2026-12-03 | ohne Schwelle | 2026-12-09 | commit 5d001bcf |
| — | T-V2 | 0 Befunde über Schwelle (BW-02: > 5 SCHEMA) | BW-02 14 bei 17 Whiteboxes | BW-02 14 bei 17 Whiteboxes | 2026-11-15 | nicht bestanden | 2026-12-09 | graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty |
| — | T-M4 | 12/12 Prüfungen grün, 3 Rotkontrollen schlagen an | 12/12 grün | 12/12 grün | 2026-11-15 | bestanden | 2026-12-09 | graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty |
| — | T-E2 | 100 % der geänderten Knoten in W bei \|W\|/\|G\| ≤ 0,05 (jüngste 10 CR-Commits) | 4/10 Jobs: CR-GC-1120: 3/4 in W, \|W\|/\|G\| 0.003; CR-GC-1119: 3/3 in W, \|W\|/\|G\| 0.007; CR-GC-1118: 12/23 in W, \|W\|/\|G\| 0.015; CR-GC-1117: 2/2 in W, \|W\|/\|G\| 0.002; CR-GC-1116: 20/34 in W, \|W\|/\|G\| 0.019; CR-GC-1112: 5/10 in W, \|W\|/\|G\| 0.016; CR-GC-1072: 1/2 in W, \|W\|/\|G\| 0.05; CR-GC-1091: 3/3 in W, \|W\|/\|G\| 0.025; CR-GC-1090: 1/1 in W, \|W\|/\|G\| 0.008; CR-GC-1088: 2/303 in W, \|W\|/\|G\| 0.014; Kalibrierung J1: 1/1 in W, \|W\|/\|G\| 0.846 | 2/10 Jobs: CR-GC-1091: 3/3 in W, \|W\|/\|G\| 0.025; CR-GC-1090: 1/1 in W, \|W\|/\|G\| 0.008; CR-GC-1088: 2/303 in W, \|W\|/\|G\| 0.014; CR-GC-1083: 3/55 in W, \|W\|/\|G\| 0.01; CR-GC-1047: 2/7 in W, \|W\|/\|G\| 0.013; CR-GC-1047: 9/44 in W, \|W\|/\|G\| 0.005; CR-GC-1042: 2/2 in W, \|W\|/\|G\| 0.055; CR-GC-1045: 10/35 in W, \|W\|/\|G\| 0.016; CR-GC-1037: 1/288 in W, \|W\|/\|G\| 0.003; CR-GC-1037: 1/31 in W, \|W\|/\|G\| 0.003; Kalibrierung J1: 1/1 in W, \|W\|/\|G\| 0.846 | 2026-12-09 | nicht bestanden | 2026-12-09 | graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty |
| — | T-H2 | jede Regel steht in der Matrix, jede genannte ID existiert | Matrix = Katalog | Matrix = Katalog | 2026-12-05 | bestanden | 2026-12-09 | graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty |
| — | T-O1 | Referenzkette reproduziert; ≥ 90 % der Ketten auswertbar | Referenzkette reproduziert; 81 von 100 Ketten bewertbar (81 %, 10 Graphen); nicht gerechnet: syncDepth, errorPathDepth, answerPath | Referenzkette reproduziert; 80 von 99 Ketten bewertbar (81 %, 10 Graphen); nicht gerechnet: syncDepth, errorPathDepth, answerPath | 2026-12-09 | nicht bestanden | 2026-12-09 | graph 354ca5b7a260 (2072/5087) · policy graphcode.config.jsonc · rules 54.6.0 · code d79eda16+dirty |

## Ein Stand je Woche

Der letzte committete Stand von `docs/graph` je Kalenderwoche. „Befunde ohne Plan“ summiert alle Stufen außer Plan.

| Woche | Datum | Stand | Erreichte Marken | Befunde ohne Plan | Befunde Plan |
|---|---|---|---|---|---|
| 2026-W30 | 2026-07-26 | 1688511 | keine | 444 | 38 |
| 2026-W31 | 2026-07-29 | b37e822 | keine | 444 | 44 |
| 2026-W32 | 2026-08-08 | a1c73df | keine | 423 | 94 |
| 2026-W33 | 2026-08-16 | 3ac435a | keine | 493 | 97 |
| 2026-W34 | 2026-08-23 | 0f015a0 | keine | 484 | 1 |
| 2026-W35 | 2026-08-28 | f5e4c61 | keine | 691 | 0 |
| 2026-W36 | 2026-09-05 | 3c6b3b0 | keine | 600 | 0 |
| 2026-W37 | 2026-09-12 | 798a990 | keine | 370 | 0 |
| 2026-W38 | 2026-09-20 | 6698d3e | keine | 377 | 42 |
| 2026-W39 | 2026-09-27 | f4479d9 | SRR | 335 | 166 |
| 2026-W40 | 2026-10-04 | e6b680e | SRR | 320 | 202 |
| 2026-W41 | 2026-10-11 | e2baf2e | SRR | 253 | 262 |
| 2026-W42 | 2026-10-16 | 3da5e29 | SRR | 249 | 298 |
| 2026-W43 | 2026-10-25 | e25c307 | SRR PDR | 246 | 323 |
| 2026-W44 | 2026-10-29 | bc2fc9e | SRR PDR | 251 | 356 |
| 2026-W45 | 2026-11-04 | 0031bba | SRR PDR | 251 | 363 |
| 2026-W46 | 2026-11-15 | ad7e10e | SRR PDR | 236 | 425 |
| 2026-W47 | 2026-11-22 | 11d2f5d | SRR PDR | 140 | 455 |
| 2026-W48 | 2026-11-26 | 12a66bd | SRR | 142 | 479 |
| 2026-W49 | 2026-12-06 | 3b39954 | SRR PDR | 274 | 552 |
| 2026-W50 | 2026-12-09 | 5d001bc | SRR PDR | 203 | 564 |
