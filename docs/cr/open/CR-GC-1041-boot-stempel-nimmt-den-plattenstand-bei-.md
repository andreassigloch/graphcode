# CR-GC-1041: Boot-Stempel nimmt den Plattenstand bei Lock-Uebernahme — ein befoerderter Proxy meldet 'Version OK' mit altem Code

**Typ:** aus Item ITEM-2026-549 (bug)
**Erstellt:** 2026-12-01
**Item:** bok/items/ITEM-2026-549.json (Lane: code)

---

Gemessen 2026-09-24: Prozess 71029 (node dist/cli.js mcp, gestartet 18:22 als Proxy einer Claude-Code-Sitzung) wurde nach 'graphcode upgrade' (SIGTERM an Host 1126) um 19:28 per Re-Election zum Host befoerdert. owner.lock traegt boot.codeMtimeMs = Plattenstand 19:03 (Build danach) und startedAt 19:28 — der Prozess fuehrt aber den um 18:22 geladenen Code aus. Beleg: graph_generate liefert fuer RD-01 das alte req-Template, dieselbe Abfrage mit dist lokal die CR-GC-648-Klausel. graphcode status meldet 'Version OK' — falsch-gruen. Fix: boot-Stempel beim PROZESSSTART festhalten (Modul-Ladezeit), nicht bei Lock-Uebernahme; und upgrade sollte Proxies desselben Repos nicht befoerdern lassen, die aelter als der Build sind.

## Root Cause, Solution, Impact

- **Root cause:** Der Stempel nimmt den Plattenstand bei der Übernahme des Locks, nicht beim Prozessstart. Ein beförderter Proxy mit altem Code meldet „Version OK“.
- **Solution:** Stempel beim Laden des Moduls setzen. `upgrade` befördert keine Proxys, die älter sind als der Build.
- **Impact:** `graphcode status` meldet nicht mehr falsch grün (FAQ `host-oder-version-veraltet`).

## Stand 01.12.2026

- Gebaut: `51226d26` (Stempel beim Modulladen, Beförderung nur mit aktuellem Code), `b1dc2ef2` (Testmessung). Zusammengeführt per `aise integrate ITEM-2026-549`; volle Suite im Haupt-Worktree grün (356 Dateien, 8862 Tests).
- Auslegung „upgrade befördert keine alten Proxys“: Der Proxy lehnt die Beförderung selbst ab, wenn sein Code älter als der Build ist (`promoteNurMitAktuellemCode`, `src/surface/host-shim.ts`), und meldet `HostGoneError`; die Sitzung verbindet neu. Vom Koordinator angenommen, weil ITEM-2026-549 genau das verlangt.
- Nicht durch Test belegt: die Verdrahtung in `src/surface/mcp-server.ts` (`buildProxyRegistry`).

## Offene Modellzüge (nur in einer Sitzung im graphcode-Repo, über `graph_mutate`)

1. Neue REQ über se:author-req, etwa „Ein Proxy, dessen Code älter ist als der Build, wird nicht zum Host; der Stempel im Lock trägt den Code des Prozessstarts.“ `satisfy` von `FUNC-claim-store-lock`.
2. Neuer TEST `TEST-boot-stempel-prozess` mit `testRefs` auf `tests/boot-stempel-prozess.test.ts` (vitest, integration), `verify` auf die REQ aus 1.
3. `TEST-host-shim` zusätzlich `verify` auf die REQ aus 1 (Fälle „CR-GC-1041“ in `tests/host-shim.test.ts`).
4. relation-Kanten von CR-GC-1041 auf REQ, `FUNC-claim-store-lock` und `MOD-kernel`/`MOD-surface`.

Schließen erst nach dem Lauf auf der Zielumgebung (Release von graphcode, Freigabe des Autors) und nach den Modellzügen.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|
| Wie verhindert graphcode, dass ein Proxy mit altem Code Host wird? | Der Proxy prüft vor der Beförderung seinen eigenen Stempel gegen den Build und lehnt ab | ITEM-2026-549; `upgrade` kennt die Proxys nicht |

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids am Item (`aise dispatch prepare <ITEM> --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
