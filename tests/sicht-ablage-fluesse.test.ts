/**
 * TEST-sicht-ablage-fluesse (CR-GC-1208) — Integrationstest der Flüsse der Sicht-Ablage.
 *
 * Je Fluss ein Fall gegen das Zod-Schema aus @sigloch/graph-api-core, durch die echte Funktion in einem echten
 * Git-Repo: FLOW-sicht-ablage-anfrage (Eingang, SichtAblageAnfrageSchema mit der Sicht-Anfrage aus dem Paket),
 * FLOW-sicht-ablage-rueckmeldung (Ausgang, SichtRueckmeldungSchema) und FLOW-sicht-ablage-aufgeloest (Ausgang,
 * SichtAufgeloestSchema). Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { afterAll, describe, expect, it } from 'vitest';
import { SichtAnfrageSchema, SichtAufgeloestSchema, SichtRueckmeldungSchema } from '@sigloch/graph-api-core';
import { SichtAblageAnfrageSchema } from '../src/projections/sicht-ablage-contract.js';
import { sichtAblage } from '../src/projections/sicht-ablage.js';
import { FREIGABE, aufraeumen, committeModell, grundModell, neuesRepo, ablage, umgebung } from './helpers/sicht-repo.js';

afterAll(aufraeumen);

const definition = { freigabe: FREIGABE, basis: { art: 'heute', name: 'Heute' } };

function aufbau() {
  const repo = neuesRepo();
  const modell = grundModell();
  committeModell(repo, modell);
  return umgebung(repo, modell);
}

describe('Sicht-Ablage: Flüsse gegen ihr Zod-Schema', () => {
  it('FLOW-sicht-ablage-anfrage: jede Art der Anfrage wird angenommen, eine Anfrage außerhalb des Vertrags wirft', () => {
    const u = aufbau();
    const anfragen = [
      { art: 'zeigen', definition },
      { art: 'ablegen', name: 'a-b', definition, festhalten: true },
      { art: 'aufrufen', name: 'a-b' },
    ];
    for (const a of anfragen) {
      expect(SichtAnfrageSchema.safeParse(a).success).toBe(true);
      expect(SichtAblageAnfrageSchema.safeParse({ anfrage: a, umgebung: u }).success).toBe(true);
      expect(() => ablage(a, u)).not.toThrow();
    }
    for (const falsch of [{ art: 'loeschen', name: 'a-b' }, { art: 'aufrufen', name: '../draussen' }, { art: 'zeigen' }, 'zeigen', null]) {
      expect(SichtAnfrageSchema.safeParse(falsch).success).toBe(false);
      expect(SichtAblageAnfrageSchema.safeParse({ anfrage: falsch, umgebung: u }).success).toBe(false);
      expect(() => ablage(falsch, u)).toThrow();
    }
    // Die Umgebung gehört zur Anfrage: ohne sie, mit leerer Repo-Wurzel oder mit einer Zahl statt der Funktion lehnt die Ablage ab.
    const a = { art: 'zeigen', definition };
    for (const umgebung of [undefined, { ...u, repoRoot: '' }, { ...u, heute: 3 }, { repoRoot: u.repoRoot, systemId: u.systemId }]) {
      expect(() => sichtAblage({ anfrage: a, umgebung })).toThrow();
    }
  });

  it('FLOW-sicht-ablage-rueckmeldung: abgelegt und jeder Fehler parsen gegen das Schema', () => {
    const u = aufbau();
    const abgelegt = ablage({ art: 'ablegen', name: 'r', definition }, u);
    expect(SichtRueckmeldungSchema.safeParse(abgelegt).success).toBe(true);
    expect(SichtAufgeloestSchema.safeParse(abgelegt).success).toBe(false);
    const fehler = ablage({ art: 'aufrufen', name: 'nicht-da' }, u);
    expect(SichtRueckmeldungSchema.safeParse(fehler)).toMatchObject({ success: true, data: { art: 'fehler', grund: 'name-unbekannt', abgelegte: ['r'] } });
  });

  it('FLOW-sicht-ablage-aufgeloest: zeigen und aufrufen liefern die aufgelöste Definition, nie die Rückmeldung', () => {
    const u = aufbau();
    const gezeigt = ablage({ art: 'zeigen', definition: { ...definition, vergleich: { art: 'heute', name: 'Zwei' } } }, u);
    const parsed = SichtAufgeloestSchema.safeParse(gezeigt);
    expect(parsed.success).toBe(true);
    expect(parsed.data?.staende).toHaveLength(2);
    expect(parsed.data?.freigabe).toMatchObject({ elemente: ['REQ-a'], zusammengeklappt: [], verschachtelung: [], kantenarten: [] });
    expect(SichtRueckmeldungSchema.safeParse(gezeigt).success).toBe(false);

    ablage({ art: 'ablegen', name: 'wieder', definition }, u);
    expect(SichtAufgeloestSchema.safeParse(ablage({ art: 'aufrufen', name: 'wieder' }, u)).success).toBe(true);
  });
});
