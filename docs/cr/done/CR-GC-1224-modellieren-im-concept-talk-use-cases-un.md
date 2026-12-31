# CR-GC-1224: Modellieren im Concept Talk – Use Cases und Struktur eines neuen Projekts direkt im Gespräch (auch am Handy) über das graphcode-Gate ins Modell schreiben, statt Prosa zu schreiben und am Mac nachzumodellieren

**Erstellt:** 2026-12-30
**Item:** bok/items/ITEM-2026-2011.json

---

Freigegeben vom Auftraggeber im Gespräch am 30.12.2026. Beantwortet die offene Frage des Items, wo das Modell eines neuen Projekts liegt, bevor es ein Repo gibt.

## Befund

- Ein Concept Talk ist der Anfang des normalen graphcode-Ablaufs (`se:generate`, `se:top-level`), kein eigener Prozess. Im Chat fehlen dafür das Gate und die Skills.
  Folge am 30.12.2026: Konzept als Prosa, Einstieg bei der Architektur, vier von zwölf Punkten standen schon in Skills und Regeln.
- `graphcode mcp` nimmt das Arbeitsverzeichnis als Repo (`src/cli.ts`, `repoRoot: process.cwd()`). Ein Server bedient also genau ein Modell.
- Unter `~/Developer/dev` wurde am 30.12.2026 kein Repo mit dem Namen Concept Talk gefunden. Der Auftraggeber geht davon aus, dass es eins gibt: erst suchen, sonst anlegen.

## Use Case

Der Auftraggeber führt im Chat, auch per Sprache am Handy, einen Concept Talk. Claude arbeitet mit Regeln, Skills und Gate von graphcode in einer eigenen Arbeitsumgebung,
ohne ein bestehendes Repo zu berühren. Ist der Talk fertig, geht das Ergebnis samt Modell in ein echtes Repo.

## Zielbild

1. **Ein Repo `concept-talk`**, darin je Talk ein Ordner `concept-talk-1` bis `concept-talk-X`. Jeder Ordner hat ein eigenes Modell, eigene Konzepttexte und die mit
   `graphcode init` ausgelieferten Regeln und Skills. Parallele Talks berühren sich nicht.
2. **Verbunden wird nur der graphcode-Server** dieses Ordners, als lokaler MCP-Server in der Claude-Desktop-App. Er geht nur, solange der Mac läuft und die App offen ist.
3. **Feste Plätze (Vorschlag von Claude, beim Schneiden prüfen):** Weil ein Server ein Modell bedient, sind die Ordner Plätze, deren Server einmal eingetragen werden, zum Start drei.
   Nach dem Abschluss wird der Platz geleert und wieder verwendet. So braucht ein neuer Talk keinen Eingriff in die App-Konfiguration und graphcode keine neue Funktion.
4. **Lebenszyklus über das Item**, kein eigener Status: Jeder Talk hat ein Item der Art `idea`, das seinen Platz nennt.

| Ausgang | Was geschieht | Item |
|---|---|---|
| neues Projekt | Ordner samt Modell wird ein Arbeitsrepo | CR im neuen Repo |
| betrifft bestehende Repos | kein Umzug; Aufträge über `eingang` an diese Repos, das Modell dient als Vorlage und geht dort durchs Gate | CRs in diesen Repos |
| gekillt oder obsolet | Ordner wird archiviert | verworfen mit Grund |

5. **Schreibregel:** Im Concept Talk ist Schreiben über das Gate erlaubt, nur in `concept-talk`. Für alle anderen Repos bleibt `eingang` der einzige Weg.

## Umfang

- Repo suchen oder anlegen, in `family.json` eintragen, Plätze einrichten, Server in der Desktop-App eintragen.
- Schreibregel in `eingang/README.md` und `bok/docs/governance/ITEM-UND-CR.md` nachziehen.
- Überführung und Archivierung als kurze Anleitung; vorhandene Befehle nutzen, ein neuer nur, wenn es ohne nicht geht.
- Nicht im Umfang: Änderungen am graphcode-Kern, an Regeln und Skills.

## Zu prüfen, bevor gebaut wird

- Läuft graphcode in einem Unterordner eines Repos (Snapshot, Hooks, Commit), oder braucht jeder Platz ein eigenes git-Repo?
- Kann die Desktop-App je Server ein Arbeitsverzeichnis setzen? Sonst ein Startbefehl, der in den Ordner wechselt.
- Wie erreicht der Chat die Skill-Texte? `graph_generate` nennt nur den Namen des Skills. Bisher ging es nur mit Freigabe des Ordners.
- Liegen gebliebene Talks: Heute meldet sie niemand, ITEM-2026-2013 prüft nur neue Items. Genügt die Liste offener Items, oder wird 2013 ergänzt?

## Akzeptanz

- Aus dem Chat legt Claude auf einem Platz System, Akteur und Use Case über das Gate an; ein absichtlich falscher Zug wird abgelehnt.
- Zwei Plätze laufen gleichzeitig, ein Zug im einen ändert das Modell des anderen nicht.
- Ein Probe-Talk wird in ein neues Repo überführt; das Modell hat dort dieselben Elemente und Kanten, die Regeln melden keinen neuen Fehler.
- Ein zweiter Probe-Talk wird verworfen und archiviert, sein Platz ist wieder frei.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| keine | | |

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Als Dublette geschlossen, nicht umgesetzt.** Derselbe Auftrag aus demselben Item (ITEM-2026-2011) steht als BOK-CR-150 in bok und wird dort geführt. graphcode braucht dafür laut Zielbild keine neue Funktion.

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
