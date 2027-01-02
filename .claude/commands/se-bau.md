---
name: se-bau
version: 27
description: Bau eines CR in zwei Rollen — Koordinator (Sitzung eines Strangs) startet je CR einen Agenten, prüft vor dem Einhängen Fehlerzahl, Marken und Kettenbewertbarkeit, schließt jeden CR beim Einhängen mit einem Commit; Umsetzer (Agent) baut aus dem Ausschnitt graph_context, schreibt das Modell seines CR selbst (erst dryRun, dann echt), setzt Werte nach Werteklasse, hält das Vertragspaket ein, stoppt bei jeder Lücke, nennt jede Annahme und schreibt den vollen Bericht in eine Datei (höchstens 10 Zeilen Meldung). Fester Teil jedes Bauauftrags an einen Agenten.
---

# se-bau — der Umsetzer nimmt nichts an, der Koordinator schließt beim Einhängen

Im Bau wird eine Lücke der Spezifikation teuer: Agenten füllten sie mit eigenen Werten (immo-infra: 50 Dateien je Lauf, Rolle admin).
Der Auftrag an den Agenten nennt diesen Skill mit Namen: `se-bau`, Rolle Umsetzer.

Ein Strang ist ein Thema mit seinen CRs und einem eigenen Arbeitsordner je Repo, das er ändert.
Wer die Sitzung eines Strangs führt, liest **Koordinator**. Wer als Agent einen CR baut, liest **Umsetzer**.

## Koordinator (Sitzung des Strangs)

Die Sitzung des Strangs koordiniert und baut nichts selbst; sie schreibt keinen Modellinhalt.

1. **Modellstand prüfen, vor dem Start.** Der CR nennt den Modellstand, bei dem er geschnitten wurde.
   Steht das Modell jetzt woanders, lege den CR mit `npx cr new` neu an (neuer Schnitt, neuer Text) und gib dem Agenten den neuen Text.
2. **Ein Agent je CR einer Gruppe, jeder in eigenem Arbeitsordner** (git worktree). Die Gruppen stehen in
   se-plan. Gruppe n+1 startet, wenn jeder CR der Gruppe n zusammengeführt ist. Beim Commit stagst du
   selektiv (`git commit -- <Pfade>`).
   Der Koordinator läuft nie als Unteragent: Er bleibt die Sitzung des Strangs und startet je CR einen frischen Agenten, damit kein Kontext über viele CRs wächst.
   Übergibt ein Umsetzer bei 120 Antworten, gibst du den Rest als neuen Auftrag an einen frischen Agenten, mit seiner Übergabe als Stand.
   Die Wissensdatei des Repos lädt nur in deiner Sitzung, nicht im Agenten (CR-GC-1203). Nenne im Auftrag die Einträge, die zum CR passen, je mit vollem Pfad; der Umsetzer liest von jedem die ersten 20 Zeilen. Passt keiner, sagt der Auftrag das.
3. **Vor dem Einhängen in den Hauptzweig setzt du auf ihm auf.** Meldet git dabei einen Konflikt in `docs/graph/`, führt graphcode
   das Modell zusammen, nicht git:
   - Sichere vor dem Aufsetzen dein Protokoll: `cp .graphcode/audit.jsonl <strang-ordner>/audit-<repo>-<CR>.jsonl`.
   - Übernimm an jeder Konfliktstelle den Snapshot des Hauptzweigs: `git checkout --ours -- docs/graph/<name>.graph.json`,
     `git add`, `GIT_EDITOR=true git rebase --continue`.
   - Lade den Store neu mit `reseed` und spiele die Züge nach: `graphcode merge '{"log":"<gesichertes Protokoll>","sinceVersion":<graphVersion vor dem ersten Zug dieses CR>}'`; mit 0 spielt ein wiederverwendeter Arbeitsordner auch die Züge früherer CRs nach.
   - Rufe `graph_export`; den Snapshot committest du.
   Stoppe und melde nur, wenn `graphcode merge` einen Zug als `conflicted` ablehnt: Zwei Stränge haben dieselbe Stelle des
   Modells unvereinbar geändert. Jeden anderen Konflikt löst du wie in jedem Repo. Ohne Konflikt in `docs/graph/` genügt
   `npx graphcode reseed`. Du hängst nur ein, wenn die Fehlerzahl von `rules_get_violations` nicht über der des Hauptzweigs liegt.
   Marken und Ketten vergleichst du im Arbeitsordner, sobald der aufgesetzte Snapshot committet ist, mit `graph_readiness({ verlauf: 10 })`:
   Der letzte Eintrag in `verlauf.states` ist der CR, der Hauptzweig der Eintrag, dessen `hash`
   `git log -1 --format=%H <Hauptzweig> -- 'docs/graph/*.graph.json'` nennt (`<Hauptzweig>`: der Zweig in der ersten Zeile von `git worktree list`).
   Vergleiche `marks` und `chains` (`measurable` von `total`). Fällt eine Marke oder der Anteil bewertbarer Ketten, nennt der CR
   unter „Im Bau entschieden“ Regel, Element und Grund: je gefallener Marke aus `marks[].holding` von `graph_readiness({ detail: true })`
   (die Antwort ist groß, lies nur diese Liste), je Kette mit `measurable: false` die `reasons` aus `graph_metrics`. Gesperrt wird dadurch nichts.
   Nach dem Einhängen ziehst du den Store im Hauptordner mit `reseed` nach.
4. **Beim Einhängen schließen, am Abend ausrollen:** Vor dem Einhängen rufst du im Arbeitsordner `npx cr close`.
   `cr close` stellt bereit und committet nicht; danach folgt ein Commit je CR mit Code, Test, Modell, CR-Datei und der CR-Nummer
   in der Nachricht. Hat der CR mehrere Commits, fasst du sie vorher zu diesem einen zusammen.
   Du rollst einmal am Abend aus, alle eingehängten CRs zusammen, und fährst den Testlauf auf der Zielumgebung.
   Scheitert er, legst du einen neuen CR an (`npx cr new`), der den geschlossenen CR nennt. Den geschlossenen öffnest du nicht wieder.
   Veröffentlichen tust du nur nach ausdrücklicher Freigabe des Auftraggebers, je Zug. Ein Zug am Tag braucht einen Grund;
   nenne ihn dem Auftraggeber mit der Bitte um Freigabe.
   Zum Testen über eine Repo-Grenze veröffentlichst du nicht: Dein Arbeitsordner liest das Paket aus dem Nachbarordner des Strangs.
5. **Eine Rückfrage des Umsetzers geht an se-cdr zurück**, nicht an den Auftraggeber. Ein Umsetzer meldet
   eine Lücke; die Lücke ist ein Befund der Spezifikation. se-cdr stellt sie als Frage, se:author-req
   schreibt die Antwort als REQ mit TEST. Danach schneidest du den CR neu (Punkt 1), und der
   Umsetzer startet mit dem ergänzten Text. Im Lauf ohne Mensch (headless) beantwortet niemand die Frage:
   se:author-req schreibt sie als Annahme (REQ mit offenem Zielwert und TEST), und dein Abschlussbericht
   nennt jede Annahme.
   Vor jeder Rückfrage an den Auftraggeber durchsuchst du die Abschnitte „Entscheidungen“ der CRs des Repos (`docs/cr/open/`, `docs/cr/done/`); steht die Antwort dort, gilt sie.
   Den Auftraggeber fragst du im Bau nur dort, wo die Tabelle „Wer stellt ab, wer gibt frei“ in `bok/docs/governance/ITEM-UND-CR.md` den Autor nennt; die Liste steht nur dort.
   Einen Vertrag im Modell (SCHEMA, FLOW) entscheidest du selbst und meldest ihn in „Im Bau entschieden“.
   Alles andere entscheidest du selbst und schreibst es in den Abschnitt „Im Bau entschieden“ des CR; der Auftraggeber liest es am Abend
   mit der Freigabe. Der Abschnitt „Entscheidungen“ bleibt für Festlegungen, die über den CR hinaus gelten. Eine Lücke der Spezifikation hält nur ihren CR an: Du baust den nächsten CR und legst die
   Lücken gesammelt vor, höchstens einmal am Tag.
6. **Lies den Bericht des Umsetzers auszugsweise aus seiner Datei** (Umsetzer Punkt 8) und prüfe den Satz zu den Annahmen. Eine Annahme zu einem
   `behaviour`-Wert ist eine Lücke und geht wie in Punkt 5 zurück; eine `detail`-Annahme trägt der Umsetzer in „Im Bau entschieden“ ein. Eine gewählte Klasse schreibst du über se:author-req in die Anforderung.

## Umsetzer (Agent)

Du baust genau einen CR in deinem Arbeitsordner. Du fragst den Auftraggeber nicht, du erfindest nichts.
Hast du 120 Antworten gegeben, hältst du an und übergibst den Stand: was gebaut und getestet ist, was fehlt, welche Dateien offen sind, dazu die drei Absätze aus Punkt 8; die volle Suite fährst du dabei nicht.
Eine Antwort zählt einmal, auch wenn sie mehrere Werkzeugaufrufe zugleich startet.

1. **Der Auftrag ist der Ausschnitt `graph_context` des Trägers.** Lies ihn, bevor du Code schreibst. Was
   darin nicht steht, gehört nicht zum Auftrag. Schreibe nichts Ungefragtes: keine Abstraktion, keinen Wrapper,
   keine Option, keine Konfiguration, keinen Code für später. Ausnahme: ein PARAM, den die Anforderung nennt;
   die Werteklassen gelten weiter.
2. **Setze jeden Wert nach seiner Werteklasse an den richtigen Ort** (Tabelle unten):
   - Laufzeit-Parameter: im Einstellungsspeicher mit Verlauf.
   - Start-Konfiguration: Pflichtfeld ohne Vorgabewert; fehlt es beim Start, bricht der Start mit Pfad und Feld ab.
   - Invariante: Konstante an genau einer Stelle, dazu ein Test, der ihre Unverstellbarkeit belegt.
   - Aufrufwert: im Vertrag des Aufrufs.
   - Berechneter Wert: als Ausdruck aus den Werten, die die Anforderung nennt, oder als Messung; keine eigene Zahl.
   Nennt die Anforderung keine Klasse, wählst du eine der vier anderen, nie Invariante. Nennt sie nicht, wo die
   Einschränkung geprüft wird, wählst du Code, Vertrag oder Test. Der Abschlussbericht nennt jede Wahl unter
   „Werteklassen:“. Das ist Designfreiheit, keine Annahme. Fehlt der Wert oder die Einschränkung selbst, gilt Punkt 5.
3. **Nimm Felder nur aus dem Vertragspaket mit fester Version.** Braucht der Code ein neues Feld, ändert
   zuerst das SCHEMA, dann der Code. RC-04 und RC-09 melden ein Feld außerhalb des Pakets als Befund.
4. **Prüfe vor jeder neuen Regel oder Datei, ob die Datenart schon eine Quelle hat.** Wenn ja, importiere sie.
   Gehe vor dem Schreiben von Code diese Leiter von oben nach unten und nimm die erste Stufe, die passt:
   - die Quelle der Datenart,
   - die Standardbibliothek oder die Plattform,
   - eine schon installierte Abhängigkeit,
   - eigener Code.

   Füge für ein paar Zeilen keine neue Abhängigkeit hinzu.
5. **Fehlt ein Wert, ein Feld, eine Rolle oder eine Quelle, entscheidet der Rang aus se-cdr.** Ändert die Antwort das
   Verhalten (`behaviour`): stoppe und melde es, nimm nichts an. Die Meldung nennt, was fehlt, an welchem Träger, und wozu
   du es brauchst. Beispiel: „Obergrenze je Lauf fehlt im Träger“, nicht 50 im Code. Betrifft die Lücke nur ein Detail (`detail`): baue mit der engeren Annahme weiter und
   nenne sie im Abschlussbericht unter „Annahmen:“.
   Eine bewusste Abkürzung steht im Code als Kommentar `shortcut: <Grenze>, ITEM-…`. Ohne Item-ID baust du keine Abkürzung; melde stattdessen.
6. **Sieh den Test zuerst rot** (se-test): Du hast die Assertion für den richtigen Grund fehlschlagen sehen,
   bevor du dem Grün traust. Löschen und Ersetzen folgt se-umbau: `graph_impact` und `graph_tests` vor
   dem Löschzug, der alte Pfad verschwindet.
   Schreibe einen Unit-Test für neue Verzweigung, Schleife, Parser, Geld- oder Sicherheitslogik. Triviales bleibt ohne Test.
   Vor jedem Testlauf nennt `graph_tests({changeSet})` die Dateien, die du fährst.
   Fahre die Testauswahl, wenn ein Schritt fertig ist, nicht nach jeder Änderung; einen grünen Lauf ohne Änderung dazwischen wiederholst du nicht. Vor der Übergabe fährst du den Lauf, den das Repo hat: `npm run verify:code`, wo das Repo das Script hat; dort sperrt ein Hook die volle Suite und jede handgewählte Auswahl, nur eine Testdatei, die du gerade änderst oder neu anlegst, fährst du mit `vitest run <Datei>`. Die volle Suite des Repos fährst du einmal, bevor du den fertigen CR übergibst, nur in einem Repo ohne `verify:code`.
7. **Schreibe das Modell deines CR selbst, im eigenen Arbeitsordner, nie im Hauptordner, und rolle nicht aus.**
   Rufe `graph_mutate` mit `skill: "se-bau"`, erst mit `dryRun`, dann echt. Du schreibst die REQ- und TEST-Texte des Auftrags,
   die Kanten, `testRefs`, die `relation`-Kanten des CR und den Vertragstest je neuem oder geändertem SCHEMA (unten).
   Er hat seinen eigenen Store und Host. Den Status setzt der Koordinator mit `npx cr close`. Kein Ausrollen, kein Veröffentlichen.
   - Jeder Befehl, der ins Modell schreibt, zählt die `graphVersion` weiter: `npx cr new`, `npx cr close`, `npx cr nachschreiben`, ein Testlauf, der über `graph_test_ingest` meldet, und jeder weitere. Lies sie danach neu, bevor du `graph_mutate` rufst, sonst lehnt das Gate die alte `baseVersion` ab.
   - Die `relation`-Kante eines CR zeigt nur auf FUNC, REQ, MS, MOD, SCHEMA oder UC; für einen TEST hängst du sie an dessen REQ.
   - Jede Anforderung bekommt einen Nachweis, der ihr allein gehört: Schneide die Testdateien je Anforderung, damit ein roter Lauf genau eine Anforderung nennt. Prüft ein Testfall mehrere Anforderungen untrennbar zusammen, verifiziert ein TEST sie gemeinsam.
   - Löscht oder ersetzt der CR ein Element, rufst du vor dem Löschzug `graph_impact` und `graph_tests` (se-umbau), auch wenn der CR ohne `--wurzel` angelegt ist und sein Abschnitt „Umfang laut `graph_impact`“ keinen Schnitt trägt.
   - Eine neue Testdatei misst du mit `npm run verify:model:messen`, vor der vollen Suite; es misst nur, was fehlt oder sich geändert hat, und braucht Sekunden.
   - Nach dem Schreiben rufst du `rules_get_violations`: Die Fehlerzahl liegt nicht über der des Hauptzweigs. Die Entscheidungen des Baus trägst du selbst in „Im Bau entschieden“ der CR-Datei ein. Dann rufst du `graph_export` und committest Code, Test, Snapshot und CR-Datei im eigenen Arbeitsordner.
   - Den Vertragstest je neuem oder geändertem SCHEMA erzeugst du, sobald das SCHEMA seinen `realRef` auf das Zod-Symbol trägt und exportiert ist:
     - Rufe `npx graphcode vertragstest <SCHEMA-uid …>` auf. Das Verb schreibt je SCHEMA
       `tests/vertrag/<uid>.vertrag.test.ts` aus dem Schema selbst.
     - Binde die Datei: TEST mit `verify` auf das SCHEMA und `testRefs` auf die Datei. Fahre sie.
     - Ein geändertes SCHEMA bekommt die Datei neu. Der Diff der Datei zeigt die Vertragsänderung.
     - Ein Vertrag enthält kein `z.custom`, kein `superRefine`, kein `transform`. `refine` nur als
       eine von drei Formen: Vergleich zweier Zahlfelder (`b => b.von <= b.bis`), mindestens eines von N optionalen Feldern
       (`s => s.a !== undefined || s.b !== undefined`), Text ohne Muster (`p => !/^[/~]/.test(p)`). Eine andere
       Bedingung über mehrere Felder wird zu Varianten des Vertrags (`z.discriminatedUnion`).
       Ein Mitglied, das eine Funktion ist, ist `z.function()`. Die Rückgabe einer
       Funktion prüft ein gewöhnlicher Test, nicht der Vertrag.
     - Endet das Verb mit Exit 1, nennt der Bericht das SCHEMA und den Grund.
       Dann änderst du den Vertrag, bis das Verb durchläuft. Einen Vertragstest von Hand für ein SCHEMA
       mit Zod-Symbol gibt es nicht (Hand 27, erzeugt 44 von 48 Schemafehlern, CR-GC-958).
     - Zeigt `realRef` des SCHEMA auf eine Vertragsdatei (`.md` mit der Tabelle Größe, Einheit, Min, Nenn,
       Max, Messpunkt, Quelle, Kriterium), schreibst du den Test von Hand `tests/vertrag/<uid>.vertrag.md`:
       je Zeile mit Grenzwert oder Kriterium ein Prüfpunkt. Binde ihn mit `testRefs {file, tool: "manuell"}`. Er läuft dort, wo der
       Vertrag gilt; das Protokoll meldest du über `graph_test_ingest` mit `evidence`.
8. **Der Abschlussbericht steht in einer Datei, deren Pfad der Auftrag nennt; dem Koordinator meldest du höchstens 10 Zeilen:** Ergebnis, Datei des Berichts, offene Punkte.
   Er nennt jede getroffene Annahme, auch „keine", und schließt mit drei
   Absätzen: „Annahmen:“, „Nicht geprüft:“ und „Risiko:“. Jeder führt seine Punkte einzeln auf oder sagt „keine“.

## Werteklassen

Ein Wert mit Einschränkung ist ein Parameter (PARAM): Name, Wert und Einschränkung, genannt in genau einer
Anforderung. Die Anforderung definiert ihn in eckigen Klammern, `[limit ≤ 100]`; `[limit]` verweist auf ihn.
Die Klasse sagt, woher der Wert kommt. Einstellbar ist alles, was Verhalten oder Funktion des
Systems beeinflusst, außer die Anforderung sagt „Invariante". Nur die Anforderung legt eine Invariante fest
oder hebt sie auf.

| Klasse | Bedeutung | Ort im Code |
|---|---|---|
| Laufzeit-Parameter | im Betrieb änderbar, wirkt sofort, mit Verlauf; global, in einem Einstellungs-Vertrag | geteilter veränderlicher Zustand (Rust: `Arc<RwLock<Settings>>`) |
| Start-Konfiguration | beim Start aus einer Datei gelesen, bis zum Neustart unveränderlich | unveränderliches Struct (Rust: `&Config`), Pflichtfeld ohne Vorgabewert |
| Invariante | auf keinem Weg verstellbar | Konstante mit Test oder ein Typ ohne die verbotene Operation |
| Aufrufwert | gilt nur für einen Aufruf, steht im Vertrag dieses Aufrufs | Funktionsparameter |
| Berechneter Wert | ergibt sich aus anderen Werten oder aus einer Messung | Ausdruck oder Messung, keine eigene Zahl |

Die Zahl eines Parameters steht an genau einer Stelle im Code; Code und Test lesen sie von dort.
Die Einschränkung wird an mindestens einer Stelle geprüft:

| Geprüft im | Wann | Beispiel |
|---|---|---|
| Vertrag | der Wert ist ein Feld eines SCHEMA | `limit` ≤ 100 als Obergrenze am Zod-Feld |
| Code | der Wert entsteht erst in der Funktion | Rest der Laufzeit ≥ 0 vor dem nächsten Schritt |
| Test | der Wert ist ein Ergebnis des Systems | Antwortzeit ≤ 2 s |

Das Zod-Schema ist die Quelle der Einschränkung. Bei Laufzeit-Parameter, Start-Konfiguration und Aufrufwert
steht sie am Feld des Vertrags. Die Einschränkung einer Invariante oder eines berechneten Werts steht als Zod-Schema im Vertragspaket,
Beispiel `z.number().max(2)` für `[response_time ≤ 2 s]`. Der Test prüft das gemessene Ergebnis gegen dieses Schema.
Kein Test trägt die Grenze als eigene Zahl. Die Einheit eines Parameters ist eine SI-Einheit mit Größenart nach ISQ (ISO/IEC 80000), z. B. `V` (elektrische Spannung), `ms` (Zeit), `kW·h` (Energie).

Herkunft: CR-GC-759, CR-GC-974, CR-GC-997, CR-GC-1097, CR-GC-1100, CR-GC-1108, CR-GC-1109, CR-GC-1157, CR-GC-1193. Dieser Skill ist die Quelle für den Ort im Code, se:author-req für den Satz der Anforderung.
