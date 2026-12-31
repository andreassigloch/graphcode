# CR-GC-1236: Bau: Auskunft über Paket, Sperre, Name und Viewer

**Erstellt:** 2026-12-31
CR-GC-1221 / bok/items/ITEM-2026-2130.json

---

Teil von CR-GC-1221 (Altbestand richten). Konzept: `bok/docs/konzept/blackboxx.md` §4 Punkt 10 bis 12, §10.

## Befund

`packageRootDir`, `readPackageVersion`, `readLockOwner`, `deriveMemberName`, `rememberedViewerPid` und `plattenStandVon` werden aus mehreren Blöcken gerufen und stehen nicht im Modell.

## Ziel

Jede dieser Auskünfte ist eine Funktion mit Vertrag; Paketwurzel und Paketversion sind eine.

## Umfang

Neue FUNC in Rüstzeug, Speicherwerk und Host-Sitzung; Zusammenlegen, wo die Nutzer gleich sind.

## Abnahme

RC-13 nennt keine der sechs Funktionen.

## Nicht in diesem CR

Umlagern bestehender Funktionen zwischen Blöcken (ITEM-2026-2130, eigener Schritt). Neue Regeln oder Elementtypen. Veröffentlichung.

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

keine

## Im Bau entschieden

_(was der Agent im Bau selbst entschieden hat, statt zu fragen, je Punkt mit Grund. Gilt nur fuer diesen CR; Allgemeines steht in „Entscheidungen".)_

- **Paketwurzel und Version sind eine Auskunft.** `packageRootDir` und `readPackageVersion` lasen dieselbe Datei auf demselben Weg; sie gehen in `paketStand` auf (Zusammenlegen vor Aufteilen).
- **Der Plattenstand bekommt keine eigene Funktion.** Ihn braucht nur das Urteil, ob ein Host mit altem Code läuft. Dieses Urteil nutzen Status und Host, also trägt es den Vertrag, und das Lesen der Platte liegt darin.
- **`codeRootDir` bekommt die Paketwurzel übergeben**, statt sie selbst nachzuschlagen; so ruft sie keine verankerte Funktion ohne eigenen Anker.
- **Ein unlesbarer Vermerk oder eine unlesbare Sperrdatei ergibt „keiner“**, nie einen geratenen Besitzer oder Prozess.
- Der Vertrag des Sperrbesitzers steht als eigener Zod-Ausdruck (`z.nullable`), damit die Regelprüfung ihn als Vertrag erkennt; der Wertebereich ist gleich.

---

## Umfang laut `graph_impact`

- Neu: FUNC-paketstand, FUNC-sperrbesitzer, FUNC-mitgliedsname, FUNC-vermerkter-viewer, FUNC-host-alter, je mit Anforderung, Test, Flüssen und Verträgen; TEST-paket-und-plattenstand.
- Entfallen: `packageRootDir`, `readPackageVersion` (jetzt `paketStand`); der Export `plattenStandVon` (liegt in `judgeBootDrift`).
- Angepasst: `judgeBootDrift` nimmt ein Anfrage-Objekt; Einrichtung, Upgrade, Status, Sperre und Host fragen die neuen Funktionen.
- RC-13: 15 vorher, 9 nachher. RC-12: 0.
