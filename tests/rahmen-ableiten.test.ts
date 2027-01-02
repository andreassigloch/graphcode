/**
 * TEST-rahmen-ableiten (CR-GC-1257): Rahmen aus dem Modell, ohne Begriffe einer Programmiersprache. Ein zweiter
 * Adapter mit erfundener Syntax erfüllt denselben Vertrag und urteilt am Katalog wie der TypeScript-Adapter.
 *
 * @author andreas@siglochconsulting
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { OntologyGraph } from '@sigloch/contracts/se';
import {
  KatalogFallSchema,
  PruefErgebnisSchema,
  RahmenSchema,
  rahmenAbleiten,
  type Adapter,
  type PruefErgebnis,
} from '../src/projections/rahmen.js';

type Graph = Parameters<typeof rahmenAbleiten>[0]['graph'];

const el = (id: string, type: string, description = id, attributes: Record<string, unknown> = {}) => ({ id, type, name: id, description, attributes });
const func = (name: string, datei: string) => el(`FUNC-${name}`, 'FUNC', name, { realRef: { file: datei, symbol: name, lang: 'erfunden' } });
const spur = (source: string, type: string, target: string) => ({ source, type, target });

const graph = (anforderung: string, mitAkteur = true): Graph =>
  ({
    elements: [
      el('ACTOR-bote', 'ACTOR', 'Nimmt Post. Rahmen [zugriff netz].'),
      el('REQ-lesen', 'REQ', anforderung),
      func('tun', 'eins/tun'),
      func('hole', 'eins/hole'),
      func('anders', 'zwei/anders'),
      el('FLOW-post', 'FLOW'),
      el('FLOW-hinein', 'FLOW'),
      el('SCHEMA-wert', 'SCHEMA', 'Wert', { realRef: { file: 'eins/vertrag', symbol: 'Wert', lang: 'erfunden' } }),
    ],
    traces: [
      spur('FUNC-tun', 'satisfy', 'REQ-lesen'),
      spur('ACTOR-bote', 'io', 'FLOW-hinein'),
      spur('FLOW-hinein', 'io', 'FUNC-tun'),
      ...(mitAkteur ? [spur('FUNC-anders', 'io', 'FLOW-post'), spur('FLOW-post', 'io', 'ACTOR-bote')] : []),
    ],
  }) as unknown as OntologyGraph as Graph;

const ANFORDERUNG = 'Liest die Liste. Rahmen [erlaubt datei daten.txt] [erlaubt uhr].';
const rahmen = rahmenAbleiten({ graph: graph(ANFORDERUNG) });
const kasten = (name: string, r = rahmen) => r.kaesten.find((k) => k.func === `FUNC-${name}`)!;

/**
 * Die erfundene Sprache: je Zeile `box <name> <zahl der parameter>`, `reach <art> <ziel>` (Zugriff),
 * `borrow <name> from <datei>` (Nutzung) oder `package <name>` (fremdes Paket). Mehr kennt der Adapter nicht.
 */
const erfunden: Adapter = ({ rahmen, quellen, abhaengigkeiten }) => {
  const ergebnis: PruefErgebnis = { verstoesse: [], ungeprueft: [], geteilt: [] };
  const boxen = (datei: string) => rahmen.kaesten.filter((k) => k.datei === datei);
  for (const [datei, quelle] of Object.entries(quellen)) {
    for (const [i, zeile] of quelle.split('\n').entries()) {
      const [wort, erstes, zweites, drittes] = zeile.split(' ');
      const hier = boxen(datei);
      const melde = (art: 'zugriff' | 'nutzung' | 'signatur', fehlt: string) =>
        ergebnis.verstoesse.push({ art, datei, zeile: i + 1, mittel: zeile, fehlt, funcs: hier.map((k) => k.func) });
      if (wort === 'reach') {
        const passend = hier.flatMap((k) => k.erlaubt).filter((e) => e.art === erstes);
        if (!passend.some((e) => e.ziel === undefined || e.ziel === '*' || e.ziel === zweites)) melde('zugriff', `${erstes} ${zweites}`);
      } else if (wort === 'package') {
        if (!abhaengigkeiten.includes(erstes)) melde('zugriff', `package ${erstes}`);
        else ergebnis.ungeprueft.push({ datei, was: erstes });
      } else if (wort === 'borrow') {
        const frei = rahmen.frei.some((f) => f.datei === drittes && f.name === erstes);
        const innen = boxen(drittes).some((q) => hier.some((h) => h.block === q.block));
        if (!frei && !innen) melde('nutzung', `${erstes} aus ${drittes}`);
      } else if (wort === 'box') {
        const k = hier.find((x) => x.name === erstes);
        if (k && Number(zweites) > (k.eingaenge > 0 ? 1 : 0)) melde('signatur', 'ein Eingang');
      }
    }
  }
  return ergebnis;
};

const BESTAND: Record<string, string> = {
  'eins/tun': 'box tun 1\nreach datei daten.txt\nborrow Wert from eins/vertrag',
  'eins/hole': 'box hole 0',
  'zwei/anders': 'box anders 0\nreach netz post',
};
const dazu = (datei: string, zeile: string) => ({ [datei]: `${BESTAND[datei] ?? ''}\n${zeile}` });
const ABWEICHUNG: Record<string, Record<string, string>> = {
  'A01 erlaubt': dazu('eins/tun', 'box hilfe 3'),
  'A04 gesperrt': dazu('zwei/anders', 'reach datei daten.txt'),
  'A05 gesperrt': dazu('eins/hole', 'reach netz post'),
  'A06 gesperrt': dazu('eins/tun', 'reach umgebung HOME'),
  'A08 gesperrt': { ...dazu('zwei/anders', 'borrow speicher from eins/hole') },
  'A11 gesperrt': { 'eins/hole': 'box hole 1' },
  'A14 gesperrt': dazu('zwei/anders', 'borrow neu from eins/hole'),
  'A14 erlaubt': dazu('eins/hole', 'box neu 0'),
  'A15 gesperrt': dazu('zwei/anders', 'borrow neu from eins/neu'),
  'A15 erlaubt': { 'eins/neu': 'box neu 0' },
};

describe('TEST-rahmen-ableiten: Rahmen aus dem Modell', () => {
  it('Anforderung und Akteur geben genau ihre Arten, mit Quelle', () => {
    expect(kasten('tun').erlaubt).toEqual([
      { art: 'datei', ziel: 'daten.txt', quelle: 'REQ-lesen' },
      { art: 'uhr', quelle: 'REQ-lesen' },
      { art: 'netz', quelle: 'ACTOR-bote' },
    ]);
    expect(kasten('anders').erlaubt).toEqual([{ art: 'netz', quelle: 'ACTOR-bote' }]);
    expect(kasten('hole').erlaubt).toEqual([]);
    expect(rahmen.frei).toEqual([{ datei: 'eins/vertrag', name: 'Wert' }]);
    expect(RahmenSchema.safeParse(rahmen).success).toBe(true);
  });

  it('ohne Fluss zum Akteur ist die Erlaubnis weg, mit ihm wieder da', () => {
    const ohne = rahmenAbleiten({ graph: graph(ANFORDERUNG, false) });
    const pruefe = (r: typeof rahmen) => erfunden({ rahmen: r, quellen: BESTAND, abhaengigkeiten: [] }).verstoesse.map((v) => v.mittel);
    expect(pruefe(ohne)).toEqual(['reach netz post']);
    expect(pruefe(rahmen)).toEqual([]);
  });

  it('Umgebung mit Namen, ganz und ohne Variable', () => {
    const r = rahmenAbleiten({ graph: graph('Liest. Rahmen [erlaubt umgebung CI] [erlaubt umgebung *] [erlaubt umgebung].') });
    expect(kasten('tun', r).erlaubt.filter((e) => e.art === 'umgebung').map((e) => e.ziel)).toEqual(['CI', '*', undefined]);
  });

  it('ein fremdes Paket zählt nur, wenn das Manifest es nennt', () => {
    const quellen = { ...BESTAND, ...dazu('eins/tun', 'package fremd') };
    expect(erfunden({ rahmen, quellen, abhaengigkeiten: [] }).verstoesse.map((v) => v.mittel)).toEqual(['package fremd']);
    expect(erfunden({ rahmen, quellen, abhaengigkeiten: ['fremd'] }).verstoesse).toEqual([]);
  });

  it.each(['[erlaubt]', '[erlaubt alles]', '[erlaubt datei]', '[erlaubt uhr jetzt]', '[zugriff netz]'])(
    'die unlesbare Klammer %s in einer Anforderung ist ein Befund, keine Erlaubnis',
    (klammer) => {
      const r = rahmenAbleiten({ graph: graph(`Liest. Rahmen ${klammer}.`) });
      expect(r.unlesbar).toEqual([{ element: 'REQ-lesen', text: klammer }]);
      expect(kasten('tun', r).erlaubt).toEqual([{ art: 'netz', quelle: 'ACTOR-bote' }]);
    },
  );

  it('weder Ableitung noch Vertrag nennen Begriffe einer Programmiersprache', () => {
    const text = readFileSync(join(import.meta.dirname, '..', 'src', 'projections', 'rahmen.ts'), 'utf8');
    const code = text
      .split('\n')
      .filter((z) => !/^\s*(\/\*\*|\*|\/\/|import |export )/.test(z))
      .join('\n');
    expect(code).not.toMatch(/typescript|node:|require|process\.|fetch|SyntaxKind|\.tsx?\b|\basync\b/i);
    expect(text.match(/from '[^']+'/g)).toEqual(["from 'zod/v4'", "from '@sigloch/contracts/se'"]);
  });

  const KATALOG = KatalogFallSchema.array().parse(
    JSON.parse(readFileSync(join(import.meta.dirname, 'fixtures', 'rahmen-katalog.json'), 'utf8')),
  );
  const ADAPTERFAELLE = KATALOG.filter((f) => f.durch !== 'abgleich' && f.durch !== undefined || f.urteil === 'erlaubt').filter(
    (f) => ABWEICHUNG[`${f.fall} ${f.urteil}`] !== undefined,
  );

  it('der zweite Adapter bekommt jeden Fall, den ein Adapter selbst entscheidet, außer dem Nachladen ohne Fluss', () => {
    const selbst = KATALOG.filter((f) => f.urteil === 'erlaubt' || f.durch === 'zugriff' || f.durch === 'nutzung' || f.durch === 'signatur');
    // A02, A12 und A13 sind für die erfundene Sprache dieselbe Zeile wie A08 und A11.
    expect(ADAPTERFAELLE.map((f) => f.fall)).toEqual(selbst.map((f) => f.fall).filter((f) => !['A02', 'A12', 'A13'].includes(f)));
  });

  it.each(ADAPTERFAELLE)('zweiter Adapter, $fall $abweichung: $urteil', (fall) => {
    const r = erfunden({ rahmen, quellen: { ...BESTAND, ...ABWEICHUNG[`${fall.fall} ${fall.urteil}`] }, abhaengigkeiten: [] });
    expect(PruefErgebnisSchema.safeParse(r).success).toBe(true);
    const arten = r.verstoesse.map((v) => v.art);
    if (fall.urteil === 'gesperrt') expect(arten).toContain(fall.durch);
    else expect(arten).toEqual([]);
  });
});
