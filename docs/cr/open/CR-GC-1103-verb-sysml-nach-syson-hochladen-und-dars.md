# CR-GC-1103: Verb: SysML nach SysON hochladen und Darstellungen anlegen

**Erstellt:** 2026-12-05
Entscheidung des Autors, 2026-12-05

---

## Befund

SysON 2026.11.0 legt aus dem SysML-Text nur die Sicht-Definition an, keine Darstellung (gemessen in CR-SM-506, sigloch-modules). Die 27 Darstellungen von sirail hat ein Abnahme-Skript über die Schnittstelle von SysON angelegt.

## Zielbild

`graphcode render sysml --syson <adresse> --projekt <name>` schreibt den Export wie bisher und lädt ihn danach in ein neues SysON-Projekt `<name>`; je exportierter Sicht legt es die Darstellung an. Die Adresse ist ein Pflichtwert des Aufrufs, kein Vorgabewert: `--syson` ohne `--projekt` und `--projekt` ohne `--syson` sind Fehler, ohne beide Flags verhält sich `render sysml` wie vorher.

**Root Cause des Befunds:** SysON übernimmt aus dem Text die `ViewUsage`, aber keine Darstellung (CR-SM-506, an SysON 2026.11.0 gemessen); die Darstellung legt `createRepresentation` an, bisher ein Skript außerhalb des Repos.

## Entwurf

1. **Flags an `render sysml`, kein neues Verb.** Ein neues Verb braucht eigene Modellknoten, Optionen- und Summary-SCHEMA mit Vertragstests, den Eintrag in `CliVerbSchema` und den Test, der dessen Zahl festhält; die Aufgabe ist ein Schritt hinter dem Export, derselbe Eingang (Graph), dieselbe Ausgabe (Datei).
2. **Die Abbildung Sichtart zu Darstellung** steht im Code des Verbs: `InterconnectionView` zu „Interconnection View", `ActionFlowView` zu „Action Flow View", `GeneralView` zu „General View", `StateTransitionView` zu „State Transition View"; die Sicht mit dem Kurznamen `Sicht.Anforderungen` zu „Requirements Table View" (SysON wählt die Beschreibung nicht aus der Sichtart; CR-SM-506).
3. **SysON-Anfragen:** `createProject` (Vorlage `sysmlv2-template`), Upload `<adresse>/api/graphql/upload` (multipart, `uploadDocument`), je Sicht Suche nach der `ViewUsage` (`search`), `representationDescriptions`, `createRepresentation`. Jede Antwort wird gegen ein Zod-Schema geprüft (RC-04).
4. **Fehler sind laut:** Ein GraphQL-Fehler, eine Antwort, die kein JSON ist (falsche Adresse), oder eine nicht erreichbare Adresse wirft mit der Adresse im Text. Eine Sicht, die SysON nicht findet oder für die es keine Beschreibung gibt, steht in `fehlend` der Zusammenfassung, Exit 1.
5. **Zusammenfassung:** `syson { projekt, meldungen, darstellungen[], fehlend[] }` neben `out`, `bytes`, `nichtExportiert`.

## Umfang

`src/surface/syson-client.ts` (neu), `src/surface/sysml-verbs.ts`, `src/cli.ts`, `src/surface/cli-args.ts`, `tests/syson-laden.test.ts` (neu, Stellvertreter-Server im Test), `tests/vertrag/SCHEMA-render-sysml-optionen.vertrag.test.ts` und `…-summary.vertrag.test.ts` (erzeugt aus dem Modell), `scripts/model-test-set.json`, diese CR-Datei. Dazu `docs/graph/*`.

Erwartete Dateien (9).

## Akzeptanzkriterien

- [x] Test rot zuerst (5 von 6 gegen den alten Stand) gegen einen Stellvertreter-Server im Test (kein Live-SysON in der Suite, FAQ `test-kein-live-zustand`): Projekt, Upload mit dem Text des Exports, je Sicht eine `createRepresentation` mit der Beschreibung der Tabelle; unbekannte Sicht in `fehlend`; GraphQL-Fehler und unerreichbare Adresse werfen; Pflichtadresse.
- [x] Abnahme von Hand gegen das echte SysON (`syson-app-1`, 2026.11.0): `render sysml --syson http://localhost:8080 --projekt sm1103-abnahme` am sirail-Modell (Kopie in einem Wegwerf-Repo mit den `realRef` der beiden Automaten): 29 Sichten, 29 Darstellungen angelegt (30 im Projekt mit `view1` der Vorlage), `fehlend` leer, 426 Meldungen beim Import (Rest in CR-SM-511). Bild, nicht committet: `/Users/andreas/Developer/dev/aise-bok/docs/project/sysml-v2-2026-12-05/8-syson-laden-struktur.png` (Struktur Sirail, Handgriff „Arrange all" nicht nötig: die Darstellung entsteht mit dem Aufruf).
- [x] Probeprojekte in SysON gelöscht (alle des Strangs, einzeln nach Kennung), `sm506-abnahme` bleibt.

---

## Entscheidungen

keine

## Im Bau entschieden

- **Flags an `render sysml`, kein neues Verb** (Begründung im Entwurf). `--syson` und `--projekt` gehören zusammen; der Vertrag (`syson: { url, projekt }`, beide Pflicht) lehnt das eine ohne das andere ab, das CLI meldet es mit Exit 1.
- **Das Projekt ist immer neu:** Das Verb legt es an und löscht nichts. Ein vorhandenes Projekt gleichen Namens bleibt unberührt, SysON erlaubt gleiche Namen.
- **Kein Löschen von Darstellungen oder Projekten im Verb:** Aufräumen von Probeprojekten ist Sache des Anwenders (hier einzeln nach Kennung).
- **Die SysON-Schnittstelle ist im Modell nicht abgebildet** (kein ACTOR, kein FLOW zu SysON): Die Beschreibungen von FUNC und beiden SCHEMA nennen sie; die Modellierung des Fremdsystems braucht eine eigene Entscheidung des Autors (FAQ `fremdsystem-als-akteur`).
- **Der Stellvertreter im Test ist ein HTTP-Server im Prozess**, keine Mocks im Verb: Der Client spricht echtes HTTP, echte multipart-Anfragen.

---

## Umfang laut `graph_impact`

`relation`-Kanten des CR auf `FUNC-render-sysml-verb`, `SCHEMA-render-sysml-optionen`, `SCHEMA-render-sysml-summary`. Die Tests der beiden SCHEMA sind erzeugt (`graphcode vertragstest`).
