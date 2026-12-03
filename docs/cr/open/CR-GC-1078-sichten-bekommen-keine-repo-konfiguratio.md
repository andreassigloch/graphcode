# CR-GC-1078: Die FMEA-Sicht liest Schwelle und AP-Tabelle aus der Repo-Konfiguration

**Erstellt:** 2026-12-03 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-878.json (Lane: code)

---

## Root Cause

`src/projections/graphcode.ts:141-143` nimmt `DEFAULT_METRIC_POLICY.riskRpn` und `apTable` direkt. `metrics.ts:155` und `verlauf-repo.ts:53` lesen dagegen `config.metricPolicy`. Eine Schwelle, die ein Repo in seiner Konfiguration setzt, wirkt damit nicht in `fmea.md` (FAQ `schwelle-einmal-in-config`).

## Solution

1. Der Exporter reicht die `metricPolicy` der Repo-Konfiguration an die Sicht; `graphcode.ts` liest Schwelle und AP-Tabelle von dort.
2. Ein Test erzeugt `fmea.md` mit abweichender Policy und sieht die abweichende Schwelle (vorher rot).

## Impact

`graphcode.ts`, Aufrufer im Exporter, ein Test; ~4 Dateien. Kein Verhalten ohne eigene Policy ändert sich.

## Akzeptanz

1. Kein Zugriff auf `DEFAULT_METRIC_POLICY` mehr in den Sichten (grep), außer als Vorgabe beim Laden der Konfiguration.
2. Test mit abweichender Policy grün, vorher rot.
3. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

keine

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
