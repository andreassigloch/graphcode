# CR-GC-1095: graphcode upgrade traegt frameTextLanguage nach

**Erstellt:** 2026-12-04 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1899.json (Lane: code)

---

## Root Cause

CR-GC-1081 macht `frameTextLanguage` in jeder vorhandenen `graphcode.config.jsonc` zur Pflicht; fehlt das Feld, scheitert das Laden. Am 2026-12-04 fehlt es in 22 Configs der Familie (u. a. bok, sigloch-modules, graph-view-edit, sirail, immo-infra, sigllm). `policyNachziehen` (`src/surface/config-nachziehen.ts`) trägt beim Upgrade nur fehlende Felder von `metricPolicy` ein, nicht dieses. Mit dem nächsten Release bräche jedes dieser Repos beim ersten graphcode-Befehl.

## Solution

1. Das Nachziehen beim Upgrade trägt `"frameTextLanguage": "de"` in eine vorhandene Config ohne das Feld ein, mit einer Kommentarzeile wie bei `metricPolicy`. `de` ist der Wert, den ein Repo ohne Datei heute bekommt (Entscheidung des Autors, CR-GC-1081); die Sichten bleiben damit unverändert.
2. Eine Config mit dem Feld bleibt unberührt; ohne Datei geschieht nichts.
3. Test: Upgrade auf eine Config ohne das Feld, danach lädt sie und trägt `de`.

## Impact

`config-nachziehen.ts`, sein Test, ggf. der Aufrufer im Upgrade; ~4 Dateien. Vor dem nächsten graphcode-Release nötig.

## Akzeptanz

1. Test: Config ohne Feld → nach dem Nachziehen `de`, Laden ohne Fehler (vorher rot).
2. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

keine

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
