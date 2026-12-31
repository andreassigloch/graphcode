/**
 * sicht-ablage.ts — FUNC-sicht-ablage (CR-GC-1208): haelt Sicht-Definitionen als Dateien unter
 * `docs/sichten`, gibt sie unter ihrem Namen wieder aus und loest die Staende einer Definition zu Graphen auf.
 *
 * Die Vertraege (Anfrage, Definition, Aufgeloest, Rueckmeldung) liegen im Paket `@sigloch/graph-api-core`
 * (`sicht.ts`); hier steht nur, was die Funktion tut. Das Bild wird nie abgelegt. Gerechnet wird hier nicht:
 * der Ausschnitt ist die naechste Stufe.
 *
 *   zeigen / aufrufen  ->  SichtAufgeloest (FLOW-sicht-definition, zur Ausschnittsrechnung)
 *   ablegen            ->  SichtRueckmeldung (FLOW-sicht-rueckmeldung): abgelegt
 *   jeder Fehlergrund  ->  SichtRueckmeldung: fehler; ein Verstoss gegen den Vertrag der Anfrage wirft
 *                          (Fehler des Aufrufers, wie bei den Rechenstufen).
 *
 * @author andreas@siglochconsulting
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import {
  SichtAufgeloestSchema,
  SichtDefinitionSchema,
  SichtNameSchema,
  SichtRueckmeldungSchema,
  graphToFormatE,
  type Graph,
  type SichtAufgeloest,
  type SichtDefinition,
  type SichtRueckmeldung,
} from '@sigloch/graph-api-core';
import { entwurfAus } from '../kernel/apply-commands.js';
import { formatEToCommands } from '../kernel/format-e-commands.js';
import { SichtAblageAnfrageSchema, type SichtUmgebung } from './sicht-ablage-contract.js';
import { leseSnapshot, snapshotPfad } from '../kernel/harness-import.js';

/** Invariante (REQ-sicht-ablage-name): hier liegen die abgelegten Sichten, eine Datei je Name. */
export const SICHTEN_VERZEICHNIS = 'docs/sichten';

type Stand = NonNullable<SichtDefinition['vergleich']>;
type FesterStand = SichtDefinition['basis'];
type Fehlergrund = Extract<SichtRueckmeldung, { art: 'fehler' }>['grund'];

/** Ein benannter Fehlergrund; wird an der Grenze von `sichtAblage` zur Rueckmeldung. */
class Fehler extends Error {
  constructor(
    readonly grund: Fehlergrund,
    meldung: string,
  ) {
    super(meldung);
  }
}

function git(repoRoot: string, args: string[]): string {
  return execFileSync('git', ['-C', repoRoot, ...args], {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

const dateiVon = (name: string): string => `${SICHTEN_VERZEICHNIS}/${name}.json`;

function vorhandeneNamen(repoRoot: string): string[] {
  const dir = join(repoRoot, SICHTEN_VERZEICHNIS);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.slice(0, -'.json'.length))
    .filter((n) => SichtNameSchema.safeParse(n).success)
    .sort();
}

// --- Stand: Commit -----------------------------------------------------------------------------------

/** Die volle Kennung (40 Stellen) eines Commits; unbekannt ist `commit-unbekannt`. */
function commitKennung(ref: string, repoRoot: string): string {
  const unbekannt = new Fehler('commit-unbekannt', `Der Commit "${ref}" ist im Repo unbekannt.`);
  if (ref.startsWith('-')) throw unbekannt;
  let kennung: string;
  try {
    kennung = git(repoRoot, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]).trim();
  } catch {
    throw unbekannt;
  }
  if (!/^[0-9a-f]{40}$/.test(kennung)) throw unbekannt;
  return kennung;
}

/** Die Modelldatei eines Commits, in der Form des Exports, als Graph. */
function graphAusCommit(ref: string, u: SichtUmgebung): Graph {
  const kennung = commitKennung(ref, u.repoRoot);
  const pfad = snapshotPfad({ repoRoot: u.repoRoot, systemId: u.systemId });
  const ohneModell = (grund: string): Fehler => new Fehler('commit-ohne-modell', `Der Commit ${kennung} trägt keine lesbare Modelldatei ${pfad} (${grund}).`);
  let text: string;
  try {
    text = git(u.repoRoot, ['cat-file', 'blob', `${kennung}:${pfad}`]);
  } catch {
    throw ohneModell('Datei fehlt');
  }
  let roh: unknown;
  try {
    roh = JSON.parse(text);
  } catch {
    throw ohneModell('kein JSON');
  }
  // dieselbe Abbildung wie beim Einlesen in den Store: ein Stand heute und ein Commit sind vergleichbar
  try {
    return leseSnapshot(roh).graph;
  } catch {
    throw ohneModell('nicht in der Form des Exports');
  }
}

// --- Stand: gespeichert (Format-E gegen einen leeren Bestand) ----------------------------------------

const kantenSchluessel = (k: { sourceId: string; edgeType: string; targetId: string }): string => [k.sourceId, k.edgeType, k.targetId].join('\n');

/** Das Ergebnis einer Rechnung: der Graph danach, die Kommandos des Textes und die Knoten ohne eigenen Namen. */
interface Rechnung {
  graph: Graph;
  kommandos: ReturnType<typeof formatEToCommands>['commands'];
  ohneName: Set<string>;
}

/** Format-E-Text gegen einen Bestand: die eine Stelle `formatEToCommands`, dann der Apply-Pfad auf einer Kopie. */
function rechne(bestand: Graph, text: string, grund: Fehlergrund, wo: string, vorschau = false): Rechnung {
  let ergebnis: ReturnType<typeof formatEToCommands>;
  try {
    ergebnis = formatEToCommands({ bestand, text, vorschau });
  } catch (e) {
    throw new Fehler(grund, `${wo}: ${(e as Error).message}`);
  }
  return { graph: entwurfAus({ graph: bestand, commands: ergebnis.commands }).graph, kommandos: ergebnis.commands, ohneName: new Set(ergebnis.unnamed) };
}

function graphAusFormatE(formatE: string): Graph {
  const wo = 'Der gespeicherte Stand ist kein lesbares Format-E';
  const { graph, kommandos } = rechne({ nodes: [], edges: [] }, formatE, 'format-e-ungueltig', wo);
  const fremd = kommandos.find((k) => k.op !== 'add-node' && k.op !== 'add-edge');
  if (fremd) throw new Fehler('format-e-ungueltig', `${wo}: die Operation ${fremd.op} gehört nicht in einen gespeicherten Stand`);
  return graph;
}

// --- Stand: Vorschlag (Basisgraph + Aenderungssatz, rein strukturell) ---------------------------------

/**
 * Der Graph des Basisstands mit dem Aenderungssatz; ohne Gate, ohne Regelpruefung, das Modell bleibt unberuehrt.
 * Ein Loeschzug auf etwas, das heute fehlt, ist vollzogen (CR-GC-1229); Fehler ist er nur, wenn das Geloeschte
 * in der Basis fehlt und heute steht.
 */
function wendeAn(basis: Graph, aenderungssatz: string, heute: Graph): Rechnung {
  const wo = 'Der Änderungssatz ist nicht anwendbar';
  const ungueltig = (meldung: string): Fehler => new Fehler('aenderungssatz-ungueltig', `${wo}: ${meldung}`);
  const rechnung = rechne(basis, aenderungssatz, 'aenderungssatz-ungueltig', wo, true);
  if (rechnung.kommandos.length === 0) throw ungueltig('er enthält keine Operation');
  const vorher = new Set(basis.edges.map(kantenSchluessel));
  const nachher = new Set(rechnung.graph.edges.map(kantenSchluessel));
  const steht = new Set(heute.edges.map(kantenSchluessel));
  const da = (g: Graph, uid: string): boolean => g.nodes.some((n) => n.uid === uid);
  for (const k of rechnung.kommandos) {
    if (k.op === 'delete-node' && !da(basis, k.uid) && da(heute, k.uid)) throw ungueltig(`der Knoten ${k.uid} wird gelöscht, den der Stand nicht hat`);
    if (k.op === 'delete-edge' && !vorher.has(kantenSchluessel(k.edge)) && steht.has(kantenSchluessel(k.edge))) {
      throw ungueltig(`die Kante ${k.edge.sourceId} -${k.edge.edgeType}-> ${k.edge.targetId} wird gelöscht, die der Stand nicht hat`);
    }
    if (k.op === 'add-edge' && !nachher.has(kantenSchluessel(k.edge))) {
      throw ungueltig(`die Kante ${k.edge.sourceId} -${k.edge.edgeType}-> ${k.edge.targetId} hängt an einem Knoten, den es danach nicht gibt`);
    }
  }
  return rechnung;
}

/** Ist jede Operation des Aenderungssatzes im Graphen des Hosts schon erfuellt? Genannt zaehlt, mehr nicht. */
function istUebernommen({ kommandos, ohneName }: Rechnung, heute: Graph): boolean {
  const knoten = new Map(heute.nodes.map((n) => [n.uid, n]));
  const kanten = new Set(heute.edges.map(kantenSchluessel));
  return kommandos.every((k) => {
    switch (k.op) {
      case 'add-node':
      case 'update-node': {
        const n = knoten.get(k.node.uid);
        if (!n) return false;
        if (k.node.type !== undefined && k.node.type !== n.type) return false;
        if (k.node.name !== undefined && !ohneName.has(k.node.uid) && k.node.name !== n.name) return false;
        if (k.node.description !== undefined && k.node.description !== n.description) return false;
        return Object.entries(k.node.attributes ?? {}).every(([a, v]) => isDeepStrictEqual(n.attributes[a], v));
      }
      case 'delete-node':
        return !knoten.has(k.uid);
      case 'add-edge':
        return kanten.has(kantenSchluessel(k.edge));
      case 'delete-edge':
        return !kanten.has(kantenSchluessel(k.edge));
      case 'merge-nodes':
        return !knoten.has(k.sourceUid);
      case 'update-edge': {
        const { sourceId, targetId, edgeType } = k.edge;
        const neu = { sourceId: k.set.flip ? targetId : sourceId, targetId: k.set.flip ? sourceId : targetId, edgeType: k.set.edgeType ?? edgeType };
        return kanten.has(kantenSchluessel(neu));
      }
    }
  });
}

// --- Aufloesung ---------------------------------------------------------------------------------------

function loeseFest(stand: FesterStand, u: SichtUmgebung): Graph {
  if (stand.art === 'heute') return u.heute();
  if (stand.art === 'commit') return graphAusCommit(stand.ref, u);
  return graphAusFormatE(stand.formatE);
}

function loese(definition: SichtDefinition, u: SichtUmgebung): SichtAufgeloest {
  const basis = loeseFest(definition.basis, u);
  const staende: SichtAufgeloest['staende'][number][] = [{ name: definition.basis.name, art: definition.basis.art, graph: basis }];
  const vergleich: Stand | undefined = definition.vergleich;
  if (vergleich?.art === 'vorschlag') {
    const rechnung = wendeAn(basis, vergleich.aenderungssatz, u.heute());
    staende.push({ name: vergleich.name, art: 'vorschlag', vorschlag: istUebernommen(rechnung, u.heute()) ? 'uebernommen' : 'offen', graph: rechnung.graph });
  } else if (vergleich) {
    staende.push({ name: vergleich.name, art: vergleich.art, graph: loeseFest(vergleich, u) });
  }
  return SichtAufgeloestSchema.parse({ freigabe: definition.freigabe, staende });
}

// --- Ablegen / Aufrufen -------------------------------------------------------------------------------

/** Commit-Verweise werden volle Kennungen; mit `festhalten` wird jeder Stand heute ein gespeicherter Stand. */
function festlegen(definition: SichtDefinition, festhalten: boolean, u: SichtUmgebung): SichtDefinition {
  const fest = (s: Stand): Stand => {
    if (s.art === 'commit') return { art: 'commit', name: s.name, ref: commitKennung(s.ref, u.repoRoot) };
    if (s.art === 'heute' && festhalten) return { art: 'gespeichert', name: s.name, formatE: graphToFormatE(u.heute()) };
    return s;
  };
  return SichtDefinitionSchema.parse({
    freigabe: definition.freigabe,
    basis: fest(definition.basis),
    ...(definition.vergleich ? { vergleich: fest(definition.vergleich) } : {}),
  });
}

function schreibe(name: string, definition: SichtDefinition, repoRoot: string): SichtRueckmeldung {
  const datei = dateiVon(name);
  const ziel = join(repoRoot, datei);
  const vorlaeufig = `${ziel}.tmp-${process.pid}`;
  const ersetzt = existsSync(ziel);
  try {
    mkdirSync(dirname(ziel), { recursive: true });
    writeFileSync(vorlaeufig, `${JSON.stringify(definition, null, 2)}\n`);
    renameSync(vorlaeufig, ziel);
  } catch (e) {
    try {
      rmSync(vorlaeufig, { force: true });
    } catch {
      // der Grund des Scheiterns ist der Schreibfehler, nicht das Aufraeumen
    }
    throw new Fehler('ablage-nicht-schreibbar', `Die Datei ${datei} kann nicht geschrieben werden: ${(e as Error).message}`);
  }
  return { art: 'abgelegt', name, datei, ersetzt };
}

function leseAbgelegte(name: string, repoRoot: string): SichtDefinition {
  const datei = dateiVon(name);
  const ziel = join(repoRoot, datei);
  if (!existsSync(ziel)) {
    const vorhanden = vorhandeneNamen(repoRoot);
    throw new Fehler('name-unbekannt', `Es ist keine Sicht unter dem Namen "${name}" abgelegt. Vorhanden: ${vorhanden.length > 0 ? vorhanden.join(', ') : 'keine'}.`);
  }
  let roh: unknown;
  try {
    roh = JSON.parse(readFileSync(ziel, 'utf8'));
  } catch {
    throw new Fehler('definition-ungueltig', `Die Datei ${datei} ist kein lesbares JSON.`);
  }
  const definition = SichtDefinitionSchema.safeParse(roh);
  if (!definition.success) throw new Fehler('definition-ungueltig', `Die Datei ${datei} genügt dem Vertrag der Definition nicht: ${definition.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  return definition.data;
}

/**
 * Die Grenze der Sicht-Ablage (FLOW-sicht-ablage-anfrage herein, FLOW-sicht-ablage-aufgeloest und FLOW-sicht-ablage-rueckmeldung heraus).
 * `zeigen` und `aufrufen` liefern die aufgeloeste Definition, `ablegen` die Rueckmeldung; jeder Fehlergrund
 * kommt als Rueckmeldung mit Meldung in Worten, ohne Bild und ohne neue Datei.
 */
export function sichtAblage(anfrage: unknown): SichtAufgeloest | SichtRueckmeldung {
  const { anfrage: a, umgebung: u } = SichtAblageAnfrageSchema.parse(anfrage);
  try {
    if (a.art === 'zeigen') return loese(a.definition, u);
    if (a.art === 'aufrufen') return loese(leseAbgelegte(a.name, u.repoRoot), u);
    const definition = festlegen(a.definition, a.festhalten, u);
    loese(definition, u); // erst jeden Stand aufloesen: scheitert einer, entsteht keine Datei
    return SichtRueckmeldungSchema.parse(schreibe(a.name, definition, u.repoRoot));
  } catch (e) {
    if (!(e instanceof Fehler)) throw e;
    return SichtRueckmeldungSchema.parse({ art: 'fehler', grund: e.grund, meldung: e.message, abgelegte: e.grund === 'name-unbekannt' ? vorhandeneNamen(u.repoRoot) : [] });
  }
}
