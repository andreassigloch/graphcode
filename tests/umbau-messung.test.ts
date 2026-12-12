/**
 * CR-GC-1129 — T-O5 als Messung (löst `arch.optimization-dry-run.spike.test.ts` ab): die reinen Teile von
 * `scripts/umbau-messung.mjs` an gestellten Graphen und Läufen; die Invarianten des Probelaufs einmal echt an der
 * eingefrorenen Modellkopie (Wegwerf-Store): Hash der Kopie vorher gleich nachher, Store gelöscht, der Store des Repos
 * unberührt. Feste Erwartungen an die Zahlen der Kette gibt es nicht; die Zeile in `stand.md` berichtet sie.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { snapshotToGraph } from '../src/projections/test-selection-audit.js';
import { senktMaximum, zugText, messeSchnitt, urteilT_O5, umbauMessung, MAX_ZUEGE } from '../scripts/umbau-messung.mjs';

const kenn = (q: number, innenanteil: number) => ({ qDeklariert: q, innenanteil });
const lauf = (zuege: number, vor: ReturnType<typeof kenn>, nach: ReturnType<typeof kenn>) => ({ name: 'A', titel: 'greedy', zuege, vor, nach });

describe('umbau-messung: reine Teile', () => {
  it('senktMaximum: nur ein Zug über der Schranke EPS_AUGMENT · before senkt das Maximum, nicht den Mittelwert', () => {
    const s = (score: number, before: number) => ({ score, verdict: { steer: { before } } });
    expect(senktMaximum(s(0.5, 3), 0.001)).toBe(true);
    expect(senktMaximum(s(0.002, 3), 0.001)).toBe(false); // 0,002 < 0,001 · 3: nur Mittelwert
    expect(senktMaximum(s(0, 3), 0.001)).toBe(false);
    expect(senktMaximum({ score: 0.5 }, 0.001)).toBe(true); // ohne Verdict: Schranke 0
  });

  it('zugText nennt Umhängen mit retire und Merge mit absorbiert', () => {
    expect(zugText({ source: 'FUNC-a', target: 'FUNC-b', type: 'compose', retire: { target: 'FUNC-c' } })).toBe('FUNC-a -compose-> FUNC-b (retire FUNC-c)');
    expect(zugText({ op: 'merge-nodes', source: 'FLOW-x', target: 'FLOW-y' })).toBe('FLOW-y absorbiert FLOW-x');
  });

  it('messeSchnitt: Innenanteil = Verbindungen innerhalb eines MOD ÷ alle Blatt-Verbindungen', () => {
    const el = (id: string, type: string) => ({ id, type, name: id, description: '' });
    const graph = snapshotToGraph({
      elements: [el('MOD-1', 'MOD'), el('MOD-2', 'MOD'), el('FUNC-a', 'FUNC'), el('FUNC-b', 'FUNC'), el('FUNC-c', 'FUNC'), el('FLOW-ab', 'FLOW'), el('FLOW-bc', 'FLOW')],
      traces: [
        { source: 'FUNC-a', target: 'MOD-1', type: 'allocate' }, { source: 'FUNC-b', target: 'MOD-1', type: 'allocate' }, { source: 'FUNC-c', target: 'MOD-2', type: 'allocate' },
        { source: 'FUNC-a', target: 'FLOW-ab', type: 'io' }, { source: 'FLOW-ab', target: 'FUNC-b', type: 'io' },
        { source: 'FUNC-b', target: 'FLOW-bc', type: 'io' }, { source: 'FLOW-bc', target: 'FUNC-c', type: 'io' },
      ],
    });
    const m = messeSchnitt(graph);
    expect(m.verbindungen).toBe(2);
    expect(m.innen).toBe(1); // a→b liegt in MOD-1, b→c kreuzt die Grenze
    expect(m.innenanteil).toBe(0.5);
  });

  it('urteilT_O5: bestanden nur, wenn Q und Innenanteil steigen; der Wert nennt Züge und Kennzahlen', () => {
    const ok = urteilT_O5([lauf(2, kenn(0.1, 0.4), kenn(0.2, 0.5))]);
    expect(ok.urteil).toBe('bestanden');
    expect(ok.wert).toBe('Lauf A (greedy): 2 Züge; Q 0.100 → 0.200; Innenanteil 40.0 % → 50.0 %');
    expect(urteilT_O5([lauf(1, kenn(0.1, 0.4), kenn(0.2, 0.4))]).urteil).toBe('nicht bestanden'); // Innenanteil steht
    expect(urteilT_O5([lauf(1, kenn(0.1, 0.4), kenn(0.1, 0.5))]).urteil).toBe('nicht bestanden'); // Q steht
    expect(urteilT_O5([lauf(1, kenn(0.2, 0.5), kenn(0.1, 0.4))]).urteil).toBe('nicht bestanden'); // beide fallen
  });

  it('urteilT_O5: kein angewendeter Zug ist „nicht bestanden" und steht im Wert; kein Lauf ebenso', () => {
    const r = urteilT_O5([lauf(0, kenn(0.1, 0.4), kenn(0.1, 0.4))]);
    expect(r.urteil).toBe('nicht bestanden');
    expect(r.wert).toContain('0 Züge angewendet');
    expect(urteilT_O5([])).toEqual({ wert: 'kein Lauf', urteil: 'nicht bestanden' });
  });
});

describe('umbau-messung: der Probelauf an der eingefrorenen Modellkopie', () => {
  const repoStore = join(__dirname, '..', '.graphcode');
  const fingerabdruck = () => (existsSync(repoStore) ? readdirSync(repoStore).sort().map((f) => `${f}:${statSync(join(repoStore, f)).mtimeMs}`).join('|') : 'fehlt');

  it('lässt die Kopie und den Store des Repos unberührt, löscht den Wegwerf-Store und endet vor der Obergrenze', async () => {
    const vorher = fingerabdruck();
    const r = await umbauMessung();

    expect(r.hashVorher).toBe(r.hashNachher);
    expect(r.storeGeloescht).toBe(true);
    expect(fingerabdruck()).toBe(vorher);
    expect(r.laeufe).toHaveLength(1);
    const a = r.laeufe[0];
    expect(a.zuege).toBe(a.zugListe.length);
    expect(a.zuege).toBeLessThan(MAX_ZUEGE);
    expect(a.vor.verbindungen).toBeGreaterThan(0);
    // Die Zahlen nach der Kette stammen aus dem Store (loadGraph) und sind Zahlen, kein Platzhalter.
    expect(Number.isFinite(a.nach.qDeklariert)).toBe(true);
    expect(urteilT_O5(r.laeufe).wert).toContain(`${a.zuege} Zug`);
  }, 120_000);
});
