# CR-GC-1106: Entscheidung: SysON ist nicht Bestandteil von graphcode, die SysML-Schnittstelle ist die Systemgrenze

**Erstellt:** 2026-12-06

---

**Erstellt:** 2026-12-06
Entscheidung des Autors, 2026-12-06. Erledigter CR: Er hält eine Entscheidung fest und eröffnet keinen Bau (FAQ `entscheidung-als-erledigter-cr`).

---

## Befund

CR-GC-1103 hat in `render sysml` die Flags `--syson` und `--projekt` eingebaut: Der Export geht nach SysON, je Sicht entsteht eine Darstellung. Beim Abnehmen zeigte sich, dass SysON 2026.11.0 den Export nicht vollständig auflöst (426 Meldungen, Ursache und Behebung in CR-SM-511, sigloch-modules). Daraus folgte die Frage, ob eine Form des Exports sich nach SysON richten darf und ob der Client in graphcode bleibt.

## Entscheidung

SysON ist nicht Bestandteil von graphcode. Die SysML-Schnittstelle ist die Systemgrenze.

## Folgen

1. **Der Text ist der Vertrag, nicht der Verbraucher.** Maßstab ist normgerechter SysML-v2-Text. Richter an der Grenze ist `sysml-validate --strict`, wie in den bestehenden Tests des Pakets `@sigloch/sysml`.
2. **SysON ist ein Verbraucher jenseits der Grenze.** An ihm wird geprobt, ob der Text ankommt. Eine Form, die nur SysON dient und den Text unnormgerecht macht, kommt nicht in den Export. Besteht eine normgerechte Form, die SysON nicht auflöst, und eine normgerechte, die es auflöst, wählt der Export die zweite.
3. **graphcode kennt SysON nicht im Modell.** Kein Knoten nennt SysON außer dem Titel von CR-GC-1103 (geprüft an allen Knoten, 2026-12-06). Die Beschreibungen von FUNC und SCHEMA nennen es nicht, anders als der Abschnitt „Im Bau entschieden“ von CR-GC-1103 sagt.
4. **Die Schnittstelle ist im Modell nur als Datei abgebildet.** `FUNC-render-sysml-verb` schreibt `docs/views/<name>.sysml`, `FUNC-import-sysml-verb` liest eine Datei. Ein ACTOR für den Verbraucher des Textes steht nicht an der Grenze; am Modell ändert diese Entscheidung nichts.

## Verworfene Optionen

- **SysON als ACTOR mit Anfrage- und Antwortfluss modellieren** (FAQ `fremdsystem-als-akteur`). Verworfen: SysON liegt hinter der Schnittstelle, der Text ist die Grenze; ein ACTOR für SysON machte den Verbraucher zum Teil der Systembeschreibung.
- **Export nach SysON ausrichten, auch wo der Text dadurch unnormgerecht wird.** Verworfen: Dann hinge der Vertrag an einer Fassung (2026.11.0) eines Werkzeugs.

## Offen

- **Bleibt `render sysml --syson` in graphcode?** Der Autor entscheidet noch. Der Code (`src/surface/syson-client.ts`, `tests/syson-laden.test.ts`) bleibt bis dahin unverändert.
- **Ein ACTOR „SysML-Verbraucher“ mit FLOW für den Text** wäre eine neue Modellierung; sie folgt der Antwort auf die Frage davor.
- **Der Abschnitt „Im Bau entschieden“ von CR-GC-1103** sagt, die Beschreibungen nennten SysON, und nennt in den Akzeptanzkriterien einen privaten Pfad. Ein geschlossener CR wird nicht umgeschrieben; die Korrektur steht hier.

---

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| Gehört SysON zu graphcode? | Nein. Die SysML-Schnittstelle ist die Systemgrenze; SysON liegt dahinter. | Entscheidung des Autors am 2026-12-06. |
| Was ist Maßstab für Export und Import von SysML? | Normgerechter SysML-v2-Text. Richter an der Grenze ist `sysml-validate --strict`. | Entscheidung des Autors am 2026-12-06. |
| Was ist SysON dann? | Ein Verbraucher jenseits der Grenze, an dem geprobt wird. Eine Form, die nur SysON dient und den Text unnormgerecht macht, kommt nicht in den Export. | Folge der Entscheidung vom 2026-12-06. |
| Bleibt `render sysml --syson`? | Offen, der Autor entscheidet noch. Der Code bleibt bis dahin unverändert. | Entscheidung des Autors am 2026-12-06. |

## Im Bau entschieden

- **Kein Modellzug außer dem CR-Knoten.** Kein Knoten nennt SysON, ein ACTOR ist nicht eindeutig verlangt (Folge 4); der CR-Knoten trägt eine `relation`-Kante auf `FUNC-render-sysml-verb`, die den Flag `--syson` trägt.

---

## Umfang laut `graph_impact`

_Schnitt aus dem Modell bei `cr new` — graphVersion 12, Tiefe 1, Wurzeln: `FUNC-render-sysml-verb`._

Reichweite: 2 Elemente (FLOW 1, FUNC 1); Blackbox-Rand 1, nicht geoeffnet.

Dateien (realRef, 1):
- src/surface/sysml-verbs.ts

Tests (`graph_tests`, 8):
- tests/contracts.kernel.test.ts
- tests/harness-handle.test.ts
- tests/render-sysml.test.ts
- tests/vertrag/SCHEMA-harness-config.vertrag.test.ts
- tests/vertrag/SCHEMA-harness-handle.vertrag.test.ts
- tests/vertrag/SCHEMA-ontology-json.vertrag.test.ts
- tests/vertrag/SCHEMA-render-sysml-optionen.vertrag.test.ts
- tests/vertrag/SCHEMA-render-sysml-summary.vertrag.test.ts

- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
