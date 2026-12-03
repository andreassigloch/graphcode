# CR-GC-1062: Doku und Einstieg auf rules_get_violations (CR-GC-1060 Schritt 3B)

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1840.json (Lane: code). **Gruppe:** Folge von CR-GC-1060; 1061 bis 1064 sind voneinander unabhängig und parallel baubar, 1065 kommt zuletzt.

## Root Cause

CR-GC-1060 legt die zwei Regel-Werkzeuge zusammen: `rules_get_violations({scope:"all"})` liefert seit 9b727f74 dieselben
Befunde, `skipped`, `notInGate`, `importCoverage` und `callCoverage` wie `rules_evaluate`. 41 Dateien in graphcode nennen
`rules_evaluate` noch (Zählung graphcode-57, 2026-12-03). Der Schnitt hält die Grenze von 10 Dateien je CR.

## Solution

Texte nennen ein Regel-Werkzeug `rules_get_violations` mit `scope: session|all`. CLAUDE.md darf geändert werden (Zustimmung des Autors am 2026-12-02, CR-GC-1058). Historische Aussagen in Artikeln und Messberichten bleiben als Zitat stehen, wenn sie einen vergangenen Stand beschreiben; der Umsetzer nennt jede solche Stelle im Bericht.

Dateien:
- CLAUDE.md (Tabelle der Werkzeuge, ToolSearch-Zeile)
- README.md, docs/graphcode_leitlinie.md, docs/graphcode_regelmatrix_entwurf.md, docs/articles/07-the-scoring-landscape.md
- docs/messung/kennzahlen.md, docs/project/architekturregeln-abgleich.md, docs/project/modell-drift-und-methode.md

## Impact

Nur die genannten Dateien. Beide Werkzeuge leben bis CR-GC-1065; jeder Teil bleibt für sich grün.

## Akzeptanz

1. Keine der genannten Dateien nennt `rules_evaluate` mehr, außer CR-GC-1065 sagt es ausdrücklich (grep).
2. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

keine

## Ergebnis

- Commit f2c20908 (Lane ITEM-2026-1840). Ganze Suite über `aise integrate` grün.
- `CLAUDE.md`: nur die Tabellenzeile und die ToolSearch-Zeile geändert.
- Akzeptanz 1 ist an drei Stellen nicht erfüllt, alle benannt:
  - `CLAUDE.md` Zeile 82 („surface as warnings in `rules_evaluate` / `readiness`“) lag außerhalb der Zustimmung
    des Autors (Tabelle und ToolSearch-Zeile). Offen für den Autor; spätestens mit CR-GC-1065 falsch.
    Nachtrag 2026-12-03: Der Autor hat die Zeile freigegeben; sie nennt jetzt `rules_get_violations`.
  - `docs/project/architekturregeln-abgleich.md` Zeile 236 und `docs/project/modell-drift-und-methode.md` Zeile 93
    beschreiben Messungen eines vergangenen Stands und bleiben wörtlich. Die Datei architekturregeln-abgleich.md
    ist deshalb unverändert.
- `docs/messung/kennzahlen.md`: drei Sätze zum heutigen Stand nennen jetzt `rules_get_violations` mit
  `scope: "all"`; Datumsangaben bleiben.
