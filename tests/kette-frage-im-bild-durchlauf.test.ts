/**
 * TEST-kette-frage-im-bild-durchlauf (CR-GC-1212) — Integrationstest der Kette Frage im Bild am Modell eines Wegwerf-Repos.
 *
 * Eine Anfrage der Art zeigen ergibt ein Bild; jede Zwischenübergabe zwischen Ablage, Ausschnittsrechnung, Unterschied
 * und Zeichner wird hier selbst gegen ihr Zod-Schema aus dem Graph-Kern geparst, und das Bild des Werkzeugs ist
 * Byte für Byte das der Kette von Hand. Eine Anfrage mit unbekanntem Namen ergibt eine Rückmeldung mit Grund und kein
 * Bild. Durch die echten Funktionen, keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  SichtAufgeloestSchema,
  SichtAusschnitteSchema,
  SichtBefundSchema,
  SichtBildSchema,
  SichtRueckmeldungSchema,
  sichtAusschnitt,
  sichtUnterschied,
} from '@sigloch/graph-api-core';
import { sichtAblage } from '../src/projections/sicht-ablage.js';
import { sichtZeichnen } from '../src/projections/sicht-zeichnen.js';
import { aufraeumen, committeModell, element, grundModell, kante, umgebung } from './helpers/sicht-repo.js';
import { startHost, type WerkzeugHost } from './helpers/sicht-werkzeug.js';

let host: WerkzeugHost;
let spaeter: string;
beforeAll(async () => {
  host = await startHost();
  const modell = grundModell();
  modell.elements[0] = element('REQ-a', 'REQ', 'Anforderung A neu gefasst', { kinds: ['functional'] });
  modell.elements.push(element('REQ-b', 'REQ', 'Anforderung B', { kinds: ['functional'] }));
  modell.traces.push(kante('FUNC-a', 'satisfy', 'REQ-b'));
  spaeter = committeModell(host.repo, modell, 'spaeter');
});
afterAll(async () => {
  await host.schliessen();
  aufraeumen();
});

const anfrage = () => ({
  art: 'zeigen' as const,
  definition: {
    freigabe: { elemente: ['REQ-a', 'REQ-b', 'FUNC-a', 'FUNC-gibt-es-nicht'] },
    basis: { art: 'commit' as const, name: 'Davor', ref: host.commit },
    vergleich: { art: 'commit' as const, name: 'Danach', ref: spaeter },
  },
});

describe('Kette Frage im Bild: Durchlauf', () => {
  it('eine Anfrage der Art zeigen ergibt ein Bild; jede Zwischenübergabe besteht ihren Vertrag, das Werkzeug liefert dasselbe Bild', async () => {
    const umg = umgebung(host.repo, grundModell());
    const aufgeloest = sichtAblage({ anfrage: anfrage(), umgebung: umg });
    expect(SichtAufgeloestSchema.safeParse(aufgeloest).success).toBe(true); // FLOW-sicht-ablage-aufgeloest
    const ausschnitte = sichtAusschnitt(aufgeloest);
    expect(SichtAusschnitteSchema.safeParse(ausschnitte).success).toBe(true); // FLOW-sicht-ausschnitt
    const befund = sichtUnterschied(ausschnitte);
    expect(SichtBefundSchema.safeParse(befund).success).toBe(true); // FLOW-sicht-befund
    const bild = sichtZeichnen(befund);
    expect(SichtBildSchema.safeParse(bild).success).toBe(true); // FLOW-sicht-zeichnen-bild

    // Der Unterschied ist da: B kam hinzu, A änderte sich, eine freigegebene Kennung fehlt in beiden Ständen.
    const marken = Object.fromEntries(befund.elemente.map((e) => [e.uid, e.marke]));
    expect(marken).toMatchObject({ 'REQ-a': 'geaendert', 'REQ-b': 'hinzugekommen' });
    expect(befund.fehlend).toEqual(['FUNC-gibt-es-nicht']);
    expect(bild.fehlend).toEqual(['FUNC-gibt-es-nicht']);

    const ueberWerkzeug = await host.registry['graph_sicht'].handler({ anfrage: anfrage() });
    expect(ueberWerkzeug).toEqual(bild);
    expect(SichtRueckmeldungSchema.safeParse(ueberWerkzeug).success).toBe(false);
  });

  it('eine Anfrage mit unbekanntem Namen ergibt eine Rückmeldung mit Grund und kein Bild', async () => {
    const antwort = await host.registry['graph_sicht'].handler({ anfrage: { art: 'aufrufen' as const, name: 'unbekannt' } });
    expect(SichtBildSchema.safeParse(antwort).success).toBe(false);
    expect(antwort).toMatchObject({ art: 'fehler', grund: 'name-unbekannt' });
    expect(SichtRueckmeldungSchema.safeParse(antwort).success).toBe(true);
    expect(JSON.stringify(antwort)).not.toContain('<svg');
  });

  it('eine abgelegte Sicht wird unter ihrem Namen zum selben Bild wie die gezeigte', async () => {
    const abgelegt = await host.registry['graph_sicht'].handler({ anfrage: { art: 'ablegen' as const, name: 'davor-danach', definition: anfrage().definition } });
    expect(abgelegt).toMatchObject({ art: 'abgelegt', name: 'davor-danach', ersetzt: false });
    const gezeigt = await host.registry['graph_sicht'].handler({ anfrage: anfrage() });
    const aufgerufen = await host.registry['graph_sicht'].handler({ anfrage: { art: 'aufrufen' as const, name: 'davor-danach' } });
    expect(aufgerufen).toEqual(gezeigt);
  });
});
