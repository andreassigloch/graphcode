# Messstand

> GENERIERT von `npm run messung` (`scripts/messung.mjs`) — nicht von Hand bearbeiten. Die Definition je Größe steht in [`kennzahlen.md`](kennzahlen.md).
> Stempel des Laufs: graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty

| Nr | Zeile | Kriterium | Wert | Vorwert | Seit | Urteil | Datum | Stempel |
|---|---|---|---|---|---|---|---|---|
| 1, 2 | T-M3 | Fehler bleiben 0; eine erreichte Marke fällt nicht zurück; die Befunde je Stufe ohne Plan fallen oder sind abgenommen (hier geurteilt: Fehler und Marken) | 24 Stände 3d257a9..96f45b1; Fehler höchstens 0; Marken SRR PDR → SRR PDR; Befunde ohne Plan 93 → 93 (Anforderung 9→9, Funktion 15→15, Modul 36→35, Schema 4→4, Test 8→8, Bindung 21→22); Plan 481 → 492 | 24 Stände 050be96..fca8044; Fehler höchstens 0; Marken SRR PDR → SRR PDR; Befunde ohne Plan 104 → 102 (Anforderung 9→9, Funktion 14→14, Modul 34→35, Schema 9→9, Test 17→14, Bindung 21→21); Plan 434 → 453 | 2026-12-02 | bestanden | 2026-12-02 | graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty |
| 3 | G3 | Steuerwert und Überschreitungen je Steuerregel (keine Schwelle) | Steuerwert 14.50 bei BW-02 FUNC-block-grounding; Überschreitungen: BW-02 14, CR-01 14, MT-02 1, R-04 7, RD-04 9 (Stand 96f45b1) | Steuerwert 9.75 bei BW-02 FUNC-block-grounding; Überschreitungen: BW-02 14, CR-01 13, MT-02 0, R-04 7, RD-04 10 (Stand fca8044) | 2026-12-02 | ohne Schwelle | 2026-12-02 | graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty |
| 4 | G4 | Testergebnis je Anforderung (keine Schwelle) | 272 von 311 Anforderungen bestanden, 0 rot, 29 nie gelaufen (Stand 96f45b1) | 266 von 308 Anforderungen bestanden, 4 rot, 29 nie gelaufen (Stand fca8044) | 2026-12-02 | ohne Schwelle | 2026-12-02 | graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty |
| 5 | G5 | Ketten bewertbar im eigenen Modell (keine Schwelle) | 35 von 35 Ketten bewertbar (Stand 96f45b1) | 34 von 34 Ketten bewertbar (Stand fca8044) | 2026-12-02 | ohne Schwelle | 2026-12-02 | graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty |
| 6 | G6 | Folge ohne Schlupf, bereinigt (keine Schwelle) | Folge ohne Schlupf 3 CRs der Spur CODE; CODE-CRs mit Schlupf 49 von 160 | Folge ohne Schlupf 29 CRs der Spur CODE (Schwelle 10); CODE-CRs mit Schlupf 47 von 150 | 2026-12-02 | ohne Schwelle | 2026-12-02 | graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty |
| 7 | G7 | Bindung der Blackbox- und Schnittstellen-Tests (keine Schwelle) | Blackbox 85/101, Schnittstelle 101/101 (CR-GC-1046) | Blackbox 84/100, Schnittstelle 69/69 (CR-GC-1009) | 2026-12-02 | ohne Schwelle | 2026-12-02 | graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty |
| 8 | T-V4 | Urteil `kongruent`, Bindungsquote 100 %, Grenzmenge 100 % modelliert | gedriftet, Bindung 120/121 (99 %), Grenzmenge FUNC 18/65, SCHEMA 17/58 | gedriftet, Bindung 120/121 (99 %), Grenzmenge FUNC 17/61, SCHEMA 17/58 | 2026-12-02 | nicht bestanden | 2026-12-02 | graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty |
| 9 | G9 | Dauer Auswahl gegen Volllauf (keine Schwelle) | Auswahl 320 s gegen Volllauf 494 s, Rechenzeit (CR-GC-1046) | Auswahl 303 s gegen Volllauf 468 s, Rechenzeit (CR-GC-1009) | 2026-12-02 | ohne Schwelle | 2026-12-02 | graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty |
| 10 | T-E8 | Runde lesen → Status → Vorschlag → Anwenden < 200 ms (feste Eingabe) | Median 2721.3 ms bei 2000 Knoten | Median 2795.9 ms bei 2000 Knoten | 2026-12-02 | nicht bestanden | 2026-12-02 | graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty |
| 12 | T-E1 | `graph_impact` bei CRs mit Löschung aufgerufen (keine Schwelle) | 6 von 20 CRs mit Löschung riefen graph_impact (jüngste 20; zuletzt CR-GC-1045: nein) | 5 von 20 CRs mit Löschung riefen graph_impact (jüngste 20; zuletzt CR-GC-1008: nein) | 2026-12-01 | ohne Schwelle | 2026-12-01 | commit 96f45b1b |
| — | T-V2 | 0 Befunde über Schwelle (BW-02: > 5 SCHEMA) | BW-02 14 bei 17 Whiteboxes | BW-02 14 bei 17 Whiteboxes | 2026-11-15 | nicht bestanden | 2026-12-02 | graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty |
| — | T-M4 | 12/12 Prüfungen grün, 3 Rotkontrollen schlagen an | 12/12 grün | 12/12 grün | 2026-11-15 | bestanden | 2026-12-02 | graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty |
| — | T-E2 | 100 % der geänderten Knoten in W bei \|W\|/\|G\| ≤ 0,05 (jüngste 10 CR-Commits) | 0/10 Jobs: CR-GC-1047: 9/44 in W, \|W\|/\|G\| 0.005; CR-GC-1042: 2/2 in W, \|W\|/\|G\| 0.055; CR-GC-1045: 10/35 in W, \|W\|/\|G\| 0.016; CR-GC-1037: 1/288 in W, \|W\|/\|G\| 0.003; CR-GC-1037: 1/31 in W, \|W\|/\|G\| 0.003; CR-GC-1036: 0/288 in W, \|W\|/\|G\| 0.001; CR-GC-1036: 1/75 in W, \|W\|/\|G\| 0.001; CR-GC-1035: 1/289 in W, \|W\|/\|G\| 0.003; CR-GC-1035: 1/289 in W, \|W\|/\|G\| 0.003; CR-GC-1035: 2/32 in W, \|W\|/\|G\| 0.003; Kalibrierung J1: 1/1 in W, \|W\|/\|G\| 0.846 | 0/10 Jobs: CR-GC-1009: 53/251 in W, \|W\|/\|G\| 0.031; CR-GC-1007: 9/220 in W, \|W\|/\|G\| 0.005; CR-GC-1006: 6/216 in W, \|W\|/\|G\| 0.026; CR-GC-1005: 2/215 in W, \|W\|/\|G\| 0.001; CR-GC-1004: 3/215 in W, \|W\|/\|G\| 0.01; CR-GC-1003: 2/214 in W, \|W\|/\|G\| 0.015; CR-GC-1002: 7/218 in W, \|W\|/\|G\| 0.018; CR-GC-1001: 8/221 in W, \|W\|/\|G\| 0.009; CR-GC-1000: 11/214 in W, \|W\|/\|G\| 0.02; CR-GC-999: 4/210 in W, \|W\|/\|G\| 0.033; Kalibrierung J1: 1/1 in W, \|W\|/\|G\| 0.846 | 2026-12-02 | nicht bestanden | 2026-12-02 | graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty |
| — | T-H2 | jede Regel steht in der Matrix, jede genannte ID existiert | unbekannt CL-01 | unbekannt CL-01 | 2026-11-20 | nicht bestanden | 2026-12-02 | graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty |
| — | T-O1 | Referenzkette reproduziert; ≥ 90 % der Ketten auswertbar | Referenzkette reproduziert; 78 von 97 Ketten bewertbar (80 %, 10 Graphen); nicht gerechnet: syncDepth, errorPathDepth, answerPath | Referenzkette reproduziert; 77 von 96 Ketten bewertbar (80 %, 10 Graphen); nicht gerechnet: syncDepth, errorPathDepth, answerPath | 2026-12-02 | nicht bestanden | 2026-12-02 | graph bc6d4272e7c9 (1865/4628) · policy graphcode.config.jsonc · rules 54.2.0 · code 61332779+dirty |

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
| 2026-W49 | 2026-12-01 | 96f45b1 | SRR PDR | 93 | 492 |
