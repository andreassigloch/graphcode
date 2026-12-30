/**
 * Hilfen der Abnahmen der Ausschnittsrechnung (CR-GC-1209): das eingefrorene echte Modell als Graph des Pakets und
 * der Aufruf der Rechnung aus dem gebauten Paket @sigloch/graph-api-core. Keine Rechnung, keine Testdatei.
 */
import { sichtAusschnitt, type SichtAusschnitt } from '@sigloch/graph-api-core';
import { ladeModellKopie } from './modell-kopie.js';

export interface PaketKnoten { uid: string; type: string; name: string; description?: string; attributes: Record<string, unknown> }
export interface PaketKante { sourceId: string; targetId: string; edgeType: string; attributes: Record<string, unknown> }
export interface PaketGraph { nodes: PaketKnoten[]; edges: PaketKante[] }
export interface Freigabe { elemente: string[]; zusammengeklappt?: string[]; verschachtelung?: { art: string; eltern: 'quelle' | 'ziel' }[]; kantenarten?: string[] }

/** Die Verschachtelung der Gliederungen des Viewers: compose mit dem Elternteil an der Quelle. */
export const COMPOSE = { art: 'compose', eltern: 'quelle' } as const;
/** Zuordnung zeigt vom Kind zum Elternteil: das Elternteil steht am Ziel der Kante. */
export const ALLOCATE = { art: 'allocate', eltern: 'ziel' } as const;

let kopie: PaketGraph | undefined;

/** Das eingefrorene Selbstmodell (Snapshot 2026-12-23) als Graph des Pakets; die Attribute stehen unter `attributes`. */
export function modell(): PaketGraph {
  if (kopie) return kopie;
  const snap = ladeModellKopie<{ elements: Array<Record<string, unknown>>; traces: Array<{ source: string; target: string; type: string }> }>();
  kopie = {
    nodes: snap.elements.map(({ id, type, name, description, ...attributes }) => ({
      uid: id as string,
      type: type as string,
      name: name as string,
      ...(description !== undefined ? { description: description as string } : {}),
      attributes,
    })),
    edges: snap.traces.map((t) => ({ sourceId: t.source, targetId: t.target, edgeType: t.type, attributes: {} })),
  };
  return kopie;
}

/** Die aufgelöste Sicht mit einem Stand `heute`. */
export function aufgeloest(graph: PaketGraph, freigabe: Freigabe) {
  return { freigabe: { zusammengeklappt: [], verschachtelung: [], kantenarten: [], ...freigabe }, staende: [{ art: 'heute', name: 'Heute', graph }] };
}

/** Der eine Ausschnitt des Stands `heute`, gerechnet vom Paket. */
export function rechne(graph: PaketGraph, freigabe: Freigabe): SichtAusschnitt {
  const [a] = sichtAusschnitt(aufgeloest(graph, freigabe));
  if (!a) throw new Error('kein Ausschnitt');
  return a;
}

export const element = (a: SichtAusschnitt, uid: string) => a.elemente.find((e) => e.uid === uid);
export const uids = (a: SichtAusschnitt) => a.elemente.map((e) => e.uid);
export const kanten = (a: SichtAusschnitt) => a.kanten.map((k) => `${k.von} -${k.art}-> ${k.nach} = ${k.kennungen.join(' | ')}`);

/** Kleine feste Graphen: Knoten ohne Beschreibung, Kanten ohne Attribute. */
export const knoten = (uid: string, type = 'MOD'): PaketKnoten => ({ uid, type, name: `N ${uid}`, attributes: {} });
export const kante = (sourceId: string, targetId: string, edgeType: string): PaketKante => ({ sourceId, targetId, edgeType, attributes: {} });
