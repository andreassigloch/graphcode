# CR-GC-1172: 48 Testdateien hängen an etwas, das sie nicht prüfen (Skill-Version, lebendes Modell, Katalogzahl, Rechnerlast, Git-Historie)

**Erstellt:** 2026-12-23
**Item:** bok/items/ITEM-2026-2077.json

---

Vollständige Liste: `bok/docs/konzept/tests-ohne-unnoetige-abhaengigkeiten.md`, Abschnitt 3.

## Befund
48 Testdateien (graphcode 35, sigloch-modules 13) hängen an etwas, das sie nicht prüfen. Gefunden per Mustersuche und
Sichtung am Code, ohne Testlauf.

## Zielbild
Ein Test wird nur rot, wenn das kaputt ist, was er prüft. Kein Test wird gelockert (FAQ `nicht-lockern`): Was er heute an
Fehlern fängt, fängt er danach auch.

## Umfang
Jedes Repo bearbeitet seine Dateien. Über dem Dateilimit in Teile schneiden, in dieser Reihenfolge:
1. Gruppe A, feste Skill-Version (graphcode, 10 Dateien): die feste Zahl streichen. Inhaltsprüfungen bleiben.
2. Gruppe C, Katalogzahlen (9 Dateien): aus der Quelle ableiten oder die Eigenschaft prüfen.
3. Gruppe B, lebendes Modell als Testmaterial (27 Dateien, eine davon auch in A): eingefrorene Kopie wie in CR-SM-455 oder
   kleines Beispielmodell. Eine gemeinsame Kopie je Repo, nicht eine je Test.
4. Gruppen D und E: perf.advisory-roundtrip (CR-GC-1167 besteht schon), topology-betweenness, whitebox-messung.

## Nicht Teil
- Tests, deren Gegenstand das Modell selbst ist, und Vertragstests mit Inhalts-Hash.
- Die 9 Grenzfälle aus Gruppe F: im CR mit Empfehlung nennen, nicht ändern.
- Skills und Hooks (Änderungsstopp seit 20.12.2026).

## Akzeptanz
1. Je geänderter Datei: Der Test war mit absichtlich gebrochener Funktion rot (se-test, Punkt 5).
2. Gegenprobe: Eine Kopie des Modells mit einem zusätzlichen CR-Knoten und eine erhöhte Skill-Version machen keinen der
   geänderten Tests rot.
3. Volle Suite grün bis auf benannten Vorbestand.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Schnitt an der Dateigrenze (10 Dateien): Dieser CR baut Gruppe A (10 Dateien). Gruppe B geht an CR-GC-1176 (9 Dateien und die gemeinsame Kopie) und CR-GC-1177 (9 Dateien), Gruppen C, D, E an CR-GC-1178 (8 Dateien). Grund: Umfang laut CR über der Dateigrenze; die Reihenfolge des CR (A, C, B, D/E) bleibt.
- Gruppe A, Regel je Fundstelle: Eine Prüfung, die nur die Zahl prüfte, heißt jetzt "der Kopf trägt eine Version" (`^version: \d+$`) und fängt weiter einen fehlenden Kopf. Steht die Zahl neben Inhaltsprüfungen im selben Fall (irr-fremde-quellen, author-uc, author-actor in top-level-ausloeser), entfällt nur die Zahlzeile; die Inhaltszeilen bleiben. skill-cdr: der Test mit `version: 4` entfällt, der Kopftest `version: \d+` desselben Skills besteht schon.
- Untergrenzen (`toBeGreaterThanOrEqual`) bleiben: eine erhöhte Version macht sie nicht rot.
- skill-modulebene-felder: `version: 0` (Entwurf) entfällt; der Fall prüft weiter, dass `se-modulebene.md` nicht ausgeliefert wird, die Prämisse mit `se-laufzeit.md` bleibt.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
