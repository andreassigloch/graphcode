/**
 * TEST-skill-cr-ueber-aise
 *
 * CR-GC-938 — Skills lassen Nummer, Status und Kanten des CR von cr und vom Gate bestimmen.
 *
 * Entschieden (FAQ cr-nummer-vergeben, cr-knoten-status, cr-relation-zieltypen, cr-commitref):
 * `npx cr new` vergibt die Nummer und legt den CR-Knoten an, `npx cr close` setzt den
 * Status, `relation` von CR geht nur auf Typen, die `TRACE_PATTERNS` kennt, `commitRef` gibt es nicht.
 * Die Zieltypen kommen aus `isValidTrace`, keine gepflegte Liste.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { isValidTrace, type ElementType } from '@sigloch/contracts/se';

const WURZEL = join(__dirname, '..', '.claude', 'commands');

function skills(dir: string): string[] {
  return readdirSync(dir).flatMap((e) => {
    const p = join(dir, e);
    return statSync(p).isDirectory() ? skills(p) : p.endsWith('.md') ? [p] : [];
  });
}

const DATEIEN = skills(WURZEL).map((p) => ({ name: p.slice(WURZEL.length + 1), text: readFileSync(p, 'utf8') }));
const zeilen = (re: RegExp) =>
  DATEIEN.flatMap((d) => d.text.split('\n').flatMap((z, i) => (re.test(z) ? [`${d.name}:${i + 1}: ${z.trim().slice(0, 90)}`] : [])));

describe('TEST-skill-cr-ueber-aise (CR-GC-938)', () => {
  it('nennt keine CR-Nummer ohne Repo-Praefix als Anweisung', () => {
    expect(zeilen(/(?<![-\w])CR-\d{3}\b/)).toEqual([]);
    expect(zeilen(/next free number|nächste freie Nummer/)).toEqual([]);
  });

  it('schreibt den Status des CR nicht per graph_mutate', () => {
    expect(zeilen(/status: ?"done"|@status\s+(open|done)|`status`: ?"done"/)).toEqual([]);
  });

  it('nennt kein commitRef', () => {
    expect(zeilen(/commitRef/)).toEqual([]);
  });

  it('verlangt keine CR-Kante auf einen Typ, den das Gate ablehnt', () => {
    const kanten = DATEIEN.flatMap((d) =>
      [...d.text.matchAll(/CR\s*(?:-relation->|relation\s*→)\s*`?([A-Z]+)/g)]
        // se-plan nennt `CR -relation-> FCHAIN` als illegal: ein Verbot, keine Anweisung
        .filter((m) => !/illegal/.test(d.text.slice(m.index, m.index + 60)))
        .map((m) => ({ d: d.name, ziel: m[1] })),
    );
    expect(kanten.length).toBeGreaterThan(0);
    for (const k of kanten) {
      expect(isValidTrace({ source: 'CR', target: k.ziel as ElementType, type: 'relation' }), `${k.d}: CR relation ${k.ziel}`).toBe(true);
    }
    // jede Zeile, die eine CR-Kante beschreibt, nennt weder TEST noch FLOW als Ziel
    expect(zeilen(/CR[^.\n]{0,120}`relation`[^.\n]{0,80}\b(TEST|FLOW)\b|`relation`-Kante auf jede REQ und jeden TEST/)).toEqual([]);
  });

  it('zeigt den richtigen Weg: npx cr new und npx cr close, ohne aise (CR-GC-1039)', () => {
    for (const n of ['se-conops.md', 'se-irr.md', 'se-trade.md', 'se-fmea.md', 'se-laufzeit.md', join('se', 'optimize.md')]) {
      const t = DATEIEN.find((d) => d.name === n)!.text;
      expect(t, n).toMatch(/npx cr new/);
      expect(t, n).toMatch(/npx cr close/);
    }
  });

  it('kein ausgelieferter Skill nennt das Werkzeug aise (CR-GC-1039)', () => {
    expect(zeilen(/\baise\b/)).toEqual([]);
  });

  it('se-bau sagt: cr close stellt bereit, danach ein Commit je CR (CR-GC-1143)', () => {
    const t = DATEIEN.find((d) => d.name === 'se-bau.md')!.text;
    expect(t).toMatch(/`cr close` stellt bereit und committet nicht/);
    expect(t).toMatch(/danach folgt ein Commit je CR/);
  });

  it('CLAUDE.md nennt cr vorlage und den einen Commit je CR in der Zeile CR-Modus (CR-GC-1143)', () => {
    const zeile = readFileSync(join(__dirname, '..', 'CLAUDE.md'), 'utf8')
      .split('\n')
      .find((z) => z.startsWith('**CR-Modus: graph**'))!;
    const absatz = readFileSync(join(__dirname, '..', 'CLAUDE.md'), 'utf8').split('\n\n').find((a) => a.includes(zeile))!;
    expect(absatz).toMatch(/`cr vorlage` runs before `cr new`/);
    expect(absatz).toMatch(/one commit per CR/);
  });

  it('Skills mit cr new nennen cr vorlage, Skills mit cr close den einen Commit je CR (CR-GC-1144)', () => {
    for (const n of ['se-conops.md', 'se-irr.md', 'se-trade.md']) {
      const t = DATEIEN.find((d) => d.name === n)!.text;
      expect(t, `${n}: cr vorlage`).toMatch(/`cr vorlage` (prints|gibt)/);
      expect(t, `${n}: cr close`).toMatch(/`cr close` (stages and does not commit|stellt bereit und committet nicht)/);
      expect(t, `${n}: Commit`).toMatch(/one commit per CR|ein Commit je CR/);
    }
  });

  it('fmea, plan, laufzeit, optimize, author-req: cr vorlage vor cr new, der eine Commit nach cr close (CR-GC-1145)', () => {
    for (const n of ['se-fmea.md', 'se-plan.md', 'se-laufzeit.md', join('se', 'optimize.md'), join('se', 'author-req.md')]) {
      const t = DATEIEN.find((d) => d.name === n)!.text;
      if (/npx cr new --/.test(t)) expect(t, `${n}: cr vorlage`).toMatch(/`cr vorlage` (prints|gibt)/);
      expect(t, `${n}: cr close`).toMatch(/`cr close` (stages and does not commit|stellt bereit und committet nicht)/);
      expect(t, `${n}: Commit`).toMatch(/one commit per CR|ein Commit je CR/);
    }
  });
});
