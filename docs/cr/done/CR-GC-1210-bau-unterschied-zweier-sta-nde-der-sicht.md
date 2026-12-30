# CR-GC-1210: Bau: Unterschied zweier Stände der Sicht

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Die Funktion Unterschied steht im Modell ohne Code. Der Viewer (graph-view-edit) rechnet den Unterschied seit einem Commit heute selbst, mit eigenen Wörtern (neu, geändert, gelöscht); es soll genau eine Rechnung geben, die jeder Zeichner ruft (Entscheidung 5 des Auftraggebers, 2026-12-30).

## Ziel

Aus ein oder zwei Ausschnitten entsteht der Befund: je Element und Kante unverändert, hinzugekommen, weggefallen oder geändert; fehlend nur bei Fehlen in jedem Stand; an einem zusammengeklappten Element die Anzahl der Unterschiede unter ihm. Der Code der Rechnung liegt im Graph-Kern (`@sigloch/graph-api-core`, Eintritt `./browser`, gebaut in CR-SM-540 von sigloch-modules); graphcode ruft sie aus dem Modul projections und führt hier die Abnahmen gegen das Paket. Die Funktion bekommt im Modell `external: true` und `realRef` auf das Symbol im Paket (Muster FUNC-chain-metrics); einen zweiten Knoten für dasselbe Symbol gibt es nicht.

## Umfang

Träger und Anforderungen: FUNC-sicht-unterschied; Anforderungen REQ-sicht-unterschied-ein-stand, REQ-sicht-unterschied-zwei-staende, REQ-sicht-unterschied-darunter, REQ-sicht-unterschied-fehlend, REQ-sicht-unterschied-eingabe. Symbol im Paket: `sichtUnterschied` in `packages/graph-api-core/src/sicht-unterschied.ts`. Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

Voraussetzung: `@sigloch/graph-api-core` mit den Sicht-Verträgen (`sicht.ts`) und der Unterschiedsrechnung. Im Strang zeigt der Verweis von Arbeitsordner zu Arbeitsordner (FAQ `link-modus-bedienen`), kein `npm link`; geschlossen wird gegen die veröffentlichte Version, deren Untergrenze derselbe Commit hebt. Verträge nur aus diesem Paket.

## Abnahme

- Jede Abnahme (`verify`) der genannten Anforderungen läuft grün und ist über `testRefs` gebunden (`graph_test_ingest`).
- Vertragstest TEST-vertrag-sicht-befund gebunden; Integrationstest je berührtem Fluss.

## Nicht in diesem CR

Zeichnen der Marken. Der Umbau des Viewers auf diese Rechnung ist ein eigener Auftrag in graph-view-edit.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Träger:** FUNC-sicht-unterschied ist `external` mit `realRef` auf `sichtUnterschied` im Paket (Vorbild FUNC-chain-metrics, wie 1209); kein zweiter Knoten, keine Kopie der Rechnung (FAQ familienfunktion-nicht-kopieren, zwei-func-ein-symbol).
- **Ein Test je Anforderung gegen das gebaute Paket:** je REQ eine Datei `tests/sicht-unterschied-<suffix>.test.ts` auf festen Ausschnitten (Hilfe `tests/helpers/sicht-ausschnitte.ts`); die langen Fallreihen der TEST-Beschreibungen sind in den Dateien nachgebaut, soweit die Beschreibung sie nennt. Probe rot: falsche Erwartung in darunter und fehlend schlug fehl, danach zurückgesetzt.
- **Integrationstest:** neuer TEST-sicht-unterschied-fluesse (verify auf REQ eingabe und zwei-staende, weil ein Testfall beide Flüsse zusammen prüft) für FLOW-sicht-unterschied-anfrage (herein, Ausschnitte der echten Ausschnittsrechnung am eingefrorenen Modell) und FLOW-sicht-befund (heraus, ein und zwei Stände). Das Werkzeug (FUNC-sicht-werkzeug) baut CR-GC-1212, nicht dieser CR.
- **Vertragstest:** `npx graphcode vertragstest SCHEMA-sicht-befund`, gebunden an den schon vorhandenen TEST-vertrag-sicht-befund (128 Fälle; verworfen: Tupel zu kurz bei staende, Variante 2).
- **Keine Lücke im Paket:** `npm run type-check` ist grün, `altlast.json` unverändert.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/dev/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
