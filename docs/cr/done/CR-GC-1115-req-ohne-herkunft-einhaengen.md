# CR-GC-1115: REQ ohne Herkunft einhaengen

**Erstellt:** 2026-12-08
Entscheidung des Autors 2026-12-08 zu CR-GC-921

---

**Bezug:** CR-GC-921 (RTM-Ebene nur aus `compose`). Entscheidung des Autors vom 2026-12-08 auf die offene
Frage aus CR-GC-921, „Im Bau entschieden", Punkt 8.

## Befund

Die RTM zeigt 49 REQ unter „ohne Herkunft": 44 ohne `compose`, 5 nur unter einem MS. Ihre Ebene stimmt
damit nicht mit dem, was sie fordern.

## Zielbild

Nur Modell. Jede der 49 REQ bekommt ihren Elternteil (SYS, UC oder REQ) nach ihrem Inhalt; Text, Erfüller
und TEST jeder REQ sind gelesen. Eine REQ, die eine Lösung beschreibt, hängt unter der REQ, die sie
verfeinert, nicht unter SYS. `compose` von einem MS bleibt, wenn es den Meilenstein trägt. Eine REQ, die nur
noch Altlast ist, löscht dieser CR nicht; sie steht im Bericht.

## Akzeptanz

- [x] Die RTM zeigt unter „ohne Herkunft" 0 REQ (vorher 49).
- [x] `rules_get_violations` ohne neuen Fehler und ohne neue Warnung; die Stufe „Anforderung" verliert einen Befund.
- [x] Sichten über `graph_export` neu erzeugt.

## Umfang

`docs/graph/graphcode.graph.json` (Modell), dieser CR-Text.

---

## Entscheidungen

keine

## Im Bau entschieden

1. **Alle 49 beschreiben eine Lösung oder eine Prüfregel**, keine ein Bedürfnis des Systems als Ganzes. Jede hängt
   deshalb unter einer REQ, keine direkt unter SYS oder UC. So entsteht auch kein Ebenensprung (RD-07).
2. **Eltern ohne eigenen FUNC-Erfüller.** Der erste Entwurf hängte 12 REQ unter eine REQ, die selbst eine FUNC
   erfüllt; das Gate meldete im Trockenlauf 12-mal RD-02 (Eltern-REQ mit direktem Erfüller). Diese REQ hängen
   jetzt eine Ebene höher, neben der zuerst gewählten REQ. Beispiel: `REQ-contract-test-cases` steht neben
   `REQ-contract-test-generation` unter `REQ-interface-schema`, nicht darunter.
3. **`compose` von MS bleibt** bei den 5 REQ unter einem MS (`MS-5-efficiency`: `REQ-graph-code-conformance`,
   `REQ-structural-rule-shared`, `REQ-testref-materialized`; `MS-4-mvp2`: `REQ-live-event-in-contracts`,
   `REQ-shared-views-no-fork`). Die Grammatik lässt MS und REQ als Eltern zugleich zu; im Modell gab es das schon.
4. **Kein Element gelöscht.** Jede der 49 REQ hat einen Erfüller und einen TEST. Altlast als Text: siehe unten.

Zuordnung (Elternteil ← Kinder):

| Elternteil | Ebene des Elternteils | Kinder |
|---|---|---|
| `REQ-risk-skill-instructs-rejected-move` | SWE.1 | `author-actor-kein-eigenes-teil`, `author-req-eine-uid-je-testdatei`, `author-uc-name-nennt-beduerfnis`, `top-level-ein-eingangsknoten-je-kette`, `umbau-modellzug-vor-loeschen`, `trade-cr-ueber-aise`, `close-violations-nimmt-nur-guide-regeln` |
| `REQ-skill-reads-only` | SYS.2 | `se-help-erklaert-aus-graph-help`, `se-review-bindung-mit-deckung`, `se-status-reihenfolge-aus-werkzeug` |
| `REQ-test-skill-red-first` | SYS.2 | `se-test-red-first`, `se-test-ui-red-first` |
| `REQ-reduced-llm` | SYS.2 | `llm-modell-aus-konfiguration` |
| `REQ-interface-schema` | SYS.1 | `contract-test-generation`, `contract-test-cases`, `contract-test-manual`, `bau-vertragstest-erzeugen`, `grenze-nur-mit-schema` |
| `REQ-risk-owner-ends-with-docked-sessions` | SYS.2 | `proxy-alter-code-keine-befoerderung` |
| `REQ-single-kuzu-owner` | SYS.1 | `schreiben-nur-mit-lock`, `boot-stempel-prozessstart` |
| `REQ-graph-is-ssot` | SYS.1 | `snapshot-drift-notice` |
| `REQ-frame-binding` | SYS.1 | `code-urteil-mit-reichweite`, `graph-code-conformance`, `typbindung`, `typbindung-regeln` |
| `REQ-code-quality` | SYS.2 | `ein-schreibweg` |
| `REQ-ein-schreibweg` | SWE.1 | `eingaenge-nur-aus-liste` |
| `REQ-target-state` | SYS.1 | `ein-adapter-je-akteur` |
| `REQ-steering-from-metrics` | SYS.2 | `generate-nennt-suggest`, `violations-nennt-suggest`, `profil-laden` |
| `REQ-model-exchange-post` | SYS.2 | `import-code-renames-by-candidate` |
| `REQ-modellaustausch` | SYS.2 | `import-sysml`, `import-red-mode`, `render-sysml` |
| `REQ-repo-install` | SYS.1 | `init-agent-host` |
| `REQ-messstand-nachvollziehbar` | SYS.2 | `kritikalitaet-je-func`, `modulkennzahlen-je-mod`, `stand-verlauf` |
| `REQ-risk-selection-misses-red-test` | SYS.2 | `lane-red-without-report` |
| `REQ-harness-schema-in-contracts` | SYS.1 | `live-event-in-contracts` |
| `REQ-import-se-ontology` | SYS.1 | `shared-views-no-fork`, `structural-rule-shared` |
| `REQ-test-runnable-binding` | SYS.2 | `testref-materialized`, `testref-kopf-bindung`, `test-von-hand-ergebnis` |
| `REQ-graph-tests-operational` | SYS.2 | `test-von-hand-auswahl` |
| `REQ-testspur-passt-zum-diff` | SYS.2 | `test-von-hand-spur` |

Begründung je Gruppe, am Text der Kinder:
- Die sieben Autoren-Anleitungen legen fest, was ein Skill anweist, damit der Agent keinen Zug macht, den
  eine Regel meldet; das ist die Gegenmaßnahme zu „Skill weist abgelehnten Zug an".
- Die drei lesenden Skills nennen nur, was ein lesendes Werkzeug liefert; das fordert `REQ-skill-reads-only`.
- Vertragstests prüfen das SCHEMA jedes Flusses; ein Grenzfluss braucht ein erlaubtes SCHEMA: beides verfeinert
  „Interface trägt ein Datenformat".
- Code-Urteil, Symbolprüfung und Typbindung prüfen, dass der Code der Struktur folgt: `REQ-frame-binding`.

## Altlast im Text (nicht gelöscht)

Zwei REQ haben Erfüller und TEST, ihr Text beschreibt aber einen Umbau von früher:
- `REQ-shared-views-no-fork` nennt ein Fremdprojekt, aus dem Sichten übernommen wurden, und einen dort zu retirierenden Regel-Fork.
- `REQ-live-event-in-contracts` sagt „heute nur graphcode src/emit.ts … publishen", also einen Auftrag statt einer Eigenschaft.
Ihr Text ist zu prüfen; der Autor entscheidet.

---

## Umfang laut `graph_impact`

Kein Element gelöscht, kein Knoten neu. 49 `compose`-Kanten neu, dazu 49 `relation`-Kanten des CR auf die
49 REQ. `graph_tests` auf die sechs häufigsten Eltern (`REQ-interface-schema`, `REQ-frame-binding`,
`REQ-single-kuzu-owner`, `REQ-steering-from-metrics`, `REQ-test-runnable-binding`, `REQ-modellaustausch`)
nennt 16 Testdateien; eine TEST ohne Bindung (`TEST-code-quality`). Die volle Suite deckt den Rest.
