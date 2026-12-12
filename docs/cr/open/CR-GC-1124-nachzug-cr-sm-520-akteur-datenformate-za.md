# CR-GC-1124: Nachzug CR-SM-520: Akteur-Datenformate zaehlen zum Rand

**Erstellt:** 2026-12-12
Entscheidung des Autors am 2026-12-12; Nachzug zu CR-SM-520 (sigloch-modules)

---

## Befund

CR-SM-520 (sigloch-modules, Commit `81eb0ae`, Regelversion 54.7.0, noch nicht veröffentlicht) ändert die Zählbasis von BW-02 und R-04: Datenformate an Flüssen zu Akteuren zählen zum Rand. graphcode liest die Regeln aus `@sigloch/contracts` und hält an mehreren Stellen Zahlen und Texte der alten Zählbasis.

## Ziel

graphcode läuft gegen contracts mit CR-SM-520 grün und nennt nirgends mehr die alte Zählbasis.

## Umfang

1. Im Arbeitsordner des Strangs `@sigloch/contracts` und `@sigloch/se-engine` auf die Arbeitskopie von sigloch-modules verweisen (FAQ `link-modus-bedienen`), volle Suite fahren, jeden roten Test einordnen: folgt aus CR-SM-520, im Link-Modus erwartet (`lockfile-sync`, `distribution`), oder Vorbestand.
2. Feste Zahlen und Golden-Dateien, die aus CR-SM-520 folgen, nachziehen. `scripts/randbreiten.mjs` und jede eigene Rechnung über den Rand prüfen: Sie liest die Zählung aus contracts oder zählt gleich; eine zweite Definition von „Rand" entfällt.
3. Texte in Code, Skills, Hilfe und Doku, die „FUNC io FLOW io FUNC" als Zählbasis des Rands nennen, nachziehen.
4. Untergrenze von `@sigloch/contracts` im selben Commit auf die Version heben, die CR-SM-520 trägt (Minor nach 12.22.0, FAQ `peer-floor-wann`).
5. Das eigene Modell: Die Befunde BW-02 und R-04 des Selbstmodells ändern ihre Werte (größter Rand FUNC 64 → 68, MOD 53 → 69, Zahl der Befunde gleich). Messung `docs/messung/` nachziehen, wo sie diese Werte trägt.

## Abnahme

1. Volle Suite im Arbeitsordner gegen die verlinkte Arbeitskopie: rot nur `lockfile-sync` und `distribution`.
2. Ein Test hält den Wert des Rands eines Elements mit Akteur-Fluss gegen die Zählung aus contracts (rot gesehen gegen die alte Zählung).
3. Kein Text im Repo nennt für BW-02 oder R-04 die alte Zählbasis (grep im CR genannt).

## Nicht in diesem CR

- Einhängen in master und Push: erst nach der Veröffentlichung von contracts (FAQ `publizieren-vor-konsument`, Punkt 4).
- FAQ `kopplung-modulrand-zaehlen` in aise-bok.
- Vorschläge für Ränder mit Akteur-Datenformaten (CR-SM-521).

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
