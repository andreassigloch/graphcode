# CR-GC-1062: SysML-v2-Export und Abbildung der Ontologie (nur Schreiben)

**Typ:** Konzept mit Prototyp
**Erstellt:** 2026-12-03
**Status:** offen, Entwurf — Knoten im Graph über das Gate anlegen (CR-Modus graph)

---

## Ausgangslage

Kunden und Werkzeuge im Systems Engineering erwarten SysML v2. graphcode soll ein Modell als SysML-v2-Textnotation
**schreiben** können. Ein Import ist nicht Teil dieses CR; die Gegenrichtung ist unten nur bewertet.

## Prototyp (Laufbeweis 2026-12-03)

- Eingang: das Modell aus dem Frischlauf von CR-GC-1061 (89 Knoten, 164 Kanten, contracts 14.0.0).
- Ein Skript (rund 120 Zeilen, deterministisch, kein LLM) erzeugt daraus rund 415 Zeilen SysML-v2-Text.
- Geprüft mit `sysml-validate` 0.59.2 (npm, Validator ohne Oberfläche): erster Lauf 26 Fehler, alle an `require requirement`
  im Use Case. Nach Umstellung auf `objective { requirement … }`: **keine Befunde**.
- Nicht exportiert: CR, MS, SESSION (Prozess, nicht Modell).

## Abbildung beim Export

| graphcode | SysML v2 |
|---|---|
| SYS, MOD (auch physisch, `realRef` auf CAD) | `part def` / `part`, geschachtelt nach `compose` |
| UC + ACTOR | `use case def` mit `subject`, `actor`; UC→REQ als `objective { requirement … }` |
| FUNC | `action def` mit `in`/`out item` |
| FCHAIN | `action` mit Unteraktionen und `flow` |
| FLOW + SCHEMA | Port-Paar mit Connection, siehe Entscheidung E1; Typ ist `item def` bzw. `port def` aus dem SCHEMA |
| REQ | `requirement def`; `kinds` als Metadaten |
| TEST | `verification def` mit `objective { verify … }` |
| satisfy, allocate, verify | `satisfy`, `allocate`, `verify` |

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| E1: Wie bilden sich SysML-Ports auf die Ontologie ab? | Ein FLOW mit seinem SCHEMA **ist** ein Paar konjugierter Ports derselben Port-Definition, verbunden über eine Connection. Quelle und Ziel des FLOW sind das linke und das rechte Ende, also `out` und `in`. Export erzeugt die Ports aus den beiden Enden; Import macht aus Port-Paar plus Connection einen FLOW mit SCHEMA. Rein deterministisch. | Autor 2026-12-03. Vorteil der Ontologie: Beide Enden sprechen per Konstruktion denselben Vertrag; in SysML muss die Kompatibilität erst geprüft werden. |
| E2: Port an mehreren Connections | Wird zu mehreren FLOW mit demselben SCHEMA. | Folgt aus E1 und IO-02 (ein Erzeuger je FLOW). |
| E3: Port ohne Connection | Hat kein Gegenstück; beim Import ein Befund, kein Element. | Ein FLOW hat immer zwei Enden. Frage der Modellreife, kein Verlust. |
| E4: Physische Teile und Schnittstellen | MOD mit `realRef` auf CAD (CR-228); SCHEMA ohne `symbol` als Vertragsdatei der physischen oder elektrischen Schnittstelle (CR-SM-443). Einheiten stehen in der Vertragsdatei. | Liegt in contracts 14.0.0 schon vor. |

## Gegenrichtung (bewertet, nicht Umfang)

Abbildbar ohne Ausbau: Teile (auch physisch), Ports/Connections/Interfaces (E1), Aktionen und ihre Zerlegung, Item-Flüsse,
Use Cases mit Akteuren, Anforderungen mit Zerlegung, satisfy/verify/allocate.

Ohne Gegenstück in contracts 14.0.0 (Ausbau nur über contracts, kein Adapter):

1. **Zustände** — `state def`, Übergänge, Ereignisse.
2. **Kontrollfluss** — `first`/`then`, Entscheidung, Merge, Fork, Join. Die Ontologie kennt nur Datenfluss (`sync`/`async`).
3. **Rechnerisches** — `require constraint` als Ausdruck, `constraint def`, `calc def`, Attribute mit Einheiten als prüfbare
   Werte am Element (berührt den Konzeptstand „Parameter im Datenmodell“, CR-SM-419).
4. **Wiederverwendung** — Spezialisierung (`:>`), Redefinition, Multiplizität.
5. **Varianten** — `variation`/`variant`.
6. **Use-Case-Beziehungen** — `include`/`extend` (kein Muster UC→UC).

## Umfang (wenn gebaut)

1. Verb `graphcode render sysml` neben `srs`, Ausgabe `docs/views/<name>.sysml`, deterministisch.
2. Abbildung nach Tabelle und E1–E4; `kinds` und `sync` als Metadaten.
3. Test: Export des eigenen Modells und eines Beispielgraphen, geprüft mit einem SysML-v2-Validator in der CI.

## Offen

- Validator für die CI: `sysml-validate` (Lizenz „siehe LICENSE“, vor Einsatz prüfen) oder die OMG-Pilot-Implementierung.
  SysIDE braucht eine Lizenz.
- Wo E1 als Regel festgehalten wird: hier oder als FAQ im aise-bok.
