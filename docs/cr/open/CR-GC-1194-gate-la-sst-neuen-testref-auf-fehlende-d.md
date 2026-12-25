# CR-GC-1194: Gate lässt NEUEN testRef auf fehlende Datei zu und graph_mutate nimmt Ergebnisfelder (result/ranAt/evidence) von Hand an; graph_test_ingest results prüft weder Datei noch lebende Fälle — dritter CR der 1190-Kette

**Erstellt:** 2026-12-25
**Item:** bok/items/ITEM-2026-2093.json

---

Dritter CR der Kette CR-SM-539 → CR-GC-1190 → CR-GC-1194 (Entscheidung des Autors 25.12.; Belege im Entwurf zu CR-GC-1190). Setzt das contracts-Release aus CR-SM-539 voraus.

Zielbild:
1. Gate lehnt einen NEUEN testRef auf eine fehlende Datei ab: Delta (nur im Batch neu gebundene Dateien), `existsSync(repoRoot/file)`, kein Parsen; alte Bindungen bleiben. Ort wie Step 3b `unknownTypeErrors` (gate.ts:191-204). Ohne repoRoot: „nicht geprüft" sichtbar in der Antwort.
2. graph_mutate lehnt alle Ergebnisfelder der testRefs ab (result, ranAt, evidence); nur graph_test_ingest schreibt sie. Vorher prüfen: Replay über `graphcode merge` und graph-view-edit.
3. graph_test_ingest mit `results` prüft Datei und lebende Fälle (planIngest, verification-report.ts:168-205; Feld aus CR-SM-539).
4. Aus CR-GC-1190 (Abnahme 3): nach dem contracts-Release die Gegenprobe am immo-infra-Snapshot fahren; RC-15 nennt die 56 Knoten von CR-INF-384.
5. Aus CR-GC-1190 (Abnahme 4): CR-GC-205 Punkt 4 in der Leitlinie als überholt benennen; FAQ export-weg, testref-binden, testergebnis-nur-aus-lauf im aise-bok-Chat nachziehen.

Testplan (rot zuerst): neuer testRef auf fehlende Datei → block mit TEST und Pfad; Alteintrag auf fehlende Datei + nur Namensänderung → angewandt; Alteintrag + neue vorhandene Datei → angewandt; result passed von Hand → block; ingest results passed auf todo-only-Datei → abgelehnt/unresolved.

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
