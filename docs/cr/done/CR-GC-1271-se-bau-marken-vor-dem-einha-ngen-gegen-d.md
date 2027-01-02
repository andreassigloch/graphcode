# CR-GC-1271: se-bau: Marken vor dem Einhängen gegen den Hauptzweig prüfen

**Erstellt:** 2027-01-02

---

## Befund

`se-bau` lässt den Koordinator vor dem Einhängen nur die Fehlerzahl gegen den Hauptzweig prüfen (`.claude/commands/se-bau.md`, Koordinator, Punkt 3). Die Marken prüft er nicht. PDR fiel dadurch zweimal unbemerkt zurück: bei 82355a3 (CR-GC-1184) und bei a7a544d (CR-GC-1259). Der zweite CR ließ R-31 an vier Funktionen bewusst stehen, nannte aber nicht, dass damit PDR fällt. Aufgefallen ist es erst in der Nachtmessung (T-M3). Der Autor hat den Rückfall am 2027-01-02 hingenommen; PDR wird nicht wiederhergestellt.

Derselbe Commit a7a544df machte außerdem 11 von 45 Wirkketten unbewertbar (`measurability` aus `graph_metrics`, Grund je Kette `loose-member`). Auch das prüft vor dem Einhängen niemand.

## Ziel

Ein Rückfall einer Marke oder der Kettenbewertbarkeit steht vor dem Einhängen im CR, mit Regel, Element und Grund.

## Umfang

- `.claude/commands/se-bau.md`, Koordinator, Punkt 3: `graph_readiness` im Arbeitsordner gegen den Hauptzweig vergleichen, dazu den Anteil bewertbarer Ketten. Fällt eine Marke oder der Anteil, nennt der CR Regel, Element und Grund unter „Im Bau entschieden“.
- Skill-Version anheben, Konformanztest des Skills nachziehen.

## Abnahme

- [x] Der Skill nennt den Vergleich und den Ort der Begründung.
- [x] Probe an a7a544d gegen e52cf809: Der Vergleich nennt PDR, die vier R-31 und die elf Ketten.

Beleg (Wegwerf-Klon, Store aus dem Snapshot von a7a544df): e52cf80 SRR und PDR erreicht, 45 von 45 Ketten bewertbar; a7a544d PDR nicht erreicht, 34 von 45. `marks[].holding` von PDR nennt R-31 an FUNC-abnehmbare-regeln, FUNC-arbeitsbereich, FUNC-manuell-werkzeug und FUNC-startwerte. `graph_metrics` nennt als unbewertbar, je mit `loose-member`: Advisory Roundtrip (Read -> Status -> Propose -> Apply); Apply-Gate-Ablauf (Governed Mutation); Grammatik abfragen; Host starten; Tests zu einer Aenderung waehlen; Recall (Wiederherstellen); Repo einrichten und aktualisieren; Schlupf aus CI messen; Snapshot-Freshness (Aufzeichnen); Kenngroessen-Steuerungsschleife; Testauswahl am Bestand pruefen.

## Nicht in diesem CR

- Eine Sperre: Ein begründeter Rückfall bleibt erlaubt.
- Die Wiederherstellung von PDR (Entscheidung des Autors, 2027-01-02).
- CR-GC-1219 (se-bau auf die Rollenteilung Blackboxx) und CR-GC-1162 (Review der Kennzahlen) betreffen se-bau ebenfalls. Beide bleiben unverändert. CR-GC-1219 baut den Koordinator-Teil um und muss den Vergleich dabei der Rolle zuordnen, die einhängt.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Beide Stände kommen aus `graph_readiness({ verlauf: 10 })` im Arbeitsordner: Der Koordinator braucht keinen Host im Hauptordner, und beide Stände sind gleich gerechnet. Den Hauptzweig nennt sein letzter Commit am Graphen.
- Der Verlauf wertet die Code-Abgleich-Regeln (RC) nicht aus. Eine Marke Bau, die allein an RC fällt, zeigt der Vergleich nicht.
- Element und Grund kommen aus dem Arbeitsstand: War eine Marke auf dem Hauptzweig erreicht, sind alle Befunde in `holding` neu. Von den unbewertbaren Ketten sind nur dann alle neu, wenn auf dem Hauptzweig alle bewertbar waren.
- Das Modell bekam REQ-bau-marken-vor-einhaengen mit eigenem TEST und eigener Testdatei.

---

## Umfang laut `graph_impact`

Der CR wurde ohne `--wurzel` angelegt. Berührt sind FUNC-se-bau (`.claude/commands/se-bau.md`), REQ-bau-marken-vor-einhaengen und TEST-skill-bau-marken-vor-einhaengen (beide neu). Gelöscht oder ersetzt wird nichts.
