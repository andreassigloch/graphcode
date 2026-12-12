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

keine. Die Festlegung zur Zählbasis steht in CR-SM-520 (sigloch-modules).

## Im Bau entschieden

- `scripts/randbreiten.mjs` bleibt unverändert: Es ruft `moduleCrossings` aus contracts und hat keine eigene Definition von „Rand“ (die Grundgesamtheit WB zählt zerlegte FUNC, nicht Kreuzungen).
- Texte: Kein Text im Repo nennt für BW-02 oder R-04 die Zählbasis `FUNC io FLOW io FUNC` (grep aus dem Auftrag: nur `src/projections/srs.ts:92` und `.claude/commands/se/top-level.md:70`, beide ohne Bezug zum Rand). Keine Textänderung nötig.
- Feste Zahlen: nur `tests/randbreiten.test.ts` hält sie (eingefrorene Graphen). Neu: sigllm-v98 BW>=5 1→4, MOD>=5 0→3, MOD>=7 0→1, MODmax 4→8; graphcode BW>=5 12→14, BW>=7 9→11, BWmax 19→23, MODmax 16→18; moneyflow unverändert. Der Test hält zusätzlich den Rand von `FUNC-dalowoze-tejigonefa` (6, davon 3 an Akteur-Flüssen; alte Zählung 3).
- Selbstmodell live: größter Rand FUNC 68, MOD 69 (gemessen mit `node scripts/randbreiten.mjs`); `docs/messung/` trägt diese Werte nicht, keine Änderung dort.
- Untergrenze `@sigloch/contracts` auf `^12.23.0`; `package-lock.json` unberührt, `lockfile-sync` und `distribution` bleiben bis zur Veröffentlichung rot.
- `@sigloch/se-engine` im Link-Modus mit `dist` vom 2026-12-09: CR-SM-520 ändert in se-engine nur einen Test, nichts im Quelltext; kein Neubau nötig.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
