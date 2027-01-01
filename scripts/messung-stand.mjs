/**
 * messung-stand.mjs — die reine Logik hinter `docs/messung/stand.md` (CR-GC-948).
 *
 * Vorwert und „seit wann unveraendert" kommen aus der Datei `docs/messung/stand.json`, die der letzte
 * Lauf neben `stand.md` geschrieben hat. Die Markdown-Tabelle zu parsen waere bruechig: Zellen tragen
 * `|`, Zeilenumbrueche und Text. `stand.md` wird aus `stand.json` und dem Verlauf erzeugt, nie gelesen.
 *
 * Alles hier ist rein (Eingabe → Ausgabe); `scripts/messung.mjs` liest und schreibt die Dateien.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';

/** Die Zeile je Groesse, wie `stand.json` sie traegt. */
export const StandZeileSchema = z.object({
  id: z.string().min(1),
  /** Nummer der Groesse in `kennzahlen.md`; „—" fuer einen Test ohne Groesse. */
  nr: z.string().min(1),
  /** Name des Kriteriums und die Frage des Nutzers, aus `testdefinitionen.md` und `kennzahlen.md` (CR-GC-1152); ein Stand vor dem CR hat sie nicht. */
  titel: z.string().min(1).optional(),
  frage: z.string().min(1).optional(),
  kriterium: z.string(),
  wert: z.string(),
  urteil: z.enum(['bestanden', 'nicht bestanden', 'ohne Schwelle']),
  /** Tag der Messung (YYYY-MM-DD). */
  datum: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Tag, seit dem Wert und Urteil gleich sind (YYYY-MM-DD). */
  seit: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  stempel: z.string().min(1),
});

/** Was `npm run messung` schreibt: Titel und Frage sind Pflicht. */
const StandZeileNeuSchema = StandZeileSchema.extend({ titel: z.string().min(1), frage: z.string().min(1) });

export const StandSchema = z.object({
  stempel: z.string().min(1),
  zeilen: z.array(StandZeileSchema),
});

/** `stand.json` → geprueft. Eine kaputte Datei bricht laut ab: ein falscher Vorwert waere eine Zahl ohne Messung. */
export function parseStand(text) {
  return StandSchema.parse(JSON.parse(text));
}

/**
 * Die Zeilen des Laufs mit Vorwert und „seit". `vorher` ist der Stand des letzten Laufs (oder `null`).
 * Gleicher Wert und gleiches Urteil: `seit` bleibt; sonst ist es das Datum dieses Laufs. Ohne Vorlauf
 * steht der Vorwert als `null` da.
 */
export function mitVorwert(zeilen, vorher) {
  const alt = new Map((vorher?.zeilen ?? []).map((z) => [z.id, z]));
  return zeilen.map((z) => {
    const v = alt.get(z.id);
    const gleich = v !== undefined && v.wert === z.wert && v.urteil === z.urteil;
    return { ...z, vorwert: v ? v.wert : null, seit: gleich ? v.seit : z.datum };
  });
}

/** ISO-Kalenderwoche eines Datums (YYYY-MM-DD) als `YYYY-Www`. */
export function kalenderwoche(datum) {
  const [j, m, t] = datum.split('-').map(Number);
  const d = new Date(Date.UTC(j, m - 1, t));
  const tag = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - tag); // der Donnerstag der Woche bestimmt das Jahr
  const jahr = d.getUTCFullYear();
  const woche = Math.ceil(((d - Date.UTC(jahr, 0, 1)) / 864e5 + 1) / 7);
  return `${jahr}-W${String(woche).padStart(2, '0')}`;
}

/**
 * „Ein Stand je Woche": der letzte Stand jeder Kalenderwoche, alt nach neu. `staende` ist der Verlauf von
 * `graph_readiness({verlauf})`; das Datum ist der Tag aus `ts` (so, wie Git ihn mit Zeitzone schreibt).
 * Befunde ohne Plan = Summe aller Stufen ausser Plan.
 */
export function wochenTabelle(staende) {
  const jeWoche = new Map();
  for (const s of [...staende].sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts))) {
    const datum = s.ts.slice(0, 10);
    jeWoche.set(kalenderwoche(datum), { datum, s }); // der spaetere Stand ueberschreibt
  }
  return [...jeWoche].map(([woche, { datum, s }]) => ({
    woche,
    datum,
    stand: s.short,
    marken: s.marks.filter((m) => m.reached).map((m) => m.id).join(' ') || 'keine',
    ohnePlan: s.stages.filter((x) => x.name !== 'Plan').reduce((n, x) => n + x.findings, 0),
    plan: s.stages.find((x) => x.name === 'Plan')?.findings ?? 0,
  }));
}

const zelle = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');

/**
 * Die Datei. Wirft, wenn eine erwartete ID fehlt oder eine Zeile keinen Stempel traegt: eine Zahl
 * ohne Stempel ist keine Messung. `erwartet` ist die Liste der Zeilen-IDs, die der Lauf fuehrt.
 */
export function renderStand(zeilen, stempel, wochen, erwartet) {
  const fehlt = erwartet.filter((id) => !zeilen.some((z) => z.id === id));
  if (fehlt.length) throw new Error(`messung: keine Zeile fuer ${fehlt.join(', ')}`);
  const ohne = zeilen.filter((z) => !z.stempel).map((z) => z.id);
  if (ohne.length) throw new Error(`messung: ohne Stempel keine Zahl — ${ohne.join(', ')}`);
  return [
    '# Messstand',
    '',
    '> GENERIERT von `npm run messung` (`scripts/messung.mjs`) — nicht von Hand bearbeiten. Die Definition je Größe steht in [`kennzahlen.md`](kennzahlen.md).',
    `> Stempel des Laufs: ${stempel}`,
    '',
    '| Nr | Zeile | Titel | Kriterium | Wert | Vorwert | Seit | Urteil | Datum | Stempel |',
    '|---|---|---|---|---|---|---|---|---|---|',
    ...erwartet.map((id) => zeilen.find((z) => z.id === id)).map((z) =>
      `| ${z.nr} | ${z.id} | ${zelle(z.titel ?? '')} | ${zelle(z.kriterium)} | ${zelle(z.wert)} | ${z.vorwert === null ? 'erster Lauf' : zelle(z.vorwert)} | ${z.seit} | ${z.urteil} | ${z.datum} | ${zelle(z.stempel)} |`),
    '',
    '## Ein Stand je Woche',
    '',
    'Der letzte committete Stand von `docs/graph` je Kalenderwoche. „Befunde ohne Plan“ summiert alle Stufen außer Plan.',
    '',
    '| Woche | Datum | Stand | Erreichte Marken | Befunde ohne Plan | Befunde Plan |',
    '|---|---|---|---|---|---|',
    ...wochen.map((w) => `| ${w.woche} | ${w.datum} | ${w.stand} | ${w.marken} | ${w.ohnePlan} | ${w.plan} |`),
    '',
  ].join('\n');
}

/** Der Teil der Zeilen, den der naechste Lauf als Vorwert liest. */
export function alsStand(zeilen, stempel) {
  return StandSchema.parse({
    stempel,
    zeilen: zeilen.map(({ id, nr, titel, frage, kriterium, wert, urteil, datum, seit, stempel: s }) => StandZeileNeuSchema.parse({ id, nr, titel, frage, kriterium, wert, urteil, datum, seit, stempel: s })),
  });
}

/**
 * Titel und Frage je Kriterium aus ihrer Definition (CR-GC-1152): Tests T-… aus der Tabelle
 * „Test | Frage | …" aus `testdefinitionen.md` (Spalte 1 `**T-V4** Titel`, Spalte 2 die Frage), Groessen aus
 * `kennzahlen.md` (`### <nr> · <Name>`, darunter `- **Frage:** …`).
 */
export function leseDefinitionen(leitlinie, kennzahlen) {
  const tests = new Map();
  for (const zeile of leitlinie.split('\n')) {
    const m = zeile.match(/^\|\s*\*\*(T-[A-Z]\d+)\*\*\s+([^|]+?)\s*\|\s*([^|]+?)\s*\|/);
    if (m) tests.set(m[1], { titel: m[2], frage: m[3] });
  }
  const groessen = new Map();
  let nr = null;
  for (const zeile of kennzahlen.split('\n')) {
    const k = zeile.match(/^### (\d+) · (.+?)\s*$/);
    if (k) { nr = k[1]; groessen.set(nr, { titel: k[2].replace(/`/g, '') }); continue; }
    const f = zeile.match(/^- \*\*Frage:\*\*\s*(.+?)\s*$/);
    if (f && nr !== null && groessen.get(nr).frage === undefined) groessen.get(nr).frage = f[1];
  }
  return { tests, groessen };
}

/** Die Zeilen mit `titel` und `frage`; wirft und nennt die ID, wenn die Definition fehlt. `nrJeId` ist `NR` aus `messung.mjs`. */
export function mitDefinition(zeilen, { tests, groessen }, nrJeId) {
  return zeilen.map((z) => {
    const d = z.id.startsWith('T-') ? tests.get(z.id) : groessen.get(nrJeId[z.id]);
    if (!d?.titel || !d?.frage) throw new Error(`messung: keine Definition (Titel, Frage) fuer ${z.id}`);
    return { ...z, titel: d.titel, frage: d.frage };
  });
}

// ---------------------------------------------------------------------------
// Werte der Groessen aus ihren Quellen (rein)
// ---------------------------------------------------------------------------

/** Nr 3 — Steuerwert und Ueberschreitungen je Steuerregel, aus dem juengsten Stand des Verlaufs. */
export function wertSteuer(stand) {
  const s = stand.steer;
  const je = s.byRule.map((r) => `${r.ruleId} ${r.over}`).join(', ');
  return `Steuerwert ${s.worst.toFixed(2)}${s.worstAt ? ` bei ${s.worstAt.ruleId} ${s.worstAt.elementId}` : ''}; Überschreitungen: ${je || 'keine'} (Stand ${stand.short})`;
}

/** Nr 4 — Testergebnis je Anforderung. */
export function wertTests(stand) {
  const t = stand.tests;
  return `${t.passed} von ${t.requirements} Anforderungen bestanden, ${t.failed} rot, ${t.neverRun} nie gelaufen (Stand ${stand.short})`;
}

/** Nr 5 — Ketten bewertbar. */
export function wertKetten(stand) {
  return `${stand.chains.measurable} von ${stand.chains.total} Ketten bewertbar (Stand ${stand.short})`;
}

/** Nr 6 — Schlupf: die Folge ohne Schlupf (`schlupfFreieFolge`) und der Anteil der CODE-CRs mit Schlupf. */
export function wertSchlupf(zeilen, folge) {
  const jeCr = new Map();
  for (const z of zeilen) {
    const v = jeCr.get(z.cr) ?? { spur: z.spur, schlupf: false };
    jeCr.set(z.cr, { spur: z.spur, schlupf: v.schlupf || z.schlupf.length > 0 });
  }
  const code = [...jeCr.values()].filter((v) => v.spur === 'CODE');
  return `Folge ohne Schlupf ${folge} CRs der Spur CODE; CODE-CRs mit Schlupf ${code.filter((v) => v.schlupf).length} von ${code.length}`;
}

/** Nr 7 — Bindung der Blackbox- und Schnittstellen-Tests, aus der juengsten Zeile je CR. */
export function wertZusage(zeile) {
  const { blackbox: b, schnittstelle: s } = zeile.zusage;
  return `Blackbox ${b.gebunden}/${b.total}, Schnittstelle ${s.gebunden}/${s.total} (${zeile.cr})`;
}

/** So viele Änderungen fasst die Dauer zusammen: genug, dass ein einzelner großer Umbau sie nicht bestimmt. */
const DAUER_AENDERUNGEN = 50;

/**
 * Nr 9 — Dauer: Rechenzeit der Auswahl gegen den Volllauf, summiert über die jüngsten Änderungen (CR-GC-1262). Zeilen
 * mit gleichem Commit, gleicher Spur und gleicher Auswahl sind eine Änderung mit mehreren CRs und zählen einmal. Zeilen
 * bis CR-GC-1262 buchten die Spur KEINE als vollen Lauf und fallen heraus. `null`, wenn keine Zeile der Spur CODE passt:
 * VOLL wählt alles, Auswahl und Volllauf wären dieselbe Zahl.
 */
export function wertDauer(zeilen) {
  const jeAenderung = new Map();
  for (const z of zeilen) {
    if (!z.dauer || (z.spur === 'KEINE' && z.ausgewaehlt === z.gesamt)) continue;
    jeAenderung.set(`${z.code} ${z.spur} ${z.ausgewaehlt} ${z.dauer.auswahlMs}`, z);
  }
  const alle = [...jeAenderung.values()].slice(-DAUER_AENDERUNGEN);
  const code = alle.filter((z) => z.spur === 'CODE');
  if (code.length === 0) return null;
  const summe = (zs, feld) => zs.reduce((a, z) => a + z.dauer[feld], 0);
  const s = (ms) => `${Math.round(ms / 1000)} s`;
  const pct = (zs) => `${Math.round((100 * summe(zs, 'auswahlMs')) / summe(zs, 'vollMs'))} %`;
  return `Spur CODE: ${pct(code)} der Rechenzeit des Volllaufs (${s(summe(code, 'auswahlMs'))} von ${s(summe(code, 'vollMs'))}, ${code.length} Änderungen); alle Spuren: ${pct(alle)} (${alle.length} Änderungen)`;
}

/**
 * Nr 13 — Testauswahl, zwei Verhaeltnisse ueber alle Quelldateien mit Knoten (CR-GC-1129): `r` ist die `reichweite`
 * aus `pruefeTestauswahl` (`src/projections/test-selection-audit.ts`). Hier steht nur der Satz, keine Rechnung.
 */
export function wertTestauswahl(r) {
  const pct = (a, b) => (b === 0 ? '—' : `${Math.round((100 * a) / b)} %`);
  return `Graph-Anteil trifft ${r.hit} von ${r.coupled} direkt importierenden Tests (${pct(r.hit, r.coupled)}); ${r.loaded} von ${r.selected} gewählten Tests laden die geänderte Datei (${pct(r.loaded, r.selected)})`;
}

/**
 * Nr 12 — `graph_impact` bei CRs mit Loeschung. Je CR eine Aussage, auch bei mehreren Sitzungen: der CR
 * hat eine Loeschung, wenn eine Zeile Dateien als geloescht fuehrt, und `graph_impact` aufgerufen, wenn
 * irgendeine Sitzung ihn rief. Zeilen ohne Protokoll (`sitzung: null`) sagen nichts ueber den Aufruf.
 */
export function crsMitLoeschung(zeilen) {
  const jeCr = new Map();
  for (const z of zeilen) {
    const v = jeCr.get(z.cr) ?? { cr: z.cr, datum: z.datum, loeschung: false, protokoll: false, impact: false };
    v.loeschung ||= (z.geloeschteDateien ?? 0) > 0;
    if (z.sitzung) {
      v.protokoll = true;
      v.impact ||= (z.impact ?? 0) > 0;
    }
    jeCr.set(z.cr, v);
  }
  return [...jeCr.values()].filter((v) => v.loeschung && v.protokoll).sort((a, b) => a.datum.localeCompare(b.datum));
}

export function wertLoeschung(zeilen, fenster = 20) {
  const crs = crsMitLoeschung(zeilen).slice(-fenster);
  if (crs.length === 0) return 'kein CR mit Löschung im Protokoll';
  const mit = crs.filter((c) => c.impact);
  return `${mit.length} von ${crs.length} CRs mit Löschung riefen graph_impact (jüngste ${crs.length}; zuletzt ${crs.at(-1).cr}: ${crs.at(-1).impact ? 'ja' : 'nein'})`;
}

/**
 * Die Zeile T-E1 aus dem Inhalt von `.graphcode/cr-messung.jsonl` (CR-GC-951). Das Protokoll ist lokal und
 * nicht versioniert: fehlt es oder ist es leer (frischer Klon, CI), ist der Wert „nicht gemessen" mit Grund,
 * kein Abbruch und keine Zahl.
 */
export function zeileLoeschung(inhalt) {
  const zeilen = (inhalt ?? '').split('\n').filter((l) => l.trim() !== '').map((l) => JSON.parse(l));
  if (zeilen.length === 0) {
    return { wert: 'nicht gemessen: das lokale Protokoll `.graphcode/cr-messung.jsonl` fehlt oder ist leer', extra: { stempel: 'keine Messung' } };
  }
  const letzte = zeilen.at(-1);
  return { wert: wertLoeschung(zeilen), extra: { datum: letzte.datum.slice(0, 10), stempel: `commit ${letzte.commit}` } };
}
