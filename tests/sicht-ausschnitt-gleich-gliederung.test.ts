/**
 * TEST-sicht-ausschnitt-gleich-gliederung (CR-GC-1209, CR-GC-1227) — Die Verschachtelung der Ausschnittsrechnung stimmt mit den
 * vier Gliederungen des Viewers (mod, func, uc, req) überein, bis auf die Ausnahmen, die der Viewer selbst setzt.
 *
 * Der Viewer bietet keinen Paketexport; verglichen wird mit seiner eingefrorenen Ausgabe
 * (tests/fixtures/sicht-gliederung-viewer.json, Methode im Feld `erzeugt`) am eingefrorenen echten Modell
 * (Snapshot 2026-12-23). Gleich sind die Paare von mod (153) und uc (417, plus 62 der Rechnung über eine nicht freigegebene
 * Stufe); die Ausnahmen stehen exakt in AUSNAHMEN: func 4 Paare unter dem Rahmen SYS-graphcode, die der Viewer ohne Kante
 * dorthin hängt; req 7 Paare nur im Viewer, 2 MS-… > UC-… nur in der Rechnung und 50 Paare mit Sammelknoten des Viewers.
 *
 * @author andreas@siglochconsulting
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ALLOCATE, COMPOSE, modell, rechne } from './helpers/sicht-modell.js';

interface Gliederung { wurzeln: string[]; elemente: string[]; virtuell: string[]; paare: [string, string][] }
const viewer = JSON.parse(readFileSync(new URL('./fixtures/sicht-gliederung-viewer.json', import.meta.url), 'utf8')) as { tabs: Record<string, Gliederung> };

const DEKLARATION = { mod: [COMPOSE, ALLOCATE], func: [COMPOSE], uc: [COMPOSE], req: [COMPOSE] } as const;
// Ausnahmen je Gliederung, exakt: Paare nur im Viewer (unter dem Rahmen SYS-graphcode ohne Kante gehängt oder vom Viewer
// über eine Kante gezeigt, die die Verschachtelung nicht trägt), Paare nur in der Rechnung, Sammelknoten-Paare des Viewers
// und Paare der Rechnung über eine nicht freigegebene Stufe (umgebendes Element, REQ umgebung; der Viewer zeigt sie nicht).
const AUSNAHMEN = {
  mod: { nurViewer: [], nurRechnung: [], sammel: 0, ueberStufe: 0 },
  func: { nurViewer: ['SYS-graphcode > FUNC-block-betrieb', 'SYS-graphcode > FUNC-block-grounding', 'SYS-graphcode > FUNC-block-optimierung', 'SYS-graphcode > FUNC-goal-steerer'], nurRechnung: [], sammel: 0, ueberStufe: 146 },
  uc: { nurViewer: [], nurRechnung: [], sammel: 0, ueberStufe: 62 },
  req: {
    nurViewer: ['MS-4-mvp2 > REQ-readiness-model', 'SYS-graphcode > REQ-install-idempotent', 'SYS-graphcode > REQ-no-extraction', 'SYS-graphcode > REQ-npx-distribution',
      'SYS-graphcode > REQ-readonly-bridge', 'SYS-graphcode > REQ-repo-update', 'UC-efficient-testing > REQ-schlupf-aus-ci'],
    nurRechnung: ['MS-1-specification > UC-efficient-testing', 'MS-4-mvp2 > UC-live-graph-view'], sammel: 50, ueberStufe: 3,
  },
} as const;

describe('Ausschnittsrechnung gleich der Gliederung des Viewers', () => {
  for (const tab of ['mod', 'func', 'uc', 'req'] as const) {
    it(`${tab}: gleiche Eltern-Kind-Paare, die Ausnahmen des Viewers gezählt`, () => {
      const g = viewer.tabs[tab]!;
      const a = rechne(modell(), { elemente: g.elemente, verschachtelung: [...DEKLARATION[tab]] });
      const direkt = new Set(modell().edges.filter((k) => DEKLARATION[tab].some((d) => d.art === k.edgeType))
        .map((k) => (DEKLARATION[tab].find((d) => d.art === k.edgeType)!.eltern === 'quelle' ? `${k.sourceId} > ${k.targetId}` : `${k.targetId} > ${k.sourceId}`)));
      const rechnung = new Set(a.elemente.flatMap((e) => [...(e.in ? [e.in] : []), ...e.eltern].map((p) => `${p} > ${e.uid}`)));
      // Paare der Rechnung ohne Modellkante: das umgebende Element über eine nicht freigegebene Stufe (REQ umgebung).
      const ueberStufe = [...rechnung].filter((x) => !direkt.has(x));
      const virtuell = new Set(g.virtuell);
      const sicht = g.paare.filter(([p, c]) => !virtuell.has(p) && !virtuell.has(c));
      const sammel = g.paare.length - sicht.length;
      const imViewer = new Set(sicht.map(([p, c]) => `${p} > ${c}`));
      const nurViewer = [...imViewer].filter((x) => !rechnung.has(x)).sort();
      const nurRechnung = [...rechnung].filter((x) => !imViewer.has(x) && direkt.has(x)).sort();
      expect(sammel).toBe(AUSNAHMEN[tab].sammel);
      expect(nurViewer).toEqual([...AUSNAHMEN[tab].nurViewer].sort());
      expect(nurRechnung).toEqual([...AUSNAHMEN[tab].nurRechnung].sort());
      expect(ueberStufe.length).toBe(AUSNAHMEN[tab].ueberStufe);
      console.log(`${tab}: Elemente ${g.elemente.length}, Paare Viewer ${g.paare.length}, Rechnung ${rechnung.size}, nur Viewer ${nurViewer.length}, nur Rechnung ${nurRechnung.length}, Sammelknoten-Paare ${sammel}`);
    });
  }
});
