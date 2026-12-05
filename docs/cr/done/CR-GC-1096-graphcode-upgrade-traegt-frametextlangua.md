# CR-GC-1096: graphcode upgrade traegt frameTextLanguage im Paket-Repo nach

**Erstellt:** 2026-12-05 · **Status:** offen · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1900.json (Lane: code) · **Folge von:** CR-GC-1095

---

## Root Cause

`executeUpgrade` (`src/surface/upgrade.ts`) setzt `missingPolicy` im Paket-Repo auf `[]` und kehrt im Zweig für
Paket-Repos zurück, ohne `policyNachziehen` zu rufen. Nach graphcode 0.47.0 brach deshalb der Host in graphify mit
„does not match GraphcodeConfigSchema — frameTextLanguage“ ab (gemeldet 2026-12-05, Feld dort von Hand eingetragen).

## Solution

1. `missingPolicy` wird in jedem Repo mit Config erhoben, auch im Paket-Repo; `--check` meldet es als Drift.
2. Der Zweig für Paket-Repos ruft `policyNachziehen(repoRoot)` und nennt die eingetragenen Felder in den Schritten.
   Installation, Manifest und Startzeile bleiben dort weiter aus (CR-GC-887).

## Impact

`src/surface/upgrade.ts`, `tests/upgrade.test.ts`, `scripts/model-test-set.json`, dieser CR; 4 Dateien.

## Akzeptanz

1. Test: Paket-Repo graphify mit Config ohne `frameTextLanguage` → nach dem Upgrade trägt sie `de` und lädt (vorher rot).
2. Test: `--check` im Paket-Repo meldet das fehlende Feld in `missingPolicy`.
3. Volle Suite grün über `aise integrate`.

---

## Entscheidungen

keine

---

## Umfang

Realisierung von `FUNC-upgrade` in `src/surface/upgrade.ts` (Paket-Zweig, CR-GC-887); Test `tests/upgrade.test.ts`, Block „Paket-Repos“.
