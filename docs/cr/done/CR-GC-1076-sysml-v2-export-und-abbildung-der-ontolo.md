# CR-GC-1076: SysML-v2-Export und -Import als eigenes Modul, Abbildung der Ontologie

**Typ:** Konzept mit Prototyp
**Erstellt:** 2026-12-03
**Status:** erledigt 2026-12-05 — Umsetzung: CR-SM-471 bis CR-SM-506 (sigloch-modules), CR-GC-1083, CR-GC-1084 (graphcode). Offen als eigene CR: `state def` (CR-SM-499), Regeln auf Datenzuständen (CR-SM-503, CR-SM-504), Kurznamen in SysON (CR-SM-507).

---

## Ausgangslage

Kunden und Werkzeuge im Systems Engineering erwarten SysML v2. graphcode soll ein Modell als SysML-v2-Textnotation
**schreiben** und lesen können. Zuerst stand nur der Export im Umfang; mit den Entscheidungen E6–E9 vom 2026-12-03 kommt der
Import dazu.

## Prototyp (Laufbeweis 2026-12-03)

- Eingang: das Modell aus dem Frischlauf von CR-GC-1075 (89 Knoten, 164 Kanten, contracts 14.0.0).
- Ein Skript (rund 120 Zeilen, deterministisch, kein LLM) erzeugt daraus rund 415 Zeilen SysML-v2-Text.
- Geprüft mit `sysml-validate` 0.59.2 (npm, Validator ohne Oberfläche): erster Lauf 26 Fehler, alle an `require requirement`
  im Use Case. Nach Umstellung auf `objective { requirement … }`: **keine Befunde**.
- Nicht exportiert: CR, MS, SESSION (Prozess, nicht Modell).

## Textmenge: Format-E gegen SysML v2 (Messung 2026-12-03)

Dasselbe Modell (Frischlauf CR-GC-1075, ohne die 4 CR-Knoten), gezählt mit `@anthropic-ai/tokenizer` (Näherung):

| Fassung | Zeichen | Zeilen | Token |
|---|---|---|---|
| Format-E, gleicher Inhalt wie der SysML-Export (uid, Typ, Beschreibung, Kanten) | 19 999 | 184 | 7 505 |
| SysML v2 (Prototyp) | 25 004 | 422 | 8 044 |
| Format-E, nur Struktur | 8 511 | 184 | 3 641 |
| SysML v2, nur Struktur | 12 169 | 311 | 4 065 |
| JSON (`graph.json`, alles) | 49 113 | 1 554 | 16 214 |

Bei gleichem Inhalt ist SysML rund 7 % mehr Token, 25 % mehr Zeichen und 2,3-mal so viele Zeilen; nur die Struktur: 12 % mehr
Token, 43 % mehr Zeichen. Der Prototyp lässt Name, `realRef`, `kinds` und `sync` weg; mit diesen Metadaten wächst SysML weiter.
Die Masse eines Modells liegt in den Beschreibungstexten, nicht in der Notation. Der Unterschied liegt in der Lesbarkeit für ein
Modell (eine Kante je Zeile mit Liste der Ziele gegen verschachtelte Blöcke), nicht in einer Größenordnung.

## Korpus-Prüfung OMG-Beispiele (2026-12-03)

Korpus: `Systems-Modeling/SysML-v2-Release`, Tag 2026-09.1, `sysml/src/examples`, 96 Dateien, EPL-2.0.

**Validator am Korpus:** `sysml-validate` 0.59.2 mit mitgelieferter Standardbibliothek: 3 Fehler in 96 Dateien, alle
Einheiten-Dimensionsprüfungen (UNIT001/UNIT002 in `Dynamics.sysml`, `Turbojet Stage Analysis.sysml`). Das Werkzeug trägt den
Korpus; die drei Stellen sind vor Nutzung als Fixture zu klären (Beispiel oder Validator).

**Abdeckung nach E1–E11** (Schlüsselwort-Zählung ohne Kommentare, Näherung; `then`, `if`, `do`, `ref` zählen auch
Nebenbedeutungen):

| Klasse | Vorkommen | Anteil | häufigste |
|---|---|---|---|
| direkt abbildbar (E1–E4, E7) | 2 332 | 49 % | part 482, part def 213, action 162, port 159, item 93, requirement 72, flow 67, perform 65 |
| per Konvention (E5, E6, E8) | 1 293 | 27 % | attribute 500, then 163, Metadaten-# 85, state 62, constraint 53, first 51, accept 37, variant 27, calc def 25 |
| per Auflösung (E9) | 668 | 14 % | Redefinition `:>>` 465, redefines 158, subsets 31, abstract 14 |
| Befund, kein Gegenstück | 448 | 9 % | ref 91, event 89, occurrence 64, individual 50, snapshot/timeslice 42, analysis 27, send 24, assign 15, view/viewpoint 14 |

Folge: Rund 90 % der Vorkommen haben eine Regel. Der Rest betrifft Individuen und Zeitscheiben, Analysis Cases, Views und
Ablaufsprache (`send`, `assign`, Schleifen); der Import meldet sie als Befund. Der größte Posten der Konvention sind Attribute:
Der Import braucht für sie die PARAM-Abbildung (E5) als erstes.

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
| E11: Validator und Korpus | `sysml-validate` als Prüfschritt in der CI, aus npm je Lauf installiert, nicht mitgeliefert. Korpus: OMG-Beispiele (EPL-2.0) als Fixture mit Lizenzdatei. Vor einem Verkauf des Moduls Validator neu bewerten (offene Alternative: OMG-Pilot, EPL-2.0). | Autor 2026-12-03: „solange ich das intern nutze und nicht verkaufe, ist das egal; wir nehmen, was wir finden.“ |
| E12: Paketname | `@sigloch/sysml` in sigloch-modules (Verzeichnis `packages/sysml`). Verben in graphcode: `render sysml`, `import-sysml`. | Autor 2026-12-03: „SysML wird er heißen.“ |
| E4: Physische Teile und Schnittstellen | MOD mit `realRef` auf CAD (CR-228); SCHEMA ohne `symbol` als Vertragsdatei der physischen oder elektrischen Schnittstelle (CR-SM-443). Einheiten stehen in der Vertragsdatei. | Liegt in contracts 14.0.0 schon vor. |
| E6: Betriebsmodi | Konvention aus Abschnitt „Zustände“ gilt: Modi und Übergangstabelle stehen im Vertrag der Realisierung (in TypeScript: Zod), gebunden per `realRef`; die Prüfregeln lesen sie über einen Adapter je Sprache (keine zweite Beschreibungssprache, kein zweiter Speicherort, kein neues Attribut; CR-SM-482). Übergänge als FUNC, Modus als gehaltener Zustand (FLOW `sync`). Die Prüfungen Vollständigkeit, Determinismus, Erreichbarkeit, sicherer Zustand und Bindung werden Regeln. Datenzustände bekommen die drei fehlenden Prüfungen (systemweite Erreichbarkeit, Sackgassen, Konflikt). | Autor 2026-12-03. Kein neuer Elementtyp. Nach Grammatik-Review (CR-SM-471, 2.2–2.4): die Regeln auf Modi (MA-01 bis MA-04, CR-SM-483) und auf Datenzuständen werden ein Spike nach dem Paket; bis dahin meldet der Import `state def` als Befund. |
| E7: Use Case unter Use Case | Kein Muster `UC compose UC`. Der Import bildet `include` auf eine gemeinsame FCHAIN unter beiden UC ab (`UC compose FCHAIN`) und setzt `sysml.origin = 'include'` für den Rückweg. `extend` wird Befund. | Autor 2026-12-03 nach Grammatik-Review (CR-SM-471, 2.1): CR-GC-806 hat `UC compose UC` verworfen; Korpus: `include` 6 Stellen in 2 Dateien, `extend` 0. Ersetzt die erste Fassung von E7 (Muster in contracts). |
| E8: Varianten | Der Import übernimmt das 150-%-Modell vollständig. Variationspunkte, Varianten und Konfigurationsparameter bleiben als Daten (Markierung, Attribut) am Element; gefiltert wird per Abfrage. Konfigurationsmanagement als Funktion ist nicht Teil dieses CR und bleibt offen. Export schreibt die Markierungen als `variation`/`variant` zurück. Markierung: Attribut `sysml` mit `variationPoint` und `variant` (CR-SM-471, 2.5). | Autor 2026-12-03: „klassisches Config-Management, mit Absicht noch nicht gebaut“. |
| E9: Spezialisierung | Der Import löst Spezialisierung und Redefinition auf: jedes Element trägt die geerbten Merkmale direkt; die Herkunft (`:>` Quelle) bleibt als Markierung `sysml.specializes`, damit der Export sie wiederherstellt. | Vorschlag 2026-12-03, vom Autor im selben Zug bestätigt. |
| E10: Ort des Konverters | Eigenes kleines Paket in **sigloch-modules**, neben contracts, graph-api-core, se-engine und graphcode-client; abhängig nur von `@sigloch/contracts` (und dem Format-E-Codec aus graph-api-core, falls nötig), eigene Version und Tests, veröffentlicht im npm-Registry wie die übrigen `@sigloch/*`. graphcode ruft es über ein Verb (`render sysml`, `import-sysml`). Der Umsetzungs-CR lebt in sigloch-modules (Präfix CR-SM-). | Autor 2026-12-03, auf Vorschlag. Linie „Module als universelle kleine Tools“ (15.11.); contracts liegt im selben Repo. |

## Gegenrichtung (Import, Umfang seit E6–E10)

Abbildbar ohne Ausbau: Teile (auch physisch), Ports/Connections/Interfaces (E1), Aktionen und ihre Zerlegung, Item-Flüsse,
Use Cases mit Akteuren, Anforderungen mit Zerlegung, satisfy/verify/allocate.

Ohne Gegenstück in contracts 14.0.0 (Ausbau nur über contracts, kein Adapter):

1. **Zustände** — `state def`, Übergänge, Ereignisse.
2. **Kontrollfluss** — `first`/`then`, Entscheidung, Merge, Fork, Join. Die Ontologie kennt nur Datenfluss (`sync`/`async`).
3. **Rechnerisches** — `require constraint` als Ausdruck, `constraint def`, `calc def`, Attribute mit Einheiten als prüfbare
   Werte am Element (berührt den Konzeptstand „Parameter im Datenmodell“, CR-SM-419).
4. **Wiederverwendung** — Spezialisierung (`:>`), Redefinition, Multiplizität.
5. **Varianten** — `variation`/`variant`.
6. **Use-Case-Beziehungen** — `include`/`extend` (kein Muster UC→UC, bleibt so nach E7): `include` wird gemeinsame FCHAIN mit
   `sysml.origin = 'include'`, `extend` wird Befund.

### Nachmodellieren mit vorhandenen Mitteln (Prüfung 2026-12-03; verbindlich mit E6–E9)

Die meisten Lücken sind keine fehlenden Typen, sondern Konventionen auf vorhandenen Mustern (Struktur vor Properties):

| SysML | Nachbildung in contracts 14.0.0 | Rest |
|---|---|---|
| Reihenfolge (`first`/`then`) | folgt aus dem Datenfluss: B braucht den FLOW von A; reine Steuerung als FLOW mit Auslöser-SCHEMA | keiner |
| Entscheidung / Merge | FUNC „entscheiden“ mit je einem Ausgangs-FLOW pro Zweig; Wächter als Variante eines Zod-Unions im SCHEMA | Wächter nur als Vertrag, nicht als Ausdruck |
| Fork / Join | FUNC mit mehreren Ausgangs- bzw. Eingangs-FLOW; `sync` heißt „wartet auf alle“ | keiner |
| Zustand, Übergang | Zustand = gehaltene Daten: SCHEMA, dessen `realRef` auf die Aufzählung zeigt, gelesen per FLOW (`sync`, Abruf eines gehaltenen Zustands). Übergang = FUNC, liest Zustand und Ereignis, schreibt neuen Zustand. Ereignis = FLOW von ACTOR oder FUNC. entry/exit/do = FUNC `compose` FUNC | Rückweg zum `state def`: die Tabelle im Vertrag der Realisierung, `ModeTable` (CR-SM-499) |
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

### Zustände: Datenzustand und Betriebsmodus (entschieden als E6)

Zwei Arten von Zustand, die nicht verwechselt werden dürfen:

**1. Datenzustand (heute vorhanden).** Die Zustands-View von graph-view-edit (CR-GVE-306) setzt FLOW = Zustand, FUNC = Übergang,
aufgerollte FCHAIN = ein Übergang. Fachlich ein Petrinetz: welche Daten vorliegen, nicht in welchem Modus das System ist.
Darauf gehen strukturelle Prüfungen deterministisch:

| Prüfung | heute |
|---|---|
| Kette hat Auslöser und Abnehmer | FC-04 |
| Kette zusammenhängend | FC-05 |
| genau ein Auslöser | FC-06 |
| genau ein Erzeuger je FLOW | IO-02 |
| FLOW vollständig | R-10 |
| jeder Zustand von einem Akteur-Eingang erreichbar, **über die ganze Systemsicht** | fehlt (nur je Kette) |
| keine Sackgasse: jeder Zustand wird verarbeitet oder an einen Akteur geliefert, **systemweit** | fehlt |
| Konflikt: zwei Übergänge lesen denselben Zustand → Entscheidungsregel nötig | fehlt |

**2. Betriebsmodus (fehlt).** Ein SysML-`state def` beschreibt Modi eines Teils (z. B. Aus, Standby, Heizen, Fehler) mit
Ereignissen, Wächtern und Startzustand. Aus FLOW lässt sich das nicht ableiten. Konvention ohne neuen Elementtyp:

1. Modi und Übergangstabelle stehen im Vertrag der Realisierung (in TypeScript: Zod), gebunden per `realRef`; die Prüfregeln
   lesen sie über einen Adapter je Sprache. Keine zweite Beschreibungssprache, kein zweiter Speicherort, kein neues Attribut
   (CR-SM-482, Urteil Form: Go). Die Tabelle nennt Startmodus, Ereignis, Wächter, Zielmodus und, wo gefordert, den sicheren Zustand.
2. Übergänge sind FUNC, die Modus und Ereignis lesen und den neuen Modus schreiben; der Modus ist gehaltener Zustand
   (FLOW `sync`), das Ereignis ein FLOW von ACTOR oder FUNC.

Mit der Tabelle als Daten laufen die klassischen Prüfungen deterministisch:

- **Vollständigkeit:** jedes Paar aus Modus und Ereignis ist definiert (oder ausdrücklich „ignoriert“).
- **Determinismus:** kein Paar aus Modus und Ereignis mit zwei Übergängen, deren Wächter sich überlappen.
- **Erreichbarkeit:** jeder Modus vom Startmodus aus erreichbar.
- **Sicherer Zustand:** von jedem Modus aus erreichbar (ISO 26262).
- **Bindung:** jeder Übergang der Tabelle hat eine FUNC, jede Übergangs-FUNC steht in der Tabelle.

Export: Tabelle → `state def` mit `transition first … accept … if … then …`, deterministisch. Ansicht: die Zustands-View von
graph-view-edit könnte die Modi als obere Ebene zeigen, die Datenzustände darunter.

## Umfang

Schnitt in mehrere CRs beim Dispatch (je ≤10 Dateien):

1. **Modul anlegen** (E10): Paket mit Export und Import, abhängig nur von contracts. Verben in graphcode: `render sysml`
   (Ausgabe `docs/views/<name>.sysml`) und `import-sysml <datei>` (durchs Gate, Merge, nie Reseed).
2. **Export** nach Tabelle „Abbildung beim Export“ und E1–E9; `kinds`, `sync` und das Attribut `sysml` als Metadaten;
   `sysml.origin = 'include'` wird wieder zu `include`. Modus-Automaten (E6) erst nach dem Spike.
3. **Import** nach Abschnitt „Gegenrichtung“: Port-Paar + Connection → FLOW + SCHEMA (E1–E3), Teile → MOD (E4), Zustände
   → Befund bis zum Spike (E6), `include` → gemeinsame FCHAIN mit `sysml.origin = 'include'` (E7), 150-%-Modell mit
   Attribut `sysml` (E8), Spezialisierung aufgelöst (E9).
   Was keine Regel hat, wird Befund, nie stillschweigend verworfen.
4. **contracts** (sigloch-modules): Attribut `sysml` (`SysmlMarkSchema`: `origin`, `specializes`, `variationPoint`,
   `variant`) an jedem exportierbaren Elementtyp, ONTOLOGY_VERSION 14.1.0. SI mit ISQ (E5). Kein Muster `UC compose UC`
   (E7). Modus-Automat und Regeln aus E6: Spike nach dem Paket.
5. **Tests:** Rundreise graphcode → SysML → graphcode = Identität am eigenen Modell und am Beispielgraphen; Import der
   Beispielmodelle aus dem Korpus ohne Absturz, jeder nicht abbildbare Teil als Befund; jede Ausgabe ohne Befund im Validator.

## Offen

- Validator für die CI (Lizenz geprüft 2026-12-03): `sysml-validate` ist **Freeware, geschlossen** (Copyright C. Ilie):
  Nutzung auch kommerziell erlaubt, aber keine Änderung, keine Weitergabe, keine abgeleiteten Werke. Taugt als Prüfschritt in
  der CI (Installation aus npm je Lauf), nicht als Abhängigkeit des Moduls und nicht zum Mitliefern. Offene Alternative: die
  OMG-Pilot-Implementierung (EPL-2.0), aber ohne fertiges Kommandozeilenwerkzeug (Maven/Eclipse/Jupyter). SysIDE scheidet aus
  (Lizenzschlüssel).
- Testkorpus für den Import: Beispielmodelle und Bibliothek des offiziellen SysML-v2-Release (GitHub `Systems-Modeling`)
  stehen unter **EPL-2.0** (Lizenz geprüft 2026-12-03). Als Fixture ins Modul übernehmbar, unverändert und mit Lizenzdatei und
  Copyright-Vermerk; eine geänderte Datei bleibt EPL-2.0. Geprüft am Tag 2026-09.1 (Abschnitt Korpus-Prüfung).
- Wo E1 als Regel festgehalten wird: hier oder als FAQ im aise-bok.
- E5 nachziehen in sigloch-modules: Festlegung in CR-SM-419 von UCUM auf SI mit ISQ-Größenart ändern.
- E5 nachziehen in graphcode: Skills `se:author-req` (Absatz zu Quelle, Zod-Schema und UCUM), `se-conops` (Prüfliste) und
  `se-bau` (Absatz unter „Geprüft im“) auf SI mit ISQ-Größenart; die Wortlaut-Tests aus CR-GC-997 mitziehen.
