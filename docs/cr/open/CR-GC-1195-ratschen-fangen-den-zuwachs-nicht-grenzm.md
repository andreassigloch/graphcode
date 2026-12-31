# CR-GC-1195: Ratschen fangen den Zuwachs nicht: grenzmenge.mjs wird bei neuem Grenz-Symbol ohne FUNC nicht rot (nur fehlt 8→9, Exit 0; nur veraltete Listeneinträge sind rot), und weder grenzmenge-nicht-pflichtig.json noch die erlaubt-Listen in engpass-ein-leser.test.ts sind gegen Wachstum gesperrt

**Erstellt:** 2026-12-25
**Item:** bok/items/ITEM-2026-2094.json

---

Anlass: Entscheidung des Autors 25.12. „Altbestand bleibt, verhindert wird nur der Zuwachs"; die Ratschen sollten den Zuwachs fangen.

**Nachtrag 30.12.2026 (CR-GC-1226), Umfang kleiner:** Eine neue Funktion über eine Grenze ohne FUNC meldet jetzt RC-13 als Fehler, und die Liste der nicht pflichtigen Symbole ist gelöscht.
Damit entfallen Befund 1 für FUNC und Befund 2. Offen bleiben der Zuwachs bei SCHEMA (`scripts/grenzmenge.mjs` endet weiter mit Exit 0, wenn „fehlt“ wächst) und die `erlaubt`-Listen in
`tests/engpass-ein-leser.test.ts`.

Befund (Gegenprobe 25.12. auf master e219f1c2, Wegwerf-Worktree):
1. `scripts/grenzmenge.mjs`: ein neues Symbol `src/kernel/neu-grenze.ts#neuesGrenzSymbol`, aus MOD-surface geholt, ohne FUNC → Tabelle FUNC „fehlt" 8 → 9, Exit 0. Rot (`exitCode = 1`, Zeile 359-362) wird nur ein Listeneintrag, der nicht mehr stimmt. `tests/grenzmenge.test.ts` prüft nur Wegwerf-Repos, nicht das echte Repo.
2. `scripts/grenzmenge-nicht-pflichtig.json` darf beliebig wachsen; nichts vergleicht mit dem Stand davor.
3. `tests/engpass-ein-leser.test.ts`: ein neuer zweiter Leser eines benannten Engpasses wird rot (`fremd` muss leer sein, Zeile 190-196; aus dem Code gelesen, der Lauf von Hand ist per Hook CR-GC-1136 gesperrt). Die `erlaubt`-Listen dürfen aber wachsen; die Meldung lädt sogar dazu ein („nimm die Datei hier auf").

Zielbild:
1. Neues Grenz-Symbol ohne FUNC/SCHEMA macht einen Lauf rot (Menge „fehlt" darf gegenüber dem Stand des Hauptzweigs nicht wachsen; Altbestand bleibt).
2. Die Liste der nicht pflichtigen Symbole und die `erlaubt`-Listen dürfen nur schrumpfen (Vergleich mit dem Stand des Hauptzweigs, nicht mit einer Zahl in derselben Datei).
3. Ort und Spur festlegen (Test auf dem echten Repo in verify:code oder pre-push), Positivkontrolle: je Ratsche einmal rot gesehen.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
