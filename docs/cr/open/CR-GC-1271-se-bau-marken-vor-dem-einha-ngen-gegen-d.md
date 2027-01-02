# CR-GC-1271: se-bau: Marken vor dem Einhängen gegen den Hauptzweig prüfen

**Erstellt:** 2027-01-02

---

## Befund

`se-bau` lässt den Koordinator vor dem Einhängen nur die Fehlerzahl gegen den Hauptzweig prüfen (`.claude/commands/se-bau.md`, Koordinator, Punkt 3). Die Marken prüft er nicht. PDR fiel dadurch zweimal unbemerkt zurück: bei 82355a3 (CR-GC-1184) und bei a7a544d (CR-GC-1259). Der zweite CR ließ R-31 an vier Funktionen bewusst stehen, nannte aber nicht, dass damit PDR fällt. Aufgefallen ist es erst in der Nachtmessung (T-M3). Der Autor hat den Rückfall am 2027-01-02 hingenommen; PDR wird nicht wiederhergestellt.

## Ziel

Ein Rückfall einer Marke steht vor dem Einhängen im CR, mit Regel, Element und Grund.

## Umfang

- `.claude/commands/se-bau.md`, Koordinator, Punkt 3: `graph_readiness` im Arbeitsordner gegen den Hauptzweig vergleichen. Fällt eine Marke, nennt der CR sie unter „Im Bau entschieden“.
- Skill-Version anheben, Konformanztest des Skills nachziehen.

## Abnahme

- [ ] Der Skill nennt den Vergleich und den Ort der Begründung.
- [ ] Probe an a7a544d gegen seinen Vorgänger: Der Vergleich nennt PDR und die vier R-31.

## Nicht in diesem CR

- Eine Sperre: Ein begründeter Rückfall bleibt erlaubt.
- Die Wiederherstellung von PDR (Entscheidung des Autors, 2027-01-02).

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
