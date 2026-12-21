# CR-GC-1168: graph_reseed schreibt keinen Audit-Eintrag, und graphcode rewind ruft harness.reseed an der Werkzeug-Schicht vorbei (Befund aus CR-GC-1058 Teil 1)

**Erstellt:** 2026-12-21
**Item:** bok/items/ITEM-2026-1829.json

---

## Befund

Fundstelle am Code geprüft 2026-12-21 (graphcode `df4bfe07`, sigloch-modules `eae3c49`, Bug-Urteil am Code):
- `src/surface/write.ts:476-479` (Handler von `graph_reseed`) ruft `harness.reseed` und gibt die Zahlen zurück; kein Audit-Eintrag.
  Ein Reseed verwirft unexportierte Mutationen (`:473`), die Spur zeigt davon nichts.
- `src/surface/rewind.ts:150` ruft `harness.reseed` direkt, an der Werkzeug-Schicht vorbei; `src/kernel/harness.ts:408-414`
  serialisiert nur den Schreibzugriff.
- Der Vertrag kennt den Vorgang nicht: sigloch-modules `packages/graph-api-core/src/audit.ts:31-36`, `operation` ist
  `mutate | batch | validate | export`.
- Als Befund genannt in CR-GC-1058 (Z. 82-83), nicht behoben.

## Ziel

Jeder Reseed schreibt einen Audit-Eintrag (`operation: reseed`, Pfad, Knoten, Kanten, Herkunft `graph_reseed` oder `rewind`,
ob unexportierte Mutationen verworfen wurden). Beide Aufrufer gehen über dieselbe Funktion der Werkzeug-Schicht; `rewind` ruft
`harness.reseed` nicht mehr selbst.

## Umfang

sigloch-modules (zuerst, Release vor dem Konsumenten, FAQ `publizieren-vor-konsument`):
1. `packages/graph-api-core/src/audit.ts:36`: `reseed` im Enum `operation`.
2. `packages/graph-api-core/tests/audit-entry-schema.test.ts`: Fall.

graphcode:
3. `src/surface/write.ts:470-480`: Reseed mit Audit-Eintrag als eine Funktion.
4. `src/surface/tool-context.ts`: Eintrag für `reseed` schreiben (neben `recordAudit`, `:411`).
5. `src/surface/rewind.ts:150`: über dieselbe Funktion.
6. `tests/mcp.reseed.test.ts`, `tests/rewind.test.ts`: neue Fälle (Abnahme).

## Abnahme

- `tests/mcp.reseed.test.ts`, „CR-GC-1168 — graph_reseed schreibt einen Audit-Eintrag“: nach `graph_reseed` steht in
  `.graphcode/audit.jsonl` ein Eintrag `operation: reseed` mit Knoten- und Kantenzahl. **Vor dem Bau rot**: heute kein Eintrag.
- `tests/rewind.test.ts`, „CR-GC-1168 — rewind schreibt denselben Eintrag“: Herkunft `rewind`. **Vor dem Bau rot.**
- sigloch-modules `npm test -w packages/graph-api-core` und graphcode `npm test` grün.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Arbeitsvorbereitung 2026-12-21: ein CR für beide Repos statt eines zweiten in sigloch-modules, weil der Vertragsteil nur ein Enum-Wert mit Test ist und ohne diesen CR keinen Konsumenten hat.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
