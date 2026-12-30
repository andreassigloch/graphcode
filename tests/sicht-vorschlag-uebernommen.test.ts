/**
 * TEST-sicht-vorschlag-uebernommen (CR-GC-1208) — Abnahme angenommener Vorschlag.
 *
 * Echtes Git-Repo in mkdtemp: ein Vorschlagsstand heißt übernommen, wenn jede Operation seines Änderungssatzes im
 * Graphen des Hosts schon erfüllt ist (angelegt oder geändert: jeder genannte Wert steht dort, weitere zählen nicht;
 * gelöscht: fehlt dort; Kante angelegt: besteht; Kante gelöscht: fehlt), sonst offen. Maßstab ist der Graph des Hosts,
 * auch wenn der Basisstand ein Commit ist. Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { afterAll, describe, expect, it } from 'vitest';
import { SichtAufgeloestSchema } from '@sigloch/graph-api-core';
import { FREIGABE, aufraeumen, committeModell, element, grundModell, kante, neuesRepo, ablage, umgebung, type Modell } from './helpers/sicht-repo.js';

afterAll(aufraeumen);

const SATZ = [
  '## Nodes',
  '### REQ',
  '+ REQ-neu|Eine neue Anforderung. [__name:Neu]',
  '~ REQ-a|Geaenderte Beschreibung',
  '### FUNC',
  '- FUNC-a',
  '',
  '## Edges',
  '+ TEST-a -verify-> REQ-neu',
  '- TEST-a -verify-> REQ-a',
].join('\n');

/** Der Host, in dem der ganze Satz schon gilt (und ein Wert mehr, als der Satz nennt). */
function erfuellt(): Modell {
  return {
    elements: [
      element('REQ-a', 'REQ', 'Anforderung A', { description: 'Geaenderte Beschreibung', kinds: ['functional'], extra: 'weiterer Wert' }),
      element('TEST-a', 'TEST', 'Test A'),
      element('REQ-neu', 'REQ', 'Neu', { description: 'Eine neue Anforderung.' }),
    ],
    traces: [kante('TEST-a', 'verify', 'REQ-neu')],
  };
}

const stand = (repo: string, host: Modell, basis: unknown, satz = SATZ): unknown =>
  SichtAufgeloestSchema.parse(
    ablage({ art: 'zeigen', definition: { freigabe: FREIGABE, basis, vergleich: { art: 'vorschlag', name: 'V', aenderungssatz: satz } } }, umgebung(repo, host)),
  ).staende[1];

describe('Sicht-Ablage: angenommener Vorschlag', () => {
  it('meldet übernommen, wenn jede Operation im Host schon gilt, sonst offen', () => {
    const repo = neuesRepo();
    const alt = grundModell();
    const voll = committeModell(repo, alt);
    const commit = { art: 'commit', name: 'Alt', ref: voll };

    // Maßstab ist der Host, auch wenn der Basisstand ein Commit ist
    expect(stand(repo, erfuellt(), commit)).toMatchObject({ art: 'vorschlag', vorschlag: 'uebernommen' });
    expect(stand(repo, alt, commit)).toMatchObject({ vorschlag: 'offen' });
    expect(stand(repo, alt, { art: 'heute', name: 'Heute' })).toMatchObject({ vorschlag: 'offen' });
  });

  it('jede einzelne unerfüllte Operation macht den Vorschlag offen', () => {
    const repo = neuesRepo();
    const heute = { art: 'commit', name: 'Alt', ref: committeModell(repo, grundModell()) };
    const abweichungen: [string, (m: Modell) => Modell][] = [
      ['angelegter Knoten fehlt', (m) => ({ ...m, elements: m.elements.filter((e) => e.id !== 'REQ-neu'), traces: [] })],
      ['angelegter Knoten hat anderen Namen', (m) => ({ ...m, elements: m.elements.map((e) => (e.id === 'REQ-neu' ? { ...e, name: 'Anders' } : e)) })],
      ['geänderter Wert steht nicht dort', (m) => ({ ...m, elements: m.elements.map((e) => (e.id === 'REQ-a' ? { ...e, description: 'Alt' } : e)) })],
      ['gelöschter Knoten besteht noch', (m) => ({ ...m, elements: [...m.elements, element('FUNC-a', 'FUNC', 'Funktion A')] })],
      ['angelegte Kante fehlt', (m) => ({ ...m, traces: [] })],
      ['gelöschte Kante besteht noch', (m) => ({ ...m, traces: [...m.traces, kante('TEST-a', 'verify', 'REQ-a')] })],
    ];
    for (const [name, aendere] of abweichungen) {
      expect(stand(repo, aendere(erfuellt()), heute), name).toMatchObject({ vorschlag: 'offen' });
    }
  });

  it('weitere Werte des Modells zählen nicht, ein Wert in einem Attribut zählt', () => {
    const repo = neuesRepo();
    const heute = { art: 'commit', name: 'Alt', ref: committeModell(repo, grundModell()) };
    const satz = ['## Nodes', '### REQ', '~ REQ-a [status:done]'].join('\n');
    const mit = (status: string): Modell => ({ ...grundModell(), elements: [element('REQ-a', 'REQ', 'Anforderung A', { status, zusatz: 1 }), element('TEST-a', 'TEST', 'Test A'), element('FUNC-a', 'FUNC', 'F')] });
    expect(stand(repo, mit('done'), heute, satz)).toMatchObject({ vorschlag: 'uebernommen' });
    expect(stand(repo, mit('draft'), heute, satz)).toMatchObject({ vorschlag: 'offen' });
  });
});
