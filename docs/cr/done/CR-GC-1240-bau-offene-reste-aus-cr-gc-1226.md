# CR-GC-1240: Bau: Offene Reste aus CR-GC-1226

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Teil von CR-GC-1221 (Altbestand richten). Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12, §10.

## Befund

Der Aufruf von FUNC-test-ingest nach FUNC-live-test-cases liegt vier Aufrufe tief und fehlt im Modell. FUNC-extract-code-facts und FUNC-live-test-cases stehen in `tests/typbindung/altlast.json`.

## Ziel

Der Fluss steht im Modell; beide Funktionen tragen die Typen ihrer Verträge.

## Umfang

Ein Fluss mit Vertrag, zwei Signaturen, zwei Einträge weniger in der Altlast-Liste.

## Abnahme

`npm run type-check` grün ohne die beiden Einträge.

## Nicht in diesem CR

Umlagern bestehender Funktionen zwischen Blöcken (ITEM-2026-2130, eigener Schritt). Neue Regeln oder Elementtypen. Veröffentlichung.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- `beginProxiedCall` und `endProxiedCall` gehen in `fremdaufruf` auf: ein Zugang mit Vertrag zu dem Zustand, den Socket und Werkzeug-Kontext teilen (FUNC-fremdaufruf). Zusammenlegen vor Aufteilen; Verträge entfallen keine, die beiden hatten keinen.
- Die Antwort an FUNC-test-ingest hat einen eigenen Fluss (FLOW-testfaelle-ingest). Der Aufruf liegt vier Ebenen tief, der Fluss nennt deshalb die Codestelle als Beleg. Am gemeinsamen Fluss FLOW-testfaelle hätte der Beleg auch die Prüfung der anderen Verbraucher abgeschaltet.
- FUNC-fremdaufruf steht nur in der Kette der angedockten Sitzung. In der Startkette wäre sie ein fünfter Auslöser (FC-06), ohne zum Start beizutragen.
- `tests/attributvertraege.test.ts` nennt sein Sperrverzeichnis ausdrücklich. Die Textprüfung der Modell-Spur las die neue Anfrageform sonst als Store auf dem echten Repo.

---

## Umfang laut `graph_impact`

- Neu: FUNC-fremdaufruf (REQ-fremdaufruf-kein-prompt), SCHEMA-fremdaufruf-schritt, SCHEMA-fremdaufruf-tiefe mit Vertragstest, fünf Flüsse.
- Angepasst: FUNC-extract-code-facts und FUNC-live-test-cases nehmen ihre Anfrage als ein Objekt, wie ihr Vertrag sie beschreibt; beide Einträge der Altlast sind gestrichen.
- FUNC-live-test-cases steht jetzt in den Ketten Testrückmeldung, Prüfspur und Volle Suite melden.
- RC-13: 0. RC-12: 0. Typprüfung: ohne Fehler.
