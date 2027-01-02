# CR-GC-1257: Rahmen je Box aus dem Modell: nur Erlaubtes benutzbar, Adapter je Sprache mit gleichem Prüfkatalog

**Erstellt:** 2026-12-31
CR-GC-1205, CR-GC-1256 / bok/items/ITEM-2026-2130.json

---

Schnitt vom 2026-12-31, Bau freigegeben am 2027-01-01. Letzter CR der Reihe, setzt CR-GC-1256, CR-GC-1258 (Besitzer der gemeinsam genutzten Dateien) und CR-GC-1259 bis CR-GC-1261 (Grenzen der Boxen vollständig im Modell) voraus. Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 2, 3 und 8.

## Befund

Der Vertrag einer Box sagt, was übergeben wird. Er sagt nicht, was die Box innen benutzt. Greift sie heimlich auf Datei, Netz oder eine fremde Box zu, bleiben die übergebenen Daten richtig, und kein Vertragstest merkt es.

Gemessen in CR-GC-1205 (17 eingebaute Abweichungen, je ein Beispiel, Stand `d62d2f93`): 6 verhindert, 1 gemeldet, 10 unbemerkt. Eine Sperre nur der Importe machte 2 der 10 sichtbar (A04 Dateizugriff, A08 geteilter Zustand). Netz (`fetch`, A05) und Umgebung (`process.env`, A06) laufen über globale Namen und brauchen keinen Import. Die damalige Liste war von Hand eingefroren: Wer sie im selben Commit erweitert, kommt durch.

Zwei Prüfungen entstehen heute schon aus dem Modell: Vertragstests aus dem Vertrag (FUNC-erzeuge-vertragstests) und die Typbindung aus Funktion und Verträgen (FUNC-erzeuge-typbindung). Es fehlt die dritte: was die Box benutzen darf.

Der Prüfweg ist heute an TypeScript gebunden. Eine Box in einer anderen Sprache bräuchte einen anderen Weg, und nichts stellt sicher, dass der gleich streng ist.

## Ziel

- Aus dem Modell entsteht je Box ein Rahmen: was sie benutzen darf. Alles andere ist gesperrt. Niemand pflegt eine Liste.
- Der Rahmen ist sprachneutral. Ein Adapter je Sprache übersetzt ihn in das, was die Sprache erzwingen kann.
- Jeder Adapter besteht denselben Prüfkatalog. Modell und Code stimmen damit in jeder Sprache gleich gut überein, auch wenn die Mittel verschieden sind.

## Umfang

**1. Rahmen ableiten (sprachneutral).** Dritter Erzeuger neben Vertragstest und Typbindung, reine Funktion: Modell rein, Rahmen je Box raus, mit Zod-Vertrag. Der Vertrag enthält keinen Begriff einer Programmiersprache.

| Im Modell | Im Rahmen |
|---|---|
| Fluss zu einer Funktion | nur deren öffentliche Schnittstelle |
| Fluss zu einem Akteur | die Zugriffsklasse dieses Akteurs (fremdes Programm, Netz) |
| Parameter in einer Anforderung | genau dieser Wert |
| nichts davon | gesperrt |

Reine Bibliotheken ohne Zugriff nach außen bleiben frei. Innerhalb der Box ist alles frei, auch neue private Helfer.

**2. Drei Formen vor dem Bau klären:** Uhr, Zufall und Dateien, die nur eine Funktion nutzt. Nach FAQ sind sie kein Akteur, und als Parameter passen sie nicht ohne Weiteres. Grundlage ist die Zählung aus CR-GC-1256. Entschieden am 2027-01-01, siehe „Entscheidungen“: Erlaubnis in der Anforderung. Braucht die Antwort eine Änderung an contracts oder Regeltext, wird der Wortlaut vorher freigegeben.

**3. Adaptervertrag.** Rein: Rahmen und Quellcode der Box. Raus: je Verstoß Stelle, benutztes Mittel und fehlender Fluss, dazu die Liste dessen, was dieser Adapter nicht prüfen kann. Welcher Sprachaufruf zu welcher Zugriffsklasse gehört, steht nur im Adapter. Unbekannte Mittel gelten als gesperrt, nicht als frei.

**4. Prüfkatalog.** Die 17 Abweichungen aus CR-GC-1205, beschrieben ohne Sprachbegriffe, mit erwartetem Urteil. Jeder Adapter bringt je Fall ein Codebeispiel in seiner Sprache mit und läuft gegen denselben Katalog.

| Fälle | Erwartung |
|---|---|
| Datei, Netz, Umgebung (A04 bis A06), geteilter Zustand (A08) | gesperrt durch den Rahmen |
| zusätzlicher optionaler Parameter (A11) | gesperrt durch eigene Prüfung im Adapter: Signatur gleich Modell |
| neuer Export oder neue Datei ohne Funktion im Modell (A14, A15) | gesperrt, sobald Code außerhalb der Box ihn benutzt; ungenutzt oder nur im eigenen Block genutzt: erlaubt. Der Katalog prüft beide Hälften |
| Aufrufe ohne Fluss (A02, A03, A07), Signatur (A12, A13), Realisierung fehlt (A16) | gesperrt, auch in der CI statt nur im Hook |
| Vertrag gelockert (A09), Funktion ausgehöhlt (A17) | erkannt wie heute, A17 nur, soweit mit dem Rumpf auch Aufrufe verschwinden |
| Vertrag um ein Feld erweitert (A10) | als Lücke genannt: Das Modell verweist auf den Vertrag im Code und kennt seine Felder nicht |
| private Hilfsfunktion (A01) | erlaubt: innen ist frei. Gegenprobe gegen eine zu strenge Sperre |

**5. TypeScript-Adapter.** Importe, dynamische Importe und globale Zugriffe, zunächst je Datei statt je Funktion. Liegen mehrere Funktionen in einer Datei, gilt die Summe ihrer Rahmen; der Bericht nennt diese Dateien. Läuft im Hook und in der CI.

**6. Vertrag gegen eine zweite Sprache prüfen, ohne Bau.** Den Katalog für Rust auf dem Papier durchgehen und je Fall das Mittel nennen, mit nachgeschlagener Quelle. Ausgangspunkt, noch nicht nachgeschlagen: Sichtbarkeit über Crate-Grenzen, verbotene Funktionen über den Linter, Signaturen über den Compiler. Auch dort genügt die Importliste nicht, weil sich ein Dateizugriff mit vollem Pfad ohne Import schreiben lässt. Zeigt sich ein TypeScript-Begriff im Rahmen oder im Adaptervertrag, wird er entfernt.

**Alter Pfad:** `tests/import-boundaries.test.ts` prüft die Richtung zwischen Schichten. Sagt der Rahmen dasselbe, entfällt der überlappende Teil; zwei Listen für dieselbe Grenze bleiben nicht.

## Aus dem Bau der Grenzen (CR-GC-1259)

- Ein Name im Barrel `src/index.ts` ist veröffentlicht, nicht benutzt; er zählt nicht als Grenze.
- Verträge und Listen ihrer Glieder sind frei, auch wenn sie keinen Eintrag haben: `MergeConflictSchema`, `Mitglieder` in `harness-handle-contract.ts`.
- Der Vergleich Aufruf gegen Fluss meldet noch sechs Stellen, jede wird hier eingeordnet oder bekommt ihren Fluss: `host-shim.ts` (GraphCodeHarness, in CR-GC-1261), `harness.ts` (impactedTests), `write.ts` (replayBranchLog), `graph-store.ts` (schemaFingerprint), `mcp-server.ts` und `cli-dispatch.ts` (`instanceof StoreOwnershipError`).
- Aus CR-GC-1260: `cli-dispatch.ts` fängt `TypbindungNichtPruefbar` per `instanceof`; das ist der Fehlerweg, kein eigener Fluss.
- Aus CR-GC-1260: `helpForRules` (`src/projections/help.ts`) hat in `src` keinen Aufrufer. Ein unbenutzter Export zählt nicht als Nutzer, sonst stehen `help-content.ts` und `tool-help.ts` als Befund da. Entfernen: CR-GC-1222.
- Aus CR-GC-1260: Ein Wert aus einem Paket wird direkt vom Paket importiert, nicht über die Datei eines fremden Moduls, die ihn weitergibt.

## Abnahme

- Der Katalog läuft für den TypeScript-Adapter, je Fall mit dem Urteil der Tabelle. Jeder gesperrte Fall ist einmal rot gesehen.
- Unveränderter Code: 0 Verstöße. Ein Fund ist entweder eine Lücke im Modell oder ein Fehler im Code und wird dort behoben, nicht über eine Ausnahmeliste.
- Einen Fluss im Modell entfernen macht den zugehörigen Zugriff im Code rot; ihn wieder eintragen macht ihn grün. Eine andere Änderung ist dafür nicht nötig.
- Ein Commit am Hook vorbei wird in der CI rot.
- Ein Test belegt, dass Rahmen und Adaptervertrag keine Sprachbegriffe enthalten: Ein zweiter, kleiner Test-Adapter mit erfundener Syntax läuft gegen denselben Vertrag und Katalog.
- Die Prüfung für Rust liegt je Fall vor, mit Quelle und genannten Lücken.
- `rules_get_violations` mit `scope: "all"`: 0 Fehler. `npm run type-check` und `npm run verify:code` grün.

## Nicht in diesem CR

- Rust-Adapter bauen: eigener CR, sobald es eine Box in Rust gibt. Abnahme dann: derselbe Katalog mit denselben Urteilen.
- Sperre je Funktion statt je Datei: erst, wenn der Bericht zeigt, dass gemeinsame Dateien Verstöße verdecken.
- Andere Domänen (Schaltplan, CAD): Der Rahmen darf sie nicht ausschließen, gebaut wird nur Code.
- Rollout in andere Repos: erst, wenn deren Modell vollständig ist.
- Verhalten in der Box: Das sichern Vertrag und Tests, nicht der Rahmen.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wie stehen Uhr, Zufall und Dateien, die nur eine Funktion nutzt, im Modell? | Als Erlaubnis in einer Anforderung der Funktion: Sie nennt das Mittel, bei Dateien mit Pfad. Alles Ungenannte ist gesperrt. | Entscheidung des Auftraggebers, 2027-01-01. Verworfen: Uhr, Zufall und Dateizugriff als Parameter übergeben; das ändert sehr viele Signaturen (Zählung in CR-GC-1256: 14 Funktionen mit Uhr, bis zu 58 mit Dateizugriff). Eine einzelne Funktion darf die Zeit weiter als Parameter bekommen. |
| Muss jeder Export im Modell stehen? | Nein. Ins Modell muss, was die Box verlässt, also außerhalb ihres Funktionsblocks oder Moduls benutzt wird. | Entscheidung des Auftraggebers, 2027-01-01, in Fortführung von „innen frei“ (FAQ `was-ins-modell-code`). Verworfen: jeder Export steht im Modell; das wären 329 statt 99 Stellen und viele innere Helfer. |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

### Messung vor dem Bau (Stand d3e45cd5, nach CR-GC-1258 bis CR-GC-1261)

| Gezählt in `src/` | Wert |
|---|---|
| Dateien, davon ohne Funktion, davon mit mehreren Funktionen | 142 / 55 / 43 |
| Exportierte Funktionen mit Modellfunktion, davon mit mehr als einem Parameter (A11) | 138 / 0 |
| Zugriffe nach außen | 414 (Datei 287, Umgebung 78, Uhr 29, Programm 7, Signal 6, Netz 3, Zufall 3, unklar 1) |
| Erlaubnisse im Modell | 0 |

Erster Lauf des Adapters: 415 Zugriffe ohne Erlaubnis, 3 Befunde des Abgleichs, 0 Signaturen. Es fehlten nur Erlaubnisse, einzelne Flüsse und Besitzer. Nach dem Bau: 0 Verstöße, 408 Stellen nicht prüfbar (245 Nutzungen eingetragener fremder Pakete, 163 berechnete Pfade), 43 Dateien mit mehreren Boxen.

### Form im Modell

- Anforderung einer Funktion: `[erlaubt <art>]`. Akteur: `[zugriff <art>]`. Eine unlesbare Klammer ist ein Befund, keine Erlaubnis. Weder contracts noch Regeltext sind geändert.
- Datei: `[erlaubt datei <pfad>]` (genau dieser), `[erlaubt datei <ordner>/*]` (der Ordner und alles darunter), `[erlaubt datei *]` nur, wo der Aufrufer den Pfad nennt. Mehrere Pfade sind mehrere Klammern. Der Anforderungssatz zu `*` sagt, wer den Pfad nennt.
- Umgebung: `[erlaubt umgebung <NAME>]` liest genau diese Variable, `[erlaubt umgebung *]` reicht die ganze Umgebung weiter (auch ein Name, der erst zur Laufzeit feststeht), `[erlaubt umgebung]` sind die Angaben zum Prozess ohne Variable (Arbeitsordner, Plattform, Prozessnummer, Argumente).
- Arten neben Datei, Netz, Programm, Signal, Umgebung, Uhr, Zufall: `nachladen` (Modul zur Laufzeit aus berechnetem Namen laden), `konsole` (Ein- und Ausgabe des Prozesses, auch `console` und `readline`) und `ende` (Prozess beenden, Exit-Code setzen). Beides wirkt über die Box hinaus und ist deshalb eine eigene Art, nicht frei.
- `import.meta.url` (auch `dirname`, `filename`) ist frei: der eigene Ort des Moduls greift auf nichts zu; der Dateizugriff damit braucht weiter seine Erlaubnis.
- Eingetragen: 64 Anforderungen und 6 Akteure.

### Was der Adapter nicht kennt, ist gesperrt

- Er kennt die reinen Bausteine und Prozess-Angaben und die mit einer Zugriffsart. Alles andere ist „unklar“, nennt das Mittel und lässt sich nicht erlauben: eingebaute Bausteine wie `node:vm`, `node:inspector`, `node:sqlite`, unbekannte Angaben an `process`, unbekannte globale Namen, `eval`, `Function`, `globalThis[…]`.
- `require` und `await import` eines bekannten Moduls, auch verkettet und über `createRequire`, zählen wie ein Import; ein berechneter Name ist `nachladen`. Ein Alias von `globalThis` oder `process` wird verfolgt.
- Fremde Pakete: erlaubt ist, was im Paketmanifest des Repos steht (gelesen über `extractCodeFacts`, als Feld `abhaengigkeiten` an den Adapter); ein nicht eingetragenes ist ein Verstoß, ein eingetragenes steht unter nicht prüfbar.
- Pfade aus Konstanten derselben oder einer importierten Quelldatei und aus `join`/`resolve` mit einer Wurzel (Name endet auf `root`) als erstem Teil löst der Adapter auf. Was berechnet bleibt, steht unter nicht prüfbar.

### Dateierlaubnisse, die vorher `*` waren

39 Boxen, davon 11 weiter mit `*`. Berechnete Pfade unter nicht prüfbar: vorher 59, nachher 163. Die Zahl steigt, weil ein enger Pfad einen berechneten nicht mehr deckt und er deshalb genannt wird.

| Funktion | vorher | nachher | Grund |
|---|---|---|---|
| `FUNC-installierte-contracts` | `*` | `node_modules/@sigloch/contracts/package.json` | Ort folgt aus der Aufgabe |
| `FUNC-neueste-aenderung` | `*` | `*` | Das Verzeichnis nennt der Aufrufer. |
| `FUNC-aufrufbereich` | `*` | `tsconfig.json` | Ort folgt aus der Aufgabe |
| `FUNC-check-code-conformance` | `*` | keine | greift nicht selbst zu, Erlaubnis entfernt |
| `FUNC-extract-code-facts` | `*` | `tests/*`, `docs/cr/*`, `package.json`, `src/*` | Ort folgt aus der Aufgabe |
| `FUNC-evaluate-all` | `*` | `.` | Ort folgt aus der Aufgabe |
| `FUNC-mutate` | `*` | `tests/*`, `.` | Ort folgt aus der Aufgabe |
| `FUNC-intent-abdeckung` | `*` | `.graphcode`, `.graphcode/target-profile.json` | Ort folgt aus der Aufgabe |
| `FUNC-target-profile-load` | `*` | `.graphcode`, `.graphcode/target-profile.json` | Ort folgt aus der Aufgabe |
| `FUNC-deduce-tests` | `*` | `tests/*` | Ort folgt aus der Aufgabe |
| `FUNC-sicht-ablage` | `*` | `docs/sichten/*` | Ort folgt aus der Aufgabe |
| `FUNC-plan-code-lane` | `*` | `tests/*`, `src/*`, `scripts/model-test-set.json` | Ort folgt aus der Aufgabe |
| `FUNC-test-ingest` | `*` | `tests/*` | Ort folgt aus der Aufgabe |
| `FUNC-codestand` | `*` | `.` | Ort folgt aus der Aufgabe |
| `FUNC-emit-trajectory` | `*` | `*` | Den Zielordner nennt der Aufrufer. |
| `FUNC-stand-verlauf` | `*` | keine | greift nicht selbst zu, Erlaubnis entfernt |
| `FUNC-gve-supervise` | `*` | `.graphcode/*` | Ort folgt aus der Aufgabe |
| `FUNC-host-socket` | `*` | `.graphcode/*` | Ort folgt aus der Aufgabe |
| `FUNC-import-code-verb` | `*` | `*` | Den gelesenen Ordner nennt der Aufrufer. |
| `FUNC-graph-import-doc-structure` | `*` | `gc-import-doc-` | Wegwerf-Ordner unter dem Temp-Verzeichnis, der Pfad steht erst zur Laufzeit fest |
| `FUNC-init-verb` | `*` | `pnpm-lock.yaml`, `yarn.lock` | Ort folgt aus der Aufgabe |
| `FUNC-messaufbau` | `*` | `*` | Die Graphdatei nennt der Aufrufer. |
| `FUNC-rahmen-verb` | `*` | `src/*` | Ort folgt aus der Aufgabe |
| `FUNC-render-verb` | `*` | `*` | Die Zieldatei nennt der Aufrufer. |
| `FUNC-rewind` | `*` | `.graphcode/*` | Ort folgt aus der Aufgabe |
| `FUNC-guardrails-content` | `*` | `.claude/commands/*` | Ort folgt aus der Aufgabe |
| `FUNC-harness-cli` | `*` | `CLAUDE.md`, `.gitignore`, `package.json`, `.claude/*`, `.aimprove/*`, `.graphcode/*`, `.mcp.json`, `opencode.json`, `.opencode/*` | Ort folgt aus der Aufgabe |
| `FUNC-sync-skills` | `*` | `.claude/*`, `.opencode/*` | Ort folgt aus der Aufgabe |
| `FUNC-collect-status` | `*` | `node_modules/@sigloch/graphcode/package.json`, `.` | Ort folgt aus der Aufgabe |
| `FUNC-import-sysml-verb` | `*` | `*` | Die importierte Datei nennt der Aufrufer. |
| `FUNC-render-sysml-verb` | `*` | `*` | Die Zieldatei nennt der Aufrufer. |
| `FUNC-tool-context` | `*` | `.graphcode/prompts/*` | Ort folgt aus der Aufgabe |
| `FUNC-typbindung-verb` | `*` | `*` | Die Bindungsdatei nennt der Aufrufer. |
| `FUNC-upgrade` | `*` | `package.json`, `node_modules/@sigloch/graphcode/dist/cli.js` | Ort folgt aus der Aufgabe |
| `FUNC-vertragstest-verb` | `*` | `src/*` | Ort folgt aus der Aufgabe |
| `FUNC-erzeuge-vertragstests` | `*` | `*` | Quell- und Zielordner nennt der Aufrufer. |
| `FUNC-merge-nodes` | `*` | `*` | Das Zweigprotokoll nennt der Aufrufer. |
| `FUNC-extract-mode-machines` | `*` | `src/*` | Ort folgt aus der Aufgabe |
| `FUNC-modelldatei` | `*` | `*` | Die Modelldatei nennt der Aufrufer. |

### Namensregeln für gemeinsam Genutztes

- Eine Datei ohne Funktion erbt die Boxen ihrer Benutzer.
- Eine Datei mit mehreren Funktionen darf die Summe ihrer Boxen; der Bericht nennt sie.
- Typen, Verträge, Listen ihrer Glieder, `instanceof` und der Sammelexport `src/index.ts` sind frei.
- Jeder andere Wert, der keine Funktion im Modell ist, bleibt in seinem Funktionsblock und Modul.
- Aufrufe über Boxgrenzen prüft weiter allein der Abgleich (RC-01, RC-12, RC-13).

### Prüfort

- Verb `graphcode rahmen`, Exit 1 bei Verstoß. Aufgerufen in der CI, im `pre-commit` dieses Repos bei Änderungen unter `src/` oder `docs/graph/`, und in `npm run verify:code` unter derselben Bedingung.
- Das Zählskript `scripts/aussenzugriffe.mjs` und sein Test sind entfallen; die Zählung steht im Adapter, die Fälle im Prüfkatalog. Statt einer festen Liste erlaubter Umgebungsnamen nennt die Erlaubnis der Box den Namen.
- Der Bericht des Verbs nennt je Art des nicht Prüfbaren eine Zeile mit ihren Dateien, dann die Dateien mit mehreren Boxen, die Verstöße zuletzt, damit sie im Hook sichtbar bleiben.
- Den Abbruch eines Verbs meldet `main` selbst; `src/cli.ts` hat keine Box und greift auf nichts mehr zu.
- `tests/import-boundaries.test.ts` bleibt: Der Rahmen prüft keine Schichtrichtung, nichts überlappt.

### Gefunden und nicht geändert

- `GRAPHCODE_HOST_PORT` wird zweimal gelesen (Verb `host`, mit 0 für einen freien Port; Start der Brücke, nur wenn gesetzt). Zwei Einstiege mit verschiedener Bedeutung.

### Lücken des TypeScript-Adapters

- Vertrag um ein Feld erweitert (A10).
- Eine weitergereichte Referenz auf die Funktion einer anderen Box wird nicht gesehen.
- Berechnete Pfade bei einer Erlaubnis mit Pfad oder Muster sind nicht prüfbar: Eine Box mit irgendeiner Dateierlaubnis kommt mit einem berechneten Pfad durch, er wird nur genannt. Eine Wurzel erkennt der Adapter nur am Namen.
- Teilen sich Boxen eine Datei, gilt dort die Summe ihrer Erlaubnisse.
- Was ein fremdes Paket innen tut.
- A09 (Vertrag gelockert) trägt der bestehende Vertragstest, A17 der bestehende Abgleich.

### Prüfung für Rust, auf dem Papier

| Fall | Mittel in Rust | Quelle | Lücke |
|---|---|---|---|
| A01 private Hilfsfunktion | ohne `pub` privat, im eigenen Modul und darunter nutzbar | R1 | keine |
| A02 fremde Funktion ohne Modellfunktion | Sichtbarkeit: `pub(crate)`, `pub(in pfad)`; zwischen Crates nur `pub` | R1 | `pub(in …)` reicht nur zu Vorfahren; ein Block, der kein Teilbaum ist, braucht eine eigene Crate oder eine eigene Prüfung |
| A03, A07 Aufruf ohne Fluss | eigene Prüfung über den Syntaxbaum wie beim Abgleich; zwischen Crates bricht eine nicht eingetragene Abhängigkeit den Bau | eigene Prüfung | Makros sind im Syntaxbaum nicht aufgelöst |
| A04, A05, A06 Datei, Netz, Umgebung | Linter Clippy: `disallowed-methods`, `disallowed-types`, `disallowed-macros` in `clippy.toml`, je Crate aus dem Rahmen erzeugt; Stufe `forbid`, die kein Attribut im Code senkt | R2, R3 | Sperrliste statt Erlaubnisliste: Unbekanntes bleibt frei, anders als im Auftrag. Nötig ist zusätzlich eine Liste erlaubter Abhängigkeiten. `--cap-lints` senkt `forbid` |
| A08 geteilter Zustand | `static mut` braucht `unsafe` (Crate mit `unsafe_code` auf `forbid`); ein `static` mit innerer Veränderbarkeit ist ohne `unsafe` möglich und über die Sichtbarkeit zu begrenzen | R4, R1 | innerhalb der Sichtbarkeit frei |
| A09, A10 Vertrag | Vertragstest wie heute | eigener Test | A10 bleibt Lücke |
| A11, A12, A13 Signatur | Eingänge aus `syn::Signature` (Feld `inputs`) gegen das Modell; `Option<T>` ist ein Parameter wie jeder andere | R5 | durch Makros erzeugte Signaturen |
| A14, A15 neuer Export oder neue Datei | wie A02; eine Datei zählt erst als Modul, wenn sie eingebunden ist | R1 | wie A02 |
| A16 Realisierung gelöscht | Abgleich der Bindung | eigene Prüfung | keine |
| A17 ausgehöhlt | Abgleich der Aufrufe | eigene Prüfung | wie heute nur, soweit Aufrufe verschwinden |
| außerhalb des Katalogs | Build-Skripte laufen beim Bau mit vollem Code und ohne Sandbox | R6 | `build.rs` und Prozedurmakros liegen außerhalb des Rahmens |

R1 https://doc.rust-lang.org/reference/visibility-and-privacy.html, R2 https://doc.rust-lang.org/clippy/lint_configuration.html, R3 https://doc.rust-lang.org/rustc/lints/levels.html, R4 https://doc.rust-lang.org/reference/items/static-items.html, R5 https://docs.rs/syn/latest/syn/struct.Signature.html, R6 https://doc.rust-lang.org/cargo/reference/build-scripts.html (abgerufen 2027-01-02). Nicht an Code erprobt. Rahmen und Adaptervertrag brauchen dafür keine Änderung.

### Nicht exportiert oder unverträglich

Keine bestehende Signatur ist geändert. Neu im Paket: das Verb `graphcode rahmen`. Im Modell neu: die Anfrage des Verbs an den Leser der Code-Fakten (`FLOW-code-fakten-anfrage-rahmen`) und die Antwort an das Verb. Die Werteliste des Vertrags `CliCommand` ist um `rahmen` erweitert; sein Vertragstest ist neu erzeugt.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 2560, Tiefe 1, Wurzeln: `FUNC-erzeuge-typbindung`, `FUNC-typbindung-verb`, `FUNC-erzeuge-vertragstests`, `FUNC-extract-code-facts`, `FUNC-check-code-conformance`._

Reichweite: 24 Elemente (FLOW 16, FUNC 8); Blackbox-Rand 12, nicht geoeffnet.

Dateien (realRef, 7):
- src/kernel/conformance.ts
- src/kernel/harness.ts
- src/projections/sicht-ablage.ts
- src/projections/typbindung.ts
- src/projections/vertragstest.ts
- src/surface/typbindung-verb.ts
- src/surface/vertragstest-verb.ts

Tests (`graph_tests`, 25):
- tests/call-edges.test.ts
- tests/conformance.live-test-cases.test.ts
- tests/conformance.test.ts
- tests/conformance.wrapped-symbols.test.ts
- tests/mode-machines.test.ts
- tests/typbindung.test.ts
- tests/vertrag-ausdruck.test.ts
- tests/vertrag/SCHEMA-code-facts.vertrag.test.ts
- tests/vertrag/SCHEMA-extract-code-facts-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-extract-mode-machines-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-live-test-cases-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-live-test-cases.vertrag.test.ts
- tests/vertrag/SCHEMA-mode-machine-extraction.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-rule-violation.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-pfad.vertrag.test.ts
- tests/vertrag/SCHEMA-snapshot-stand.vertrag.test.ts
- tests/vertrag/SCHEMA-store-graph.vertrag.test.ts
- tests/vertrag/SCHEMA-typbindung-eingabe.vertrag.test.ts
- tests/vertrag/SCHEMA-typbindung-ergebnis.vertrag.test.ts
- tests/vertrag/SCHEMA-typbindung-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-anfrage.vertrag.test.ts
- tests/vertrag/SCHEMA-vertragstest-bericht.vertrag.test.ts
- tests/vertragstest-paket-export.test.ts
- tests/vertragstest.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
