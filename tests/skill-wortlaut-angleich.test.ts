/**
 * CR-GC-945 — drei Skill-Wortlaute folgen FAQ und Regel.
 *
 * Entschieden (FAQ systemparameter, flows-zusammenlegen, sync-async-ablage; Regeln ND-01/ND-02 in
 * `@sigloch/contracts/se`). Je berichtigtem Satz ein Test.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const C = join(__dirname, '..', '.claude', 'commands');
const lies = (...p: string[]) => readFileSync(join(C, ...p), 'utf8');
const conops = lies('se-conops.md');
const closeV = lies('se', 'close-violations.md');
const laufzeit = lies('se-laufzeit.md');
const authorReq = lies('se', 'author-req.md');
const version = (t: string) => Number(t.match(/^version: (\d+)$/m)![1]);
const bau = lies('se-bau.md');

describe('TEST-skill-wortlaut-angleich (CR-GC-945)', () => {
  it('Prämisse: se:author-req nennt den Aufrufwert als vierte Werteklasse', () => {
    expect(authorReq).toMatch(/\*call value\*/);
  });

  it('se-conops nennt wie se:author-req vier Werteklassen, mit dem Aufrufwert', () => {
    expect(conops).toMatch(/which invariants, which call values/);
  });

  it('se:close-violations wendet die Ähnlichkeitsschwelle nicht auf FLOWs an', () => {
    expect(closeV).not.toMatch(/same SCHEMA or similarity from 0\.85/);
    expect(closeV).toMatch(/No rule measures the similarity of FLOWs: ND-01 measures FUNC, ND-02 measures SCHEMA/);
  });

  it('se-laufzeit hebt die Ablage nicht hervor; es zählt, ob der Abnehmer wartet', () => {
    expect(laufzeit).not.toMatch(/gehaltenen Zustands \(Store, Ablage\)/);
    expect(laufzeit).toMatch(/Ob der Abnehmer beim Aufruf wartet, entscheidet den Wert, nicht die Art des Glieds/);
  });

  it('die berichtigten Skills tragen eine höhere Version als vorher', () => {
    expect(version(conops)).toBeGreaterThanOrEqual(9);
    expect(version(closeV)).toBeGreaterThanOrEqual(7);
    expect(version(laufzeit)).toBeGreaterThanOrEqual(5);
  });
});

/**
 * CR-GC-974 — ein Wert mit Einschränkung ist ein PARAM: Name, Wert, Einschränkung, in genau einer
 * Anforderung. Fünf Wege, woher der Wert kommt; wo die Einschränkung geprüft wird; wer entscheidet.
 * Die drei Skills tragen denselben Inhalt.
 */
describe('TEST-skill-wortlaut-angleich (CR-GC-974): PARAM als Konvention', () => {
  it('se:author-req: PARAM ist Name, Wert und Einschränkung, in genau einer Anforderung', () => {
    expect(authorReq).toMatch(/parameter \(PARAM\): name, value, restriction/);
    expect(authorReq).toMatch(/in exactly one requirement/);
    expect(authorReq).toMatch(/A value without a restriction is not a parameter/);
  });

  it('se:author-req nennt fünf Wege, woher der Wert kommt', () => {
    for (const weg of ['runtime parameter', 'start configuration', 'invariant', 'call value', 'computed']) {
      expect(authorReq, weg).toContain(`*${weg}*`);
    }
  });

  it('se:author-req nennt, wo die Einschränkung geprüft wird, und wer entscheidet', () => {
    expect(authorReq).toMatch(/checked: in code, in the contract or in a test/);
    expect(authorReq).toMatch(/What the requirement names is binding/);
    expect(authorReq).toMatch(/Only the author of the requirement sets or lifts \*invariant\*/);
  });

  it('se-conops fragt nach allen fünf Wegen und nach dem Ort der Prüfung', () => {
    expect(conops).toMatch(/which invariants, which call values/);
    expect(conops).toMatch(/which are computed/);
    expect(conops).toMatch(/where each restriction is checked/);
  });

  it('se-bau führt den Aufrufwert als Klasse und den berechneten Wert als fünfte Zeile', () => {
    expect(bau).not.toMatch(/Aufrufwert \(keine Klasse\)/);
    const zeilen = bau.split('\n').filter((z) => z.startsWith('| '));
    for (const k of ['Laufzeit-Parameter', 'Start-Konfiguration', 'Invariante', 'Aufrufwert', 'Berechneter Wert']) {
      expect(zeilen.some((z) => z.startsWith(`| ${k} |`)), k).toBe(true);
    }
  });

  it('se-bau: der Umsetzer wählt eine fehlende Klasse, nie die Invariante, und nennt die Wahl', () => {
    expect(bau).toMatch(/Nennt die Anforderung keine Klasse, wählst du/);
    expect(bau).toMatch(/nie Invariante/);
    expect(bau).toMatch(/Der Abschlussbericht nennt jede Wahl/);
  });

  it('se-bau: der Koordinator schreibt die gewählte Klasse in die Anforderung', () => {
    expect(bau).toMatch(/gewählte Klasse[^.\n]*se:author-req[^.\n]*Anforderung/);
  });

  it('die drei Skills tragen eine höhere Version als vorher', () => {
    expect(version(authorReq)).toBeGreaterThanOrEqual(7);
    expect(version(conops)).toBeGreaterThanOrEqual(12);
    expect(version(bau)).toBeGreaterThanOrEqual(4);
  });
});

/**
 * CR-GC-979 — feste Schreibweise: Die Klammer mit Name und Wert definiert einen Parameter, die Klammer
 * mit dem Namen allein verweist auf ihn. Eine fehlende Angabe ist Designfreiheit, keine Annahme.
 */
describe('TEST-skill-wortlaut-angleich (CR-GC-979): Schreibweise und Designfreiheit', () => {
  it('se:author-req: die Klammer mit Name und Wert definiert, die Klammer mit dem Namen verweist', () => {
    expect(authorReq).toContain('`[limit ≤ 100]`');
    expect(authorReq).toContain('`[U_supply = 24 V (21.6 … 26.4 V)]`');
    expect(authorReq).toMatch(/The bracket with name and value defines the parameter/);
    expect(authorReq).toMatch(/the bracket with the name alone, `\[limit\]`, refers to it/);
    expect(authorReq).toMatch(/One name has exactly one definition/);
  });

  it('se:author-req: nur eine Klammer der Form [schluessel:wert] am Ende ist verboten (CR-GC-1069)', () => {
    expect(authorReq).toMatch(/does not end with a bracket of the form `\[key:value\]`/);
    expect(authorReq).toMatch(/A parameter bracket such as `\[limit ≤ 100\]` at the end of the sentence is allowed/);
    expect(authorReq).not.toMatch(/Never end a description with a bracket/);
  });

  it('se:author-req: eine fehlende Angabe ist Designfreiheit, keine Annahme', () => {
    expect(authorReq).toMatch(/that is design freedom, not an assumption/);
    expect(authorReq).toMatch(/written back into the requirement/);
  });

  it('se-bau: Designfreiheit, keine Annahme; die Schreibweise der Klammer', () => {
    expect(bau).toMatch(/Das ist Designfreiheit, keine Annahme/);
    expect(bau).toContain('`[limit ≤ 100]`');
    expect(bau).toMatch(/`\[limit\]` verweist/);
  });

  it('beide Skills tragen eine höhere Version als nach CR-GC-974', () => {
    expect(version(authorReq)).toBeGreaterThanOrEqual(8);
    expect(version(bau)).toBeGreaterThanOrEqual(5);
  });
});


/**
 * CR-GC-997 — Zod ist die Quelle der Einschränkung (CR-SM-419, Festlegung 2026-11-22). Invariante und
 * berechneter Wert bekommen ein eigenes Zod-Schema im Vertragspaket; der Test prüft das Ergebnis dagegen.
 * Die Einheit ist eine SI-Einheit mit Größenart nach ISQ (CR-GC-1083, Festlegung 2026-12-03, ersetzt UCUM).
 */
describe('TEST-skill-wortlaut-angleich (CR-GC-997, CR-GC-1083): Zod als Quelle, SI mit ISQ', () => {
  it('se:author-req: die Einschränkung steht im Zod-Schema, die Klammer wiederholt sie lesbar', () => {
    expect(authorReq).toMatch(/The Zod schema is the source of the restriction/);
    expect(authorReq).toMatch(/the bracket repeats it for the reader/);
  });

  it('se:author-req: Invariante und berechneter Wert bekommen ein Zod-Schema im Vertragspaket', () => {
    expect(authorReq).toMatch(/An invariant and a computed value get a Zod schema of their own in the contract package/);
    expect(authorReq).toContain('`z.number().max(2)`');
    expect(authorReq).toMatch(/the test parses the measured result against that schema/);
  });

  it('se:author-req: die Zahl einer globalen Invariante steht nur in der Konfiguration (CR-GC-1226)', () => {
    expect(authorReq).toMatch(/global invariant[^.]*: its number stands only in the configuration, not in the contract package as well, and the test reads it from there/);
    expect(authorReq).not.toMatch(/set in the code, not adjustable/);
  });

  it('se:author-req: die Einheit ist eine SI-Einheit mit ISQ-Größenart (CR-GC-1083)', () => {
    expect(authorReq).toMatch(/Write the unit as an SI unit with its ISQ quantity kind \(ISO\/IEC 80000\)/);
    expect(authorReq).toContain('`kW·h` energy');
  });

  it('se-conops: die Einheit als SI-Einheit mit ISQ-Größenart (CR-GC-1083)', () => {
    expect(conops).toMatch(/each unit as an SI unit with its ISQ quantity kind/);
  });

  it('kein Skill der drei nennt UCUM mehr (CR-GC-1083)', () => {
    for (const t of [authorReq, conops, bau]) expect(t).not.toMatch(/UCUM/);
  });

  it('se-bau: die Einschränkung von Invariante und berechnetem Wert steht als Zod-Schema im Vertragspaket', () => {
    expect(bau).toMatch(/Die Einschränkung einer Invariante oder eines berechneten Werts steht als Zod-Schema im Vertragspaket/);
    expect(bau).toMatch(/Der Test prüft das gemessene Ergebnis gegen dieses Schema/);
    expect(bau).toMatch(/Kein Test trägt die Grenze als eigene Zahl/);
    expect(bau).toMatch(/SI-Einheit mit Größenart nach ISQ \(ISO\/IEC 80000\)/);
  });

  it('die drei Skills tragen eine höhere Version als vor CR-GC-997', () => {
    expect(version(authorReq)).toBeGreaterThanOrEqual(10);
    expect(version(conops)).toBeGreaterThanOrEqual(13);
    expect(version(bau)).toBeGreaterThanOrEqual(7);
  });
});

describe('TEST-skill-wortlaut-angleich (CR-GC-1083): Versionen nach SI mit ISQ', () => {
  it('die drei Skills tragen eine höhere Version als vor CR-GC-1083', () => {
    expect(version(authorReq)).toBeGreaterThanOrEqual(11);
    expect(version(conops)).toBeGreaterThanOrEqual(15);
    expect(version(bau)).toBeGreaterThanOrEqual(11);
  });
});

/**
 * CR-GC-1108 — se:author-req nennt `baseVersion` und die Kante von einem CR; se:top-level nennt für R-17
 * `compose` auf einen UC. Die Sätze zu se-bau prüft `skill-bau.test.ts`.
 */
describe('TEST-skill-wortlaut-angleich (CR-GC-1108): Sätze nach Regel und Gate-Protokoll', () => {
  const topLevel = lies('se', 'top-level.md');

  it('se:author-req: baseVersion ist die graphVersion der jüngsten Antwort, nach jedem anderen Schreiber neu gelesen', () => {
    expect(authorReq).toMatch(/`baseVersion` is the `graphVersion` of the latest answer, your own last `graph_mutate` included/);
    expect(authorReq).toMatch(/Every other command that writes the model moves it .*: read it again before the batch/);
  });

  it('se:author-req: die Kante von einem CR zeigt auf die REQ, nie auf den TEST', () => {
    expect(authorReq).toMatch(/\+ <CR id> -relation-> REQ-<slug>/);
    expect(authorReq).toMatch(/takes only FUNC, REQ, MS, MOD, SCHEMA or UC as target, never the TEST/);
  });

  it('se:author-req: fehlt der CR-Knoten, schreibt ihn cr nachschreiben', () => {
    expect(authorReq).toMatch(/An edge names only nodes that the model holds or that this batch creates/);
    expect(authorReq).toMatch(/`Cannot resolve type of source "<CR id>"`, the CR node is missing in the model: `npx cr nachschreiben`/);
  });

  it('se:top-level: R-17 verlangt compose auf einen UC', () => {
    expect(topLevel).not.toMatch(/A SYS with no `compose` raises R-17\./);
    expect(topLevel).toMatch(/A SYS with no `compose` to a UC raises R-17; a REQ or a MOD below the SYS does not stand in for a use case/);
  });

  it('die drei Skills tragen eine höhere Version als vor CR-GC-1108', () => {
    expect(version(bau)).toBeGreaterThanOrEqual(16);
    expect(version(authorReq)).toBeGreaterThanOrEqual(13);
    expect(version(topLevel)).toBeGreaterThanOrEqual(15);
  });
});

/** CR-GC-1109 — se:author-req nennt zuerst den Nachweis je Anforderung, den gemeinsamen TEST nur für den untrennbaren Fall. */
describe('TEST-skill-wortlaut-angleich (CR-GC-1109): Nachweis je Anforderung', () => {
  it('se:author-req: Testdateien je Anforderung, ein roter Lauf nennt genau eine Anforderung', () => {
    expect(authorReq).toMatch(/Every requirement gets evidence of its own: cut the test files per requirement, so that a red run names exactly one requirement\./);
  });

  it('se:author-req: der gemeinsame TEST gilt nur für den untrennbaren Fall', () => {
    expect(authorReq).not.toMatch(/A file that already belongs to a TEST gets no second TEST; hang the further REQ on that TEST/);
    expect(authorReq).toMatch(/Where one test case proves several requirements inseparably, one TEST verifies them together/);
  });

  it('beide Skills tragen eine höhere Version als vor CR-GC-1109', () => {
    expect(version(bau)).toBeGreaterThanOrEqual(17);
    expect(version(authorReq)).toBeGreaterThanOrEqual(14);
  });
});
