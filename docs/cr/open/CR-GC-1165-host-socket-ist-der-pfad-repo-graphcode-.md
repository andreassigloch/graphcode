# CR-GC-1165: Host-Socket: ist der Pfad <repo>/.graphcode/host.sock laenger als 103 Zeichen, kuerzt das System ihn still - der Host bindet auf einen falschen Namen oder scheitert mit EADDRINUSE (Pfad endet im Verzeichnis). Gefunden am Rig, Aufgabenname todo-hand-skill-warnungsfrei (113 Zeichen): Client meldet nur Connection closed. Pfadlaenge pruefen und klar melden oder kurzen Socket-Ort waehlen

**Erstellt:** 2026-12-21
**Item:** bok/items/ITEM-2026-761.json

---

## Befund

Fundstelle am Code geprüft 2026-12-21 (graphcode `58d37271`, Bug-Urteil am Code):
- `src/surface/mcp-server.ts:157` (Host) und `:260` (Proxy) bauen den Socket-Pfad `<repo>/.graphcode/host.sock` ohne Längenprüfung.
- `src/surface/host-shim.ts:112` ruft `server.listen(socketPath)` direkt. Unter macOS fasst ein Unix-Socket-Pfad 103 Zeichen
  (`sun_path` 104 Byte mit Nullbyte), unter Linux 107. Ein längerer Pfad wird gekürzt oder scheitert mit `EADDRINUSE`; der Client
  meldet nur „Connection closed“ (Rig, Aufgabe `todo-hand-skill-warnungsfrei`, 113 Zeichen, 2026-10-06).

## Ziel

Host und Proxy prüfen die Länge des Socket-Pfads vor `listen` und `connect`. Ist er zu lang, bricht der Start mit Pfad, Länge und
Grenze der Plattform ab; der Text nennt als Abhilfe einen kürzeren Ordner des Repos.

## Umfang

1. `src/surface/host-shim.ts`: Grenze je Plattform (eine Konstante), Prüfung vor `listen` (`:112`) und im Proxy (`:173`).
2. `tests/host-shim.test.ts`: neuer Fall (Abnahme).

## Abnahme

- `tests/host-shim.test.ts`, „CR-GC-1165 — ein zu langer Socket-Pfad bricht mit klarer Meldung ab“: `startHostSocket` mit einem Pfad
  von 110 Zeichen in einem Temp-Ordner. Erwartet: Abbruch, die Meldung nennt 110 und die Grenze. **Vor dem Bau rot**: heute bindet
  `listen` auf einen gekürzten Namen oder scheitert mit einer Meldung ohne Länge.
- Gegenfall: ein Pfad an der Grenze startet.
- `npm test` grün (Vorbestand nach FAQ `roter-test-vorbestand`).

## Nicht in diesem CR

- Ein kurzer Socket-Ort außerhalb des Repos (etwa unter `os.tmpdir()`): ändert, wo Viewer und Proxies suchen (graphcode-client
  `HOST_SOCK_BASENAME`), eigener CR, falls die Meldung nicht reicht.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
