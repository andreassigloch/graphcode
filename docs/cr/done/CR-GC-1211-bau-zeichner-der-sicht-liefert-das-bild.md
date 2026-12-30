# CR-GC-1211: Bau: Zeichner der Sicht liefert das Bild

**Erstellt:** 2026-12-29
Projekt 6 Adaptive Views Stufe 1 (se-plan)

---

## Befund

Die Funktion Zeichner steht im Modell ohne Code. Messung am echten Modell: Namen bis 1145 Zeichen, längstes Wort 60 Zeichen, ein ganzer Use Case bis 197 Elemente.

## Ziel

Aus dem Befund entsteht ein SVG-Bild, 390 px breit, mit Kennungen, Marken, Kopfzeile der Stände und den fehlenden Kennungen.

## Umfang

Träger und Anforderungen: FUNC-sicht-zeichnen; Anforderungen REQ-sicht-bild-form, REQ-sicht-bild-handylesbar, REQ-sicht-bild-kennung, REQ-sicht-bild-nur-ausschnitt, REQ-sicht-bild-nennt-stand, REQ-sicht-bild-fehlend, REQ-sicht-bild-marken, REQ-sicht-bild-vorschlag-getrennt, REQ-sicht-bild-kantenzeile, REQ-sicht-bild-eingabe. Neu: eine reine Funktion `sichtZeichnen(befund: unknown): SichtBild` in `src/projections/sicht-zeichnen.ts`; sie parst den Befund gegen `SichtBefundSchema`, ein Verstoß wirft, und sie liest weder Dateien noch die Uhr. Farben, Größe des Einzugs und Schriftart sind Gestaltung des Baus innerhalb der drei Invarianten (`SichtBildbreiteSchema`, `SichtSchriftgroesseSchema`, `SichtRahmenbreiteSchema`). Kontext ist der Ausschnitt `graph_context` der Wurzeln; kein handgeschriebener Umfang. Vor jedem Testlauf `graph_tests({changeSet})`, die volle Suite erst vor dem Schließen. Jede neue Testdatei wurde rot gesehen und nennt genau eine TEST-Kennung im Kopf.

Voraussetzung: `@sigloch/graph-api-core` mit den Sicht-Verträgen (`sicht.ts`). Im Strang zeigt der Verweis von Arbeitsordner zu Arbeitsordner (FAQ `link-modus-bedienen`), kein `npm link`; geschlossen wird gegen die veröffentlichte Version, deren Untergrenze derselbe Commit hebt. Verträge nur aus diesem Paket.

## Abnahme

- Jede Abnahme (`verify`) der genannten Anforderungen läuft grün und ist über `testRefs` gebunden (`graph_test_ingest`).
- Die Abnahme der Lesbarkeit läuft zusätzlich mit einem Namen von 1145 Zeichen und einem Wort von 60 Zeichen (Werte der Messung).
- Bildprüfung nach `se-test-ui`: geprüft wird das gezeichnete Bild, nicht nur das Vorhandensein von Knoten im SVG.
- Vertragstest TEST-vertrag-sicht-bild gebunden; je ein Integrationstest für FLOW-sicht-zeichnen-anfrage und FLOW-sicht-zeichnen-bild (TEST-sicht-zeichnen-anfrage, TEST-sicht-zeichnen-bild; FLOW-sicht-bild gehört nicht mehr zu diesem CR).

## Nicht in diesem CR

Ein Größenziel für das Bild (Stufe 1 hat keines; die Höhe wächst). Anzeige im Viewer (graph-view-edit).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Werteklassen: Bildbreite 390, Schrift 12 und Rahmenbreite 150 sind Invarianten (Konstanten an einer Stelle, beim Laden des Moduls gegen die Schemata aus graph-api-core geprüft; die Tests prüfen gegen die Schemata, nicht gegen eigene Zahlen). Zeichenbreite 0,6 steht in der Anforderung. Farben, Einzug 10, Ränder 8, Schrift 12 und 13 für Namen, Zeilenabstand +4 sind Gestaltung des Baus.
- Kein XML-Parser im Repo: die Tests lesen das SVG mit einem strengen eigenen Leser in tests/helpers/sicht-befund.ts, statt eine Abhängigkeit für ein paar Zeilen zu holen (Leiter, Punkt 4). Er lehnt unmaskiertes & < \", verbotene Zeichen, falsch geschlossene Tags und doppelte Attribute ab.
- Zeichen, die XML 1.0 nicht erlaubt, ersetzt der Zeichner durch U+FFFD, bevor Listen gebaut werden.
- Gruppen: je Element eine Gruppe mit einem Rechteck der Klasse sicht-rahmen als erstem Kind; Formklassen sicht-karte (MOD), sicht-pille (ACTOR), sicht-system (SYS, gestrichelt), sicht-kasten (übrige).
- Kein Hintergrundrechteck: Betrachter mit dunklem Grund zeigen dunkle Schrift schlecht (Risiko im Bericht).
- Je Fluss ein eigener Integrationstest (TEST-sicht-zeichnen-anfrage verifiziert REQ-sicht-bild-eingabe, TEST-sicht-zeichnen-bild REQ-sicht-bild-nennt-stand), weil eine Testdatei genau einem TEST gehört (R-29).
- Vertragstest SCHEMA-sicht-bild: das Verb endet mit Exit 1 ('Format starts_with nicht unterstuetzt': SichtBildSchema nutzt startsWith). Der Vertrag liegt im Graph-Kern, nicht in diesem CR; Lücke, gemeldet.
- Rot-zuerst: die Tests entstanden mit der Funktion; Abweichung. Nachgeholt durch Sabotage (Zeichenbreite 0,6 auf 0,3): vier Fälle in sicht-bild-handylesbar wurden rot, danach wiederhergestellt.

- Nachauftrag CR-SM-542: `SCHEMA-sicht-bild` erzeugt den Vertragstest jetzt (`npx graphcode vertragstest SCHEMA-sicht-bild`, Exit 0, 56 Faelle, ein Fall verworfen: staende Variante 2 „Tupel zu kurz“). Datei `tests/vertrag/SCHEMA-sicht-bild.vertrag.test.ts` an `TEST-vertrag-sicht-bild` gebunden (testRefs), gefahren (57 Tests gruen), `verify:model:messen` und `type-check` Exit 0, Fehlerzahl 0 vorher und nachher. Voraussetzung: die Zeile `regex(/^<svg/)` statt `startsWith` aus CR-SM-542 liegt im Nachbarordner `strang/sicht-zeichner/sigloch-modules` als uncommittete Arbeitsaenderung (Paket gebaut); die Zweige fuehrt der Koordinator zusammen.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** kein Host in /Users/andreas/Developer/dev/graphcode (keine host.sock).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
