# CR-GC-1042: Kuzu KU_UNREACHABLE (csr_node_group.cpp:411) beim graph_mutate; Live-Graph verlor Kanten ohne auditierten Löschvorgang

**Erstellt:** 2026-12-01
**Item:** bok/items/ITEM-2026-1119.json (Lane: code)

---

Gefunden in immo-infra, CR-INF-013 (2026-10-28). graph_export verweigerte den Export: Im Live-Graph fehlten Traces an FLOW-zeitplan-start, die kein auditierter Schreibvorgang gelöscht hatte. Der Versuch, sie per graph_mutate wieder anzulegen, brach mit Kuzu KU_UNREACHABLE (csr_node_group.cpp:411) ab. Umgehung: graph_reseed aus der committeten JSON (v61), danach CR-Knoten und Schreibvorgang erneut eingespielt; der Export lief dann. Ursache unbekannt. Zu klären: (1) Wie verliert der Kuzu-Store Kanten ohne Audit-Eintrag? (2) Warum führt das Anlegen derselben Kante in einen unerreichbaren Zustand im CSR-Knotengruppen-Code? (3) Erkennt graph_export oder ein Doktor-Check den Zustand, bevor ein Schreibvorgang scheitert? Details: immo-infra docs/cr/done/CR-INF-013-use-case-review-daten-abfragen-website-a.md, Abschnitt zum Kuzu-Abbruch.

## Weitere Fälle derselben Ursache

- **ITEM-2026-1095** (27.10., immo-infra): 8 relation-Kanten `CR-INF-001 -> MOD-gate-*` fehlten zweimal im Live-Graphen. Gesetzt in v18 und v25, in v31 weg. Im Audit-Log steht kein Löschzug.
- **ITEM-2026-294** (18.09.): dieselbe Assertion beim Anlegen einer relation-Kante von einem CR-Knoten, dessen Kanten zuvor verschwunden waren.
- **ITEM-2026-301** (18.09., verworfen ins Sammel-Item sigllm ITEM-2026-1758): zwei Kanten fehlten im Export ohne delete-Kommando im Log.

## Hypothese (nicht belegt)

Zwei Prozesse schrieben in denselben Kuzu-Store. CR-GC-865 (done 27.10.) fand: Ein Host, der seinen Lock verlor, baute ohne Deckel ab und nahm über stdio weiter Aufrufe an. Laut Log hielt am 26.10. pid 31884 den Lock, während pid 33064 noch lief. Kuzu ist Single-Writer (ITEM-2026-136).

Für die Hypothese spricht:
- Beide Verluste in immo-infra (27.10. und 28.10.) liegen vor dem Release mit dem Fix (v0.36.0, 02.11.).
- Seit dem 29.10. meldet kein Item einen neuen Fall.

Dagegen oder offen:
- Die Fälle vom 18.09. liegen vor dem Abbau-Defekt; ob dort zwei Schreiber liefen, ist nicht belegt.
- Welche graphcode-Version immo-infra am 27./28.10. fuhr, ist nicht nachgesehen.

## Vorgehen

1. Roter Test zuerst: zwei Prozesse öffnen denselben Store, beide schreiben Kanten. Zeigt er Kantenverlust oder `KU_UNREACHABLE`, ist die Ursache belegt und durch CR-GC-865 geschlossen. Dann prüft der Test, dass ein Host ohne Lock nicht mehr schreibt.
2. Bleibt er grün, ist die Hypothese widerlegt; Ursache weiter suchen (Reseed oder Merge, der Kanten verwirft, Neustart aus älterem Stand; siehe ITEM-2026-1095).
3. Frage 3 aus dem Befund in jedem Fall: Ein Check vergleicht Store und Snapshot und meldet Kanten, die ohne Audit-Eintrag fehlen, bevor ein Schreibzug scheitert.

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
