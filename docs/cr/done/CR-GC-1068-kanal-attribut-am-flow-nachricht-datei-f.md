# CR-GC-1068: Kanal-Attribut am FLOW — überholt durch CR-GC-989

**Erstellt:** 2026-12-03 · **Status:** überholt · **Autor:** andreas@siglochconsulting
**Item:** bok/items/ITEM-2026-1476.json (Lane: graph)

## Befund

ITEM-2026-1476 nannte vier FLOW ohne Datenform (`FLOW-gve-attach`, `FLOW-gve-stop`, `FLOW-session-end`,
`FLOW-viewer-start`; CR-GC-986:60). Der Autor entschied am 2026-12-03: die vier bereinigen, kein Kanal-Attribut.

Beim Schneiden am 2026-12-03 geprüft: CR-GC-989 (geschlossen 2026-11-21) hat das schon getan. Die vier FLOW tragen
`SCHEMA-repo-pfad`, `SCHEMA-aufruf-ohne-daten` und `SCHEMA-sitzungsende` mit Zod-Verträgen in `src/surface/*-contract.ts`
und erzeugten Vertragstests; `FLOW-viewer-start` ist geteilt (`FLOW-viewer-stop`). Der Prüfstand der Cluster-Durchsicht
war veraltet.

## Ergebnis

Überholt, 2026-12-03: erledigt durch CR-GC-989. Keine Arbeit, kein Modellzug (FAQ `cr-verwerfen-ueberholt`).

---

## Entscheidungen

keine
