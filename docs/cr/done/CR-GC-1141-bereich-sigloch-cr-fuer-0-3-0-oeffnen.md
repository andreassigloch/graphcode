# CR-GC-1141: Bereich @sigloch/cr fuer 0.3.0 oeffnen

**Erstellt:** 2026-12-13
Nachzug zu CR-SM-524 (sigloch-modules), Freigabe des Autors am 2026-12-13

---

## Befund

`package.json` Zeile 57 trägt `"@sigloch/cr": "^0.2.0"`. Bei 0.x schließt dieser Bereich 0.3.0 aus. Das Paket `@sigloch/cr` 0.3.0 steht zur Veröffentlichung (CR-SM-524 in sigloch-modules). Der Release-Zug der Familie bricht deshalb in der Prüfung H16 ab.

## Ziel

Der Bereich lautet `^0.2.0 || ^0.3.0`. Die Sperrdatei bleibt gültig, weil 0.2.1 den neuen Bereich erfüllt.

## Umfang

- `package.json`: Zeile 57, ein Wert.
- `package-lock.json`, Skill-Texte: unverändert. Kein `npm install`.
- Kein Test liest den Bereich (`grep` in `tests` und `scripts` ohne Treffer).

## Abnahme

- `npm run verify:code` meldet keinen neuen roten Test (volle Suite wegen `package.json`).
- `git diff` zeigt in `package.json` genau eine Zeile.

## Nicht in diesem CR

- Nachzug auf `^0.3.0` mit Sperrdatei und Skill-Texten: eigener CR nach der Veröffentlichung von 0.3.0 (FAQ `publizieren-vor-konsument`, `peer-floor-wann`).

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- Die Spiegelzeile im Kopf von `package-lock.json` (Zeile 14) trägt denselben Bereich wie `package.json`. Grund: `tests/lockfile-sync.test.ts` verlangt Gleichheit, sonst bricht `npm ci`. `resolved` und `version` bleiben 0.2.1; kein `npm install`. Der Auftraggeber hat die Zeile am 2026-12-13 freigegeben.
- Stand der Spur (volle Suite wegen `package-lock.json`): 453 von 454 Testdateien grün. Rot ist `tests/umbau-messung.test.ts` („lässt die Kopie und den Store des Repos unberührt"): Der Fingerabdruck der Audit-Dateien unter `.graphcode` änderte sich während des Laufs. Grund: Eine zweite Sitzung schrieb im selben Arbeitsordner gleichzeitig durch den Host. Der Test folgt nicht aus diesem CR.

- Die Spiegelzeile `@sigloch/cr` im Kopf von `package-lock.json` (Zeile 14) wurde mit auf `^0.2.0 || ^0.3.0` gesetzt, weil `tests/lockfile-sync.test.ts` Gleichheit mit `package.json` verlangt. `resolved` und `version` bleiben 0.2.1. Das Auftragswort "Lock unverändert" meinte die aufgelösten Einträge; Freigabe des Auftraggebers über den Koordinator.
- Spur `npm run verify:code`: VOLL (Auslöser `package.json`, `package-lock.json`), 454 Testdateien, 453 grün, 1 rot (12463 Tests, 12462 grün). `tests/lockfile-sync.test.ts` ist grün.
- Roter Test `tests/umbau-messung.test.ts` ("lässt die Kopie und den Store des Repos unberührt, …"), erste Fehlerzeile: `AssertionError: expected 'audit-2026-10-23T18-53-26-545Z.jsonl:…' to be 'audit-2026-10-23T18-53-26-545Z.jsonl:…'` (Zeile 69, `fingerabdruck()` des Repo-Ordners `.graphcode`). Einordnung: Der Test vergleicht den Fingerabdruck (Größe/Zeit) des Live-Stores `.graphcode` vor und nach dem Lauf. Eine zweite Sitzung schreibt zur selben Zeit in diesen Ordner (offene fremde Änderungen im Arbeitsbaum, laufender Host). Fremde Arbeit, nicht verursacht durch die Bereichsänderung; die Änderung berührt den Store nicht. Ein erster Lauf vor der Lock-Änderung zeigte denselben Test rot. Nicht im Einzellauf nachgeprüft.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
