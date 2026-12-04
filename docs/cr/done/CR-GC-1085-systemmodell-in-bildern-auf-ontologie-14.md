# CR-GC-1085: Systemmodell in Bildern auf Ontologie 14.1.0, SysML-Austausch

**Erstellt:** 2026-12-04
CR-SM-471 2.5, contracts 12.19.0

---

## Ausgangslage

contracts 12.19.0 (Rollout 2026-12-04, CR-SM-471 2.5) hebt die Ontologie auf 14.1.0 und bringt das Attribut `sysml`
(`origin`, `specializes`, `variationPoint`, `variant`): die Herkunftsmarke des SysML-v2-Imports. Die Seite
`docs/project/systemmodell-in-bildern.html` nennt noch Ontologie 14.0.0; `tests/systemmodell-in-bildern.katalog.test.ts`
ist deshalb rot. Die Zeile „ReqIF 1.2, SysML v2“ in der Normentabelle sagt „es gibt keinen Export“. Seit CR-GC-1084
gibt es Export und Import für SysML v2.

## Änderung

1. Stand der Seite: Ontologie 14.1.0.
2. Normentabelle, Zeile Austauschformate: SysML v2 wird über `graphcode render sysml` geschrieben und über
   `graphcode import-sysml` gelesen. Was SysML mehr kennt, hält das Attribut `sysml` am Element fest
   (`origin`, `specializes`, `variationPoint`, `variant`). Was fehlt: ReqIF.

Die Seite führt sonst keine Liste der Attribute eines Bausteins; das Attribut steht deshalb nur in dieser Zeile.

## Akzeptanz

- `tests/systemmodell-in-bildern.katalog.test.ts` erst rot (14.0.0 gegen 14.1.0), dann grün.
- Volle Suite grün.

## Entscheidungen

| Frage | Festlegung | Begründung |
|---|---|---|
| keine | — | Nachzug der Doku an contracts 12.19.0. |

---

## Entscheidungen

_(nur Festlegungen, die ueber diesen CR hinaus gelten. Wendet der CR nur die FAQ an oder baut er einmalig um: „keine".)_

| Frage | Festlegung | Begründung |
|---|---|---|

---

## Umfang laut `graph_impact`

**KEIN SCHNITT aus dem Modell:** keine Wurzel-uids angegeben (`cr new --wurzel <uid>[,…]`).

_(vor der Arbeit fuellen — sonst ist der Umfang geraten)_

- `graph_impact(<uid>)` je Knoten am Umfang: welche `satisfy`, `io`, `compose` haengen daran?
- `graph_tests({changeSet})`: die Testspur, statt der vollen Suite.
- Beim Entfernen: `/se-umbau` fuehrt die Reihenfolge.
