# CR-GC-1197: graphcode master grün: type-check rot an tests/model-test-set.loeschung.test.ts:6 (TS2578), CI-Schritt rot; volle Suite sonst grün (491 Dateien, 5dc9dc92)

**Erstellt:** 2026-12-26
**Item:** bok/items/ITEM-2026-2096.json

---

## Befund

- Lokal ist die volle Suite auf master 5dc9dc92 grün (491 Dateien, 13167 Tests); die CI ist seit dem 22.12. in drei Läufen rot.
- `npm ci` bricht ab (seit 26.12.): `package-lock.json` hält `@sigloch/graph-api-core` 6.1.2, `package.json` verlangt `^6.2.0`.
- `npm run type-check` bricht ab (seit 22.12.): `tests/model-test-set.loeschung.test.ts:6`, TS2578, unnötiges `@ts-expect-error`.
- Der pre-commit-Hook prüft beides nicht, deshalb fiel es erst in der CI auf.

## Ziel

1. Die Lock-Datei passt zu `package.json`.
2. Der Type-check meldet keinen Fehler.
3. Der pre-commit-Hook lehnt einen Commit mit Typfehler ab und einen Commit, nach dem die Lock-Datei nicht zu `package.json` passt.

Danach zählt jedes Rot als Wirkung des CR, der es bringt.

## Umfang

`package-lock.json`, `tests/model-test-set.loeschung.test.ts`, `scripts/githooks/pre-commit` (und das Skript, das er ruft), je Prüfung eine Testdatei, Modell.

## Abnahme

1. `npm ci` läuft in einem frischen Ordner durch.
2. `npm run type-check` meldet keinen Fehler.
3. Der Hook lehnt je einen eingeschmuggelten Typfehler und eine veraltete Lock-Datei ab (vorher rot gesehen).
4. Die volle Suite ist grün. Der grüne CI-Lauf folgt mit dem nächsten freigegebenen Push.

## Nicht in diesem CR

- `aise release prepare` ließ den Release mit veralteter Lock-Datei durch: gehört nach bok.

Freigabe des Autors am 26.12.2026 (Gate 1), mit beiden Prüfungen im Hook.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Was prüft der pre-commit-Hook von graphcode neben Modell und Aufruf? | Type-check und Lock-Datei, je nur, wenn passende Dateien gestagt sind. Eine veraltete Lock-Datei blockt nur, wenn die passende Version schon veröffentlicht ist. | Beide Fehler fielen bisher erst in der CI auf; vor dem Publish kann die Lock-Datei nicht folgen. |

## Im Bau entschieden

- **Lock-Datei:** `npm ci` zuerst gefahren und rot gesehen (EUSAGE, „lock file's @sigloch/graph-api-core@6.1.2 does not satisfy 6.2.0"), dann `npm install`. Der Diff der Lock-Datei sind drei Zeilen (version, resolved, integrity von graph-api-core 6.2.0). `npm ci` in einem frischen Ordner läuft durch.
- **Type-check:** `tests/model-test-set.loeschung.test.ts` — das `@ts-expect-error` vor dem Import von `scripts/model-test-set.mjs` entfernt; der Import hat Typen, die Direktive war unnötig.
- **Lock-Prüfung in zwei Stufen, Entscheidung des Koordinators:** (1) Spiegel: `packages[""]` des Locks zeichengleich mit `package.json`, offline. (2) Aufgelöste Version gegen die Range, offline mit dem `semver`, das npm mitbringt (kein neues Paket; gesucht hinter jedem `npm` im PATH, dann im `node_modules`). `npm ci --dry-run --offline` taugt dafür nicht: ohne warmen Cache bricht es mit ENOTCACHED ab, bevor es die Range prüft (gemessen). Nur wenn die Version nicht passt, fragt die Prüfung das Register (`npm view <paket>@<range> version --json`, 5 s Abruf, 8 s Gesamtgrenze): passende veröffentlichte Version -> BLOCKED mit `npm install`; keine (E404) -> durchlassen mit „noch nicht veröffentlicht, Lock kann nicht folgen“, so bleiben Floor-Commit (FAQ peer-floor-wann, 69593f89) und Release-Commit von `aise release prepare` frei; Register nicht erreichbar -> durchlassen mit „nicht geprüft“. Kein Ausnahme-Schalter. Der Vorfall dieses CR (Spiegel ^6.2.0, aufgelöst 6.1.2, 6.2.0 veröffentlicht) blockt damit (an der echten Lock-Datei vor dem Fix von Hand gegengeprüft).
- **Verworfen:** Versionsprüfung im pre-push (Option B) — der Hook reicht jetzt. „bok zieht das Lock nach dem Publish nach“ (Option D): gehört nach bok, nicht in diesen CR.
- **Eine Stelle für die Regel:** `tests/lockfile-sync.test.ts` ruft den Spiegelvergleich aus `scripts/lock-pruefung.mjs` auf statt ihn nachzubauen; seine zwei anderen Prüfungen (Name/Version, Eintrag aufgelöst) sind eigen und bleiben. Er bleibt offline und ohne Versionsprüfung (ein Floor vor dem Publish ließe ihn sonst rot).
- **Test ohne Register:** ein `npm` als Attrappe im PATH des Tests beantwortet `npm view` und reicht alles andere an das echte npm durch; kein Test fragt das echte Register.
- **Type-check nur im Repo mit `type-check`:** der Hook fährt `npm run type-check` nur, wenn die `package.json` des committenden Repos das Skript hat. Wegwerf-Repos der Tests (`hooks.pre-commit-spurwahl`, `commit-pruefung`) haben keins und bleiben unberührt.
- **Auslöser:** Lock-Prüfung bei gestagter `package.json` oder `package-lock.json`; Type-check zusätzlich bei `.ts`, `.mts`, `.mjs`, `tsconfig*`. Der Type-check läuft gegen den Arbeitsbaum (rund 6 s), die Lock-Prüfung gegen den Index.
- **Skript statt Inline:** die Lock-Prüfung ist `scripts/lock-pruefung.mjs` (reines Node, kein Build nötig); der Type-check ist ein Aufruf von `npm run type-check` im Hook. Kein neues npm-Paket.
- **Kopfkommentar des Hooks:** „führt keine Tests aus" bleibt (type-check und Spiegelvergleich sind keine Tests); die Lock-Drift ist aus der Schlusszeile gestrichen, der Kopf nennt, dass der Hook den Spiegel fängt und Versionen der Lock-Einträge sowie Maschinen-Tempo bei der CI bleiben.
- **Modell:** Träger ist FUNC-precommit-spurwahl (trägt den Hook, realRef scripts/githooks/pre-commit). Je Prüfung eine REQ (unter REQ-graph-snapshot-per-commit) mit eigenem TEST.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
