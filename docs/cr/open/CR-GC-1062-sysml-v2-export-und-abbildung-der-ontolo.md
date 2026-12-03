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
| E5: Einheiten eines PARAM | SI-Einheiten mit Größenart nach ISQ (ISO/IEC 80000), wie die Bibliotheken von SysML v2. Ersetzt den UCUM-Code aus der Festlegung zu CR-SM-419 vom 2026-11-22. Folgt in CR-SM-419 (sigloch-modules) und in den Skills `se:author-req`, `se-conops`, `se-bau` (CR-GC-997). | Autor 2026-12-03: noch nichts gebaut, es muss ein akzeptierter Standard sein. SI allein unterscheidet Drehmoment und Energie nicht, erst die Größenart aus ISQ; die Übersetzungstabelle zu SysML entfällt. |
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

### Nachmodellieren mit vorhandenen Mitteln (Prüfung 2026-12-03, Vorschlag, nicht entschieden)

Die meisten Lücken sind keine fehlenden Typen, sondern Konventionen auf vorhandenen Mustern (Struktur vor Properties):

| SysML | Nachbildung in contracts 14.0.0 | Rest |
|---|---|---|
| Reihenfolge (`first`/`then`) | folgt aus dem Datenfluss: B braucht den FLOW von A; reine Steuerung als FLOW mit Auslöser-SCHEMA | keiner |
| Entscheidung / Merge | FUNC „entscheiden“ mit je einem Ausgangs-FLOW pro Zweig; Wächter als Variante eines Zod-Unions im SCHEMA | Wächter nur als Vertrag, nicht als Ausdruck |
| Fork / Join | FUNC mit mehreren Ausgangs- bzw. Eingangs-FLOW; `sync` heißt „wartet auf alle“ | keiner |
| Zustand, Übergang | Zustand = gehaltene Daten: SCHEMA als Zod-Enum, gelesen per FLOW (`sync`, Abruf eines gehaltenen Zustands). Übergang = FUNC, liest Zustand und Ereignis, schreibt neuen Zustand. Ereignis = FLOW von ACTOR oder FUNC. entry/exit/do = FUNC `compose` FUNC | Rückweg zum `state def` braucht eine Markierung |
| `calc def` | FUNC mit Eingangs- und Ausgangs-FLOW | keiner |
| `constraint`, formale Anforderung | REQ mit Formel im Text (Konzeptstand CR-SM-419: „Formel steht im REQ“) | Formel nicht maschinell auswertbar |
| Attribut mit Einheit am Teil | Budget: REQ (non-functional) mit `MOD satisfy REQ`; Einheit im SCHEMA bzw. in der Vertragsdatei | Ist-Wert nur als freies Attribut |
| `include` | gemeinsame FCHAIN unter mehreren UC (`UC compose FCHAIN`) | keiner |
| Sub-Use-Case, `extend` | **kein Muster UC→UC** in 14.0.0; braucht ein Muster in contracts (es gibt ein Item zur Frage „UC unter UC“) | bis dahin über SYS `compose` SYS |
| Spezialisierung, Varianten | kein Gegenstück | echter Ausbau |

Folge: Für einen Import braucht es je Zeile eine feste, deterministische Regel und eine Markierung am Element, damit der Export
den ursprünglichen SysML-Typ wiederherstellt. Ontologie-Ausbau nur für UC→UC sowie Spezialisierung und Varianten.

### PARAM (CR-GC-974/997, CR-SM-419) gegen SysML v2 (Prüfung 2026-12-03)

Gleicher Kern: benannter Wert mit Einschränkung, genau eine Definition, Verweise nur per Name, Einheit.

| PARAM | SysML v2 | Abbildung |
|---|---|---|
| `[limit ≤ 100]` im REQ-Satz | Attribut der Anforderung + `require constraint { limit <= 100 }` | deterministisch, die Klammer ist feste Syntax |
| `[U_supply = 24 V (21.6 … 26.4 V)]` | Attribut mit Wert + Constraint als Bereich | deterministisch |
| Verweis `[limit]` | Feature-Referenz | 1:1 |
| Einheit (bisher UCUM-Code, nach E5 SI mit ISQ-Größenart) | Einheit aus der SI-Bibliothek, Wertetyp aus ISQ | nach E5 1:1, keine Übersetzungstabelle |
| Quelle der Einschränkung: Zod-Schema | Quelle: das Modell | Export liest einfache Zod-Grenzen (min, max, enum, literal) |
| Herkunft Invariante | Bindung mit `=` (fest) | ja |
| Herkunft Start-Konfiguration, Laufzeit-Parameter | `default` (überschreibbar) | nur grob; Laufzeit mit Historie fehlt in SysML |
| Herkunft Aufrufwert | `in`-Parameter einer Aktion | ja |
| Herkunft berechnet | `calc def` bzw. `derived` | ja |
| Prüfort (Code, Vertrag, Test) | kein Gegenstück | bleibt Kommentar oder Metadaten |

Nur in SysML, fehlt bei PARAM:
- **Größenart (ISQ):** UCUM unterscheidet z. B. Drehmoment und Energie (beide N.m bzw. J) nicht. Für Automotive relevant.
- **Trennung Soll-Grenze und Entwurfswert:** SysML führt den Ist-Wert am Teil und die Grenze in der Anforderung getrennt;
  PARAM fasst beides in einer Klammer.
- **Werte je Variante** (Redefinition).

Nur bei PARAM, fehlt in SysML: die fünf Herkunftsklassen und der Prüfort, also die Verbindung zur Umsetzung.

## Umfang (wenn gebaut)

1. Verb `graphcode render sysml` neben `srs`, Ausgabe `docs/views/<name>.sysml`, deterministisch.
2. Abbildung nach Tabelle und E1–E4; `kinds` und `sync` als Metadaten.
3. Test: Export des eigenen Modells und eines Beispielgraphen, geprüft mit einem SysML-v2-Validator in der CI.

## Offen

- Validator für die CI: `sysml-validate` (Lizenz „siehe LICENSE“, vor Einsatz prüfen) oder die OMG-Pilot-Implementierung.
  SysIDE braucht eine Lizenz.
- Wo E1 als Regel festgehalten wird: hier oder als FAQ im aise-bok.
- E5 nachziehen in sigloch-modules: Festlegung in CR-SM-419 von UCUM auf SI mit ISQ-Größenart ändern.
- E5 nachziehen in graphcode: Skills `se:author-req` (Absatz zu Quelle, Zod-Schema und UCUM), `se-conops` (Prüfliste) und
  `se-bau` (Absatz unter „Geprüft im“) auf SI mit ISQ-Größenart; die Wortlaut-Tests aus CR-GC-997 mitziehen.
