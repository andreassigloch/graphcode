/**
 * Hilfen der Abnahmen der Unterschiedsrechnung (CR-GC-1210): feste Ausschnitte nach dem Vertrag SichtAusschnitteSchema
 * des gebauten Pakets @sigloch/graph-api-core. Keine Rechnung, keine Testdatei.
 */
import type { SichtAusschnitt } from '@sigloch/graph-api-core';

type Element = SichtAusschnitt['elemente'][number];
type Kante = SichtAusschnitt['kanten'][number];

/** Ein Element; der Prüfwert ist standardmäßig `i-<uid>`, `ueberschreibe` setzt einzelne Felder. */
export const el = (uid: string, ueberschreibe: Partial<Element> = {}): Element => ({
  uid, type: 'FUNC', name: `N ${uid}`, zusammengeklappt: false, eltern: [], inhalt: `i-${uid}`, darunter: [], ...ueberschreibe,
});
/** Ein zusammengeklapptes Element mit den Elementen unter ihm, je `[uid, prüfwert]`. */
export const zu = (uid: string, darunter: Array<[string, string]>, ueberschreibe: Partial<Element> = {}): Element =>
  el(uid, { zusammengeklappt: true, darunter: darunter.map(([u, inhalt]) => ({ uid: u, inhalt })), ...ueberschreibe });
export const ka = (von: string, nach: string, art = 'io', kennungen: string[] = [`${von}-${art}-${nach}`]): Kante => ({ von, nach, art, kennungen });
export const stand = (elemente: Element[] = [], kanten: Kante[] = [], fehlend: string[] = [], angabe: SichtAusschnitt['stand'] = { name: 'Heute', art: 'heute' }): SichtAusschnitt =>
  ({ stand: angabe, elemente, kanten, fehlend });
