# CR-GC-1239: Bau: Verlauf, Testauswahl und Protokoll-Leser

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Teil von CR-GC-1221 (Altbestand richten). Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12, §10.

## Befund

`recall`, `loadedShare`, `resultOf`, `verlaufFuerRepo`, `codeStateOf`, `readCallScope` und `readBranchLog` rufen Funktionen des Modells oder werden über Grenzen gerufen, ohne selbst im Modell zu stehen.

## Ziel

Jede dieser Funktionen ist eine FUNC mit Vertrag oder geht in ihrer einzigen Nutzerfunktion auf.

## Umfang

Prüfung der Testauswahl als eine Funktion; Verlauf mit einem Einstieg; Protokoll-Leser beim Zusammenführen.

## Abnahme

RC-13 meldet nach diesem CR keinen Befund im ganzen Modell.

## Nicht in diesem CR

Umlagern bestehender Funktionen zwischen Blöcken (ITEM-2026-2130, eigener Schritt). Neue Regeln oder Elementtypen. Veröffentlichung.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Die Prüfung der Testauswahl ist eine Funktion mit Vertrag. Reichweite über direkte Importe und über geladene Dateien rechnet sie in einem Durchgang; vorher waren es zwei Funktionen über dieselben Dateien.
- Der Bericht der Prüfung und sein Text sind getrennt: die Textausgabe bekommt den fertigen Bericht und rechnet nichts.
- Das Nachspielen eines Zweigs liest dessen Log selbst. Das Werkzeug reicht nur Pfad und Fork-Punkt durch. Beide Flüsse hingen am Vertrag des Audit-Eintrags, obwohl sie einen Pfad und eine Version tragen; sie haben jetzt den Vertrag Branch-Log.
- Der Aufrufbereich ist ohne tsconfig.json leer statt nicht vorhanden. Damit entfällt die Sonderbehandlung bei beiden Aufrufern.
- Die Funktion Aufrufbereich liegt im Block Qualitäts-Gate, bei der Aufrufsuche, mit der sie zwei Hilfsfunktionen teilt. In einem anderen Block wären das zwei neue Grenzübertritte.
- Die Funktion Verlauf je Stand ist an die Rechnung für ein Repo gebunden, deren Eingang ihr Vertrag beschreibt. Ihr Eintrag in der Altlast der Typbindung entfällt.
- Den Weg vom Verlauf zum Testergebnis zeigt das Modell nicht: beide liegen im selben Block, der Aufruf ist dort frei.
- Der Weg von den Sichten zum Testergebnis läuft über mehr als drei Aufrufe. Beide Flüsse nennen deshalb die Codestelle als Beleg.
- Der Vertrag Repo-Pfad liegt jetzt im Kernel, weil der Kernel ihn selbst braucht.
- Die Wiedereingliederung eines Zweigs liest das Audit-Log des anderen Arbeitsordners selbst und prüft jeden Eintrag gegen dessen Vertrag. Das Modell zeigt diesen Fluss jetzt; der Altlast-Eintrag der Funktion in der Typbindung entfällt.

---

## Umfang laut `graph_impact`

- Neu: fünf Funktionen mit Anforderung und Test (Testauswahl prüfen, Verlauf eines Repos ohne Host, Code-Stand lesen, Aufrufbereich lesen, Ergebnis einer Abnahme), zwei kleine Wirkketten für Aufrufe von außen, sieben Verträge.
- Entfallen: die getrennten Rechnungen `recall` und `loadedShare` (jetzt `reichweite`), ein Eintrag in der Altlast der Typbindung.
- Angepasst: Wiedereingliederung eines Zweigs (Funktion, Werkzeug, Kette, zwei Flüsse), Bindung von Verlauf je Stand und Repo-Pfad.
- RC-13: 9 vorher, 0 nachher. RC-12: 0.
